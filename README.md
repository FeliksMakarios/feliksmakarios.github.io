# feliksmakarios.github.io

Personal academic site of **Feliks Victor Parningotan Samosir**, Full-time Lecturer of Informatics, Faculty of Artificial Intelligence and Robotics, Universitas Pelita Harapan.

Live at <https://feliksmakarios.github.io>. Built with Jekyll and served by GitHub Pages; bilingual (English / Bahasa Indonesia); content editable through Decap CMS at `/admin/`.

## Stack

- **Jekyll** via the `github-pages` gem. GitHub Pages builds on every push to `main`. `.github/workflows/check.yml` also builds the site and checks internal links and images on every push to `main` and every pull request.
- **Custom layout**, no external theme. System fonts on the main pages, light/dark theme toggle, responsive down to ~360px with a collapsible menu on phones.
- **Decap CMS** (`admin/`) for editing news, publications, students, demos, community service, teaching and blog posts from the browser.
- **Plugins:** `jekyll-sitemap` and `jekyll-feed`.

## Structure

```
.
├── _config.yml            # site metadata, author links (email, ORCID, Scholar, CV...), collections
├── _layouts/
│   ├── default.html       # all regular pages
│   ├── research-area.html # the four research-area detail pages
│   └── blog-post.html     # Markdown blog posts written in the CMS
├── _includes/
│   ├── head.html          # <head> for regular pages (wraps head-meta.html + main.css)
│   ├── head-meta.html     # shared meta: description, Open Graph, hreflang, favicons, theme init
│   ├── person-jsonld.html # schema.org Person data on the home pages
│   ├── pubs-jsonld.html   # schema.org ScholarlyArticle data on the publications pages
│   ├── pub-extras.html    # BibTeX / PDF / Open Access row under each publication
│   ├── hero-links.html    # contact links on the home pages (read from _config.yml)
│   ├── share.html         # "Bagikan" menu on blog articles (copy link, LinkedIn, WhatsApp, X)
│   ├── nav.html           # header, menu, theme toggle, EN/ID switch
│   └── footer.html
├── _sass/
│   ├── _tokens.scss       # colour, font and spacing variables (light + dark)
│   ├── _chrome.scss       # header, navigation, mobile menu, footer
│   └── _share.scss        # share menu
├── assets/css/
│   ├── main.scss          # styles for regular pages
│   └── article.scss       # site chrome + dark theme for the hand-built blog articles
├── _news/  _publications/  _students/  _demos/  _community_service/   # collections (one file per item)
├── _data/
│   ├── research.yml       # research areas, sub-areas, projects, open thesis topics
│   └── teaching.yml       # courses (with RPS, slides, assignments, exams, references) and supervision text
├── _posts/                # every blog article (see "Blog" below)
├── blog/<slug>/img/       # images and videos used by the blog articles
├── en/  id/               # page sources, one per language
├── demos/                 # static demo apps (Teachable Machine, NLP visualisations)
└── admin/                 # Decap CMS (config.yml) and an optional OAuth worker
```

## Editing content

The easiest route is the CMS at <https://feliksmakarios.github.io/admin/>. Every change it saves is a commit on `main`.

You can also edit the files directly:

| What | Where |
| --- | --- |
| Name, title, email, social links, CV path | `_config.yml` → `author` |
| About text, home page | `en/index.md`, `id/index.md` |
| News | `_news/*.md` (`date_str`, bilingual `title` and `text`) |
| Publications | `_publications/*.md` (see fields below) |
| Students | `_students/*.md` (`status: current` or `alumni`) |
| Research areas and open thesis topics | `_data/research.yml` |
| Courses and course materials | `_data/teaching.yml` (CMS: Teaching) |
| Demos | `_demos/*.md` |

### Publication fields

```yaml
slug: absa-ecom-2026          # also the BibTeX key
title: ...
authors: [F.V.P. Samosir, G.L. Tumanggor]
venue: Journal of Soft Computing Exploration, Vol. 7 No. 1, pp. 147-156
venue_type: journal           # journal | conference | seminar
year: 2026
link: https://doi.org/...     # DOI or publisher page (a doi.org link also fills the BibTeX doi field)
pdf: /assets/papers/...pdf    # optional: upload in the CMS (saved to assets/papers/) or paste a direct .pdf link
open_access: true             # optional: free to read on the publisher site; shows an "Open Access" badge
area: domain-specific-nlp
sub_area: ecommerce-reviews
```

