"""Validate site collections, discover ORCID-linked works and prepare review drafts."""
import argparse
import hashlib
import json
import re
import sys
import unicodedata
from datetime import date
from pathlib import Path
from urllib.parse import quote, unquote
from urllib.request import Request, urlopen

import yaml


def read(path):
    return yaml.safe_load(Path(path).read_text(encoding="utf8"))


def records(collection):
    for path in sorted(Path("_" + collection).glob("*.md")):
        yield path, yaml.safe_load(path.read_text().split("---", 2)[1])


def doi(value):
    value = re.sub(r"^(?:https?://(?:dx\.)?doi\.org/|doi:\s*)", "", unquote(value.strip().lower()))
    return value if re.fullmatch(r"10\.\d{4,9}/[^\s<>]+", value) else ""


def key(title):
    return "".join(c for c in unicodedata.normalize("NFKC", title).casefold() if c.isalnum())


def validate():
    areas = read("_data/research.yml")["areas"]
    branches = {a["id"]: {s["id"] for s in a["sub_areas"]} for a in areas}
    finder = read("_data/finder.yml")
    errors, titles, dois, slugs = [], set(), set(), set()
    for area in areas:
        for topic in area.get("open_topics", []):
            if topic.get("status") == "open" and (
                topic.get("level") not in finder["levels"] or not topic.get("skills")
                or set(topic["skills"]) - finder["skills"].keys()
            ):
                errors.append(f"Check skill tags and level: {topic['title']['en']}")
    for path, p in records("publications"):
        for field in "slug title authors venue year link area sub_area venue_type".split():
            if not p.get(field):
                errors.append(f"{path}: missing {field}")
        if p.get("sub_area") not in branches.get(p.get("area"), set()):
            errors.append(f"{path}: invalid area/sub_area")
        if p.get("venue_type") not in ("journal", "conference") or not isinstance(p.get("year"), int):
            errors.append(f"{path}: invalid venue type or year")
        if not isinstance(p.get("authors"), list) or not all(p.get("authors", [])):
            errors.append(f"{path}: check authors")
        link = p.get("link") or ""
        if not link.startswith(("https://", "http://")) or ("doi.org/" in link and not doi(link)):
            errors.append(f"{path}: invalid publication link")
        if p.get("doi") and not doi(p["doi"]):
            errors.append(f"{path}: invalid DOI")
        for label, value, seen in [
            ("slug", p.get("slug"), slugs), ("title", key(p.get("title") or ""), titles),
            ("DOI", doi(p.get("doi") or link), dois)
        ]:
            if value and value in seen:
                errors.append(f"{path}: duplicate {label} {value}")
            if value:
                seen.add(value)
    for path, s in records("students"):
        if not s.get("name") or s.get("area") not in branches or s.get("status") not in ("current", "alumni"):
            errors.append(f"{path}: check name, area and status")
        if s.get("status") == "alumni" and not s.get("year_graduated"):
            errors.append(f"{path}: missing graduation year")
        for slug in s.get("publications") or []:
            if slug not in slugs:
                errors.append(f"{path}: unknown publication {slug}")
    for path, n in records("news"):
        for slug in n.get("publications") or []:
            if slug not in slugs:
                errors.append(f"{path}: unknown publication {slug}")
        if not n.get("date_str") or not all((n.get(k) or {}).get(l) for k in ("text", "title") for l in ("en", "id")):
            errors.append(f"{path}: missing date or translation")
    if errors:
        raise ValueError("\n".join(errors))
    return branches, titles, dois


def fetch(url):
    req = Request(url, headers={"Accept": "application/json", "User-Agent": "AcademicSite/1.0 (+https://feliksmakarios.github.io)"})
    with urlopen(req, timeout=25) as response:
        return json.load(response)


def orcid_works(identifier):
    data = fetch(f"https://pub.orcid.org/v3.0/{identifier}/works")
    for group in data["group"]:
        for item in group["external-ids"]["external-id"]:
            if item["external-id-type"] == "doi" and item.get("external-id-relationship", "self") == "self":
                yield item["external-id-value"], group["work-summary"][0]["title"]["title"]["value"]


