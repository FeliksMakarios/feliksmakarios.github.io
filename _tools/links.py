"""Report unreachable public links separately from internal build failures."""
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urldefrag
from urllib.request import Request, urlopen


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = set()

    def handle_starttag(self, tag, attrs):
        url = dict(attrs).get("href") or ""
        if tag == "a" and url.startswith(("https://", "http://")):
            self.urls.add(urldefrag(url).url)


def check(url):
    try:
        with urlopen(Request(url, headers={"User-Agent": "AcademicSiteLinkCheck/1.0"}), timeout=8):
            return "ok"
    except HTTPError as exc:
        return str(exc.code)
    except (OSError, ValueError) as exc:
        return str(exc)


def main():
    pages = {}
    for lang in ("id", "en"):
        for path in Path("_site", lang).rglob("index.html"):
            parser = Links()
            parser.feed(path.read_text())
            for url in parser.urls:
                pages.setdefault(url, []).append(str(path.parent.relative_to("_site")))
    if not pages:
        raise ValueError("Build Jekyll before checking links")
    report = {"checked": len(pages), "missing": [], "unverified": []}
    with ThreadPoolExecutor(max_workers=4) as pool:
        for url, status in zip(pages, pool.map(check, pages)):
            if status != "ok":
                group = "missing" if status in ("404", "410") else "unverified"
                report[group].append(dict(url=url, status=status, pages=sorted(pages[url])))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