Only share PDFs you are allowed to: the published version of an open-access paper, or your accepted manuscript for IEEE papers (IEEE lets authors post that on a personal site, not the final publisher PDF).

If the full author list is not known yet, end `authors` with `et al.`. It shows as written on the page, becomes `others` in BibTeX, and is left out of the structured data.

Use `link`, not `url`. Jekyll reserves `url` on collection items, so a `url` field is silently replaced by an internal path. For the same reason, demos use `demo_url`.

## Research areas

`_data/research.yml` drives `/en/research/`, `/id/research/` and the four area pages (`_layouts/research-area.html`). It is edited in the file, not in the CMS. Each area has:

- `sub_areas`: a publication or student appears under a sub-area when its `area` and `sub_area` match these ids.
- `projects`: each with `status: ongoing` or `completed`, which shows a badge; an optional `funding`; and optional `links` (`label` in en/id, `url`) for outputs such as papers, code or corpora.
- `open_topics`: thesis topics with `status: open`, `in-discussion` or `taken`. The area page can filter them by status, and the overview card counts the open ones.

Area pages also list the students whose `area` matches, and the overview cards show counts of publications, open topics and students.

## Teaching

`/en/teaching/` and `/id/teaching/` list every course from `_data/teaching.yml`. The catalog groups courses by subject. The semester panel groups offerings by academic year and expands the term marked `current: true`. Each course has its own page (`_layouts/course.html`), modelled on a classic lecturer course page:

- **This semester:** the running semester, fully expanded.
- **Previous semesters:** one collapsible block per past semester. Each semester has its own link, e.g. `/id/teaching/computational-intelligence/#ganjil-2026-2027`.

Every semester has five numbered sections: (1) RPS, which also carries the course information, (2) lecture slides, (3) quizzes and exams, (4) student assignments and projects, and (5) photos. An empty section shows "Akan segera diisi" / "Coming soon".

- **Add materials:** in the CMS, open Teaching → Course groups → the course → Semesters → the semester, then add rows. Each row has a title, a file (uploads go to `assets/teaching/`, or paste a link) and an optional note. Photos go to `assets/teaching/photos/`.
- **New semester:** add it at the top of Semesters and tick "Running now?". Untick it on the previous one. No new files are needed. Regular and employee classes of the same course in one term are a single semester entry. Each semester stores its own course code, since codes change with the curriculum.
- **New course:** add it in the CMS (or `_data/teaching.yml`) with a `slug`. Then create its two page files by copying an existing pair in `en/teaching/` and `id/teaching/` and changing `permalink`, `slug`, `course_id` and `title`.

## Blog

All articles live in `_posts/` and appear on `/en/blog/` and `/id/blog/`, newest first. There are two kinds:

1. **Markdown posts** written in the CMS (`layout: blog-post`). They support LaTeX through MathJax, code blocks and embedded video.
2. **Hand-built HTML articles** (`_posts/*.html`, `layout: null`). Each one is a full HTML document with its own typography. It pulls in the shared `<head>` (`head-meta.html`), the site header and footer, and `assets/css/article.css` for the dark theme. The article body is wrapped in `{% raw %}` so that LaTeX such as `{{NLP}}` is not treated as Liquid. Their images stay in `blog/<slug>/img/`.

Both kinds show a byline with the date and reading time (`_includes/post-byline.html`), links to the previous and next article (`_includes/post-nav.html`) and schema.org `BlogPosting` data (`_includes/post-jsonld.html`, via `head-meta.html`). A hand-built article places `{% include post-byline.html %}` before `share.html` and `{% include post-nav.html %}` before `footer.html`. The blog also has an Atom feed at `/blog/feed.xml` (jekyll-feed), which lists each post's `description` as its summary.

Useful front matter for both: `title`, `description`, `image` (social preview), `type` (`original` or `translation`), `original_title` / `original_author` / `original_url` / `original_date` for translations, `inspirations` for original work, `summary_id`, and `tags`. Posts are published at `/blog/<slug>/`.

## Bilingual pages

There is no i18n plugin. Each page exists twice, in `en/` and `id/`, with the same `slug:` in its front matter. The EN/ID switch uses `slug` to jump between the two, and `head-meta.html` uses it for the `hreflang` tags. When you add a page, add it in both folders. Blog articles are only in Indonesian; they set `switch_slug: blog`, so the switch opens the blog index instead.

## Local preview

You need Ruby 3.x and Bundler.

```bash
bundle install
LANG=C.UTF-8 bundle exec jekyll serve
```

Open <http://localhost:4000>. Without a UTF-8 locale, Sass may fail with `Invalid US-ASCII character`.