def crossref_works(identifier):
    start = 0
    while True:
        url = f"https://api.crossref.org/works?filter=orcid:{identifier}&rows=100"
        data = fetch(url + (f"&offset={start}" if start else ""))["message"]
        for item in data["items"]:
            yield item["DOI"], (item.get("title") or [""])[0]
        start += len(data["items"])
        if start >= data["total-results"] or not data["items"]:
            return


def discover(titles, dois):
    identifier = read("_config.yml")["author"]["orcid"].split("/")[-1]
    report = {"orcid": identifier, "sources": {}, "errors": {}, "review": {}}
    for name, source in [("orcid_works", orcid_works), ("crossref_works", crossref_works)]:
        try:
            works = list(source(identifier))
            report["sources"][name] = len(works)
            for raw, title in works:
                code = doi(raw)
                if code and code not in dois:
                    row = report["review"].setdefault(code, {
                        "title": title, "possible_title_duplicate": key(title) in titles, "sources": []
                    })
                    if name not in row["sources"]:
                        row["sources"].append(name)
        except (OSError, ValueError, KeyError, TypeError, IndexError) as exc:
            report["errors"][name] = str(exc)
    return report


def clean(text):
    text = " ".join(text.split())
    if not text or any(marker in text for marker in ("<", ">", "{{", "{%", "---")):
        raise ValueError("Review missing or marked-up metadata manually")
    return text


def prepare(item, code, area, sub, titles):
    title = clean(item["title"][0])
    if key(title) in titles or doi(item["DOI"]) != code:
        raise ValueError("Duplicate title or mismatched DOI")
    authors = [clean(" ".join(filter(None, [a.get("given"), a.get("family") or a.get("name")])))
               for a in item["author"]]
    kind = {"journal-article": "journal", "proceedings-article": "conference"}.get(item["type"])
    if not authors or not kind:
        raise ValueError("Check authors and publication type manually")
    year = item["published"]["date-parts"][0][0]
    if type(year) is not int or not 1000 <= year <= 9999:
        raise ValueError("Invalid publication year")
    venue = clean(item["container-title"][0])
    slug = f"paper-{year}-" + hashlib.sha256(code.encode()).hexdigest()[:12]
    paper = dict(slug=slug, title=title, authors=authors, venue=venue, venue_type=kind,
                 year=year, link="https://doi.org/" + quote(code, safe="/"), area=area, sub_area=sub)
    news = dict(publications=[slug], date_str=date.today().isoformat(),
                title={"en": "Publication · " + venue, "id": "Publikasi · " + venue},
                text={"en": f'The paper “{title}” appeared in {venue} ({year}).',
                      "id": f'Artikel “{title}” terbit di {venue} ({year}).'})
    return slug, paper, news


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["validate", "discover", "draft"])
    parser.add_argument("--doi", default="")
    parser.add_argument("--area")
    parser.add_argument("--sub")
    args = parser.parse_args()
    branches, titles, dois = validate()
    if args.mode == "validate":
        print(f"Validated {len(titles)} publications and associated collections")
        return
    report = discover(titles, dois)
    if args.mode == "discover":
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return int(bool(report["errors"]))
    code = doi(args.doi)
    if not code or code not in report["review"] or report["review"][code]["possible_title_duplicate"]:
        raise ValueError("Require an unmatched DOI from the ORCID-linked review list")
    if args.sub not in branches.get(args.area, set()):
        raise ValueError("Select a matching research area and sub-area")
    item = fetch("https://api.crossref.org/works/" + quote(code, safe="/"))["message"]
    slug, paper, news = prepare(item, code, args.area, args.sub, titles)
    for folder, data in [("_publications", paper), ("_news", news)]:
        with (Path(folder) / (slug + ".md")).open("x") as out:
            out.write("---\n" + yaml.safe_dump(data, allow_unicode=True, sort_keys=False) + "---\n")
    validate()
    print(slug)


if __name__ == "__main__":
    sys.exit(main())