### Browser regression tests

Run from the repository root with Python 3 and Playwright installed. The script
serves the built site on a temporary loopback port and checks both languages,
keyboard navigation, publication filters, clipboard fallback and demo metadata.

```sh
bundle exec jekyll build
python -m playwright install chromium
python _tests/site.py
```


## CMS login

`admin/config.yml` signs in through the OAuth provider at `base_url` (a Vercel deployment) and asks for the `public_repo` scope, which is enough for a public repository. `admin/worker.js` is an alternative provider for Cloudflare Workers; see `admin/SETUP-OAUTH.md`. That file is excluded from the published site.

## Design tokens

Colours, fonts and widths are CSS variables in `_sass/_tokens.scss`, with a dark-theme set underneath. To rebrand, change `--color-accent`, `--font-serif` or `--measure`; everything else follows.

## Academic maintenance

The online CV at `/id/cv/` and `/en/cv/` is regenerated by Jekyll from the author settings, shared education includes, research projects, teaching data, publications and student records. To save an updated copy, use the print button on the online CV.

### Review new publications

1. Open **Actions → Academic maintenance**. The Monday 01:17 UTC run (08:17 WIB) also runs on demand when the DOI field is empty. Download the **academic-review** artifact within 30 days.
2. Read `publications.json`. Only DOI records linked to the configured ORCID in ORCID or Crossref are compared. Check source errors before interpreting an empty list. Papers without linked identifiers still need manual review. A matching normalized title blocks import even with a different DOI.
3. Confirm the authors, title and venue on the publisher page. For one eligible DOI, choose **Run workflow** on main and enter the DOI, area ID and corresponding sub-area ID from `_data/research.yml`. Only Crossref journal articles and conference papers with complete plain-text metadata are supported.
4. The workflow checks the site and opens a draft PR containing one publication and one bilingual news entry. Verify author initials, pages, date, field, and wording before marking ready. Nothing merges automatically. GitHub must allow Actions to create pull requests. If creation is disabled, open the PR from the pushed `academic/paper-…` branch. A repeated run cannot overwrite an existing branch.
5. Read `links.json` for the external links found on the built EN and ID pages. Confirm 404 and 410 responses in a browser. Access blocks, timeouts and other errors appear separately under `unverified`. Internal links are checked by HTMLProofer.

### Local checks

Run from the repository root with Python 3.11+ and PyYAML 6.0.3. Use a clean feature branch for draft creation.

```sh
python _tools/academic.py validate
python _tests/academic_test.py
python _tools/academic.py discover
# After reviewing a candidate, supply its DOI and matching IDs
python _tools/academic.py draft --doi "$DOI" --area "$AREA" --sub "$SUB"
bundle exec jekyll build
python _tools/links.py
```

Validation checks publication identifiers and metadata, area relationships, student references, open topic tags and bilingual news. The external APIs are independent of the public site build.

## Local Academic Assistant evaluation

Open the search dialog and select Academic Assistant. The browser builds a weighted BM25 index on first use and reuses it until the page is unloaded. Queries stay on the device. The assistant filters open thesis topics using metadata, supports common bilingual terms, corrects unambiguous single edits in longer words and offers refinements based on returned records. It does not retain conversation history. Complex queries may need fewer keywords.

After the Jekyll build, run the regression check with Node 22.12+.

```sh
node _tests/evaluate.mjs _site/assets/js/assistant.js /tmp/assistant-results.json --check
```

The two pipe-delimited fixtures contain 90 paired ID/EN scenarios. The first 140 questions supported development. The next 40 were tested separately before expanding the bilingual dictionary. Both sets now serve as regression cases. They are synthetic examples, not a sample of actual visitor queries. Review source labels when slugs or topic ordering change.

- Intent accuracy uses all 180 cases. The previous assistant's intent is inferred from its localized response for baseline comparisons.
- For 116 retrieval queries, average the fraction of annotated URL suffixes in the first five results per question. MRR uses the rank of the first annotated URL in the returned list. Most labels identify one required destination, not every plausible source.
- For 32 structured questions, compare the complete sequence of counts to values calculated from the built collections. This verifies consistency, not the underlying research data.
- For 32 out-of-scope queries, check for the unknown intent.
- CI thresholds are 90% intent accuracy, 90% Recall@5, 0.80 MRR, 100% structured answers and 90% out-of-scope handling. The runner reports engine latency separately from browser rendering. The browser test in `_tests/site.py` exercises refinement, keyboard access, typo tolerance and topic availability.
