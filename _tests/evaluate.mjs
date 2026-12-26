// Run from the repository root after building Jekyll. Node 22+.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";
const { answer } = await import(pathToFileURL(process.argv[2] || "_site/assets/js/assistant.js"));
const read = (path) => readFileSync(path, "utf8");
const normalize = (text) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const cases = ["questions", "extra"].flatMap((file) =>
  read("_tests/" + file + ".psv")
    .trim()
    .split("\n")
    .slice(1),
);
const results = [];
function classify({ summary, rows, intent }) {
  if (intent) return intent;
  // Compare the previous version, which exposed only localized answers.
  if (/belum menemukan|couldn't find/i.test(summary)) return "unknown";
  if (/^(Ditemukan.*topik|Belum ada topik|Open topics|No matching open)/i.test(summary))
    return "topics";
  if (
    /^(Ditemukan.*publikasi|Publications found|Tidak ada publikasi|No matching publications)/i.test(
      summary,
    )
  )
    return "papers";
  if (/^(courses|mata kuliah)/i.test(summary)) return "courses";
  if (/^(projects|proyek)/i.test(summary)) return "projects";
  if (/^(ada \d+ bidang|explore \d+ research)/i.test(summary)) return "areas";
  if (/^(tercatat|the site lists)/i.test(summary)) return "students";
  return (
    (rows.some((r) => r.url.endsWith("/cv/")) && "cv") ||
    (rows.some((r) => r.kind === "Email") && "contact") ||
    "sources"
  );
}
for (const lang of ["id", "en"]) {
  const index = JSON.parse(read("_site/assets/search/" + lang + ".json")).map(
    ([kind, title, info, url, meta = {}]) => ({
      kind,
      title,
      info,
      url,
      meta,
      key: normalize(title),
    }),
  );
  const papers = index.filter((x) => x.kind === "paper"),
    students = index.filter((x) => x.kind === "student"),
    topics = index.filter((x) => x.kind === "topic" && x.meta.status === "open");
  function fact(label) {
    if (["papers", "conference", "journal", "2024", "2025", "2026"].includes(label)) {
      const matches = papers.filter(
        (x) => label === "papers" || x.meta.venue === label || String(x.meta.year) === label,
      );
      return [
        matches.length,
        ...["journal", "conference"].map((v) => matches.filter((x) => x.meta.venue === v).length),
      ];
    }
    return {
      students: [
        students.length,
        ...["current", "alumni"].map((v) => students.filter((x) => x.meta.status === v).length),
      ],
      courses: [index.filter((x) => x.meta.course).length],
      areas: [index.filter((x) => x.meta.area).length],
      projects: [index.filter((x) => x.url.includes("#project-")).length],
      topics: [topics.length],
      basic: [topics.filter((x) => x.meta.levelId === "basic").length],
      regional: [topics.filter((x) => x.url.includes("/low-resource-languages/")).length],
    }[label];
  }
  for (const line of cases) {
    const [expected, target, id, en] = line.split("|");
    const question = lang === "id" ? id : en;
    if (!question || !target || !expected) throw Error("Incomplete benchmark row: " + line);
    const start = performance.now();
    const response = answer(normalize(question), index, lang === "id", normalize);
    const ms = performance.now() - start;
    const actual = classify(response);
    const urls = response.rows.map((x) => x.url);
    const row = { lang, question, expected, actual, ms, summary: response.summary, urls };
    if (target.startsWith("=")) {
      const numbers = (response.summary.match(/\d+/g) || []).map(Number);
      row.correct =
        actual === expected && JSON.stringify(numbers) === JSON.stringify(fact(target.slice(1)));
    } else if (target !== "-") {
      const relevant = target.split(",");
      const ranks = relevant.map((v) => urls.findIndex((u) => u.endsWith(v)) + 1);
      row.recall = ranks.filter((r) => r > 0 && r <= 5).length / relevant.length;
      row.rr = Math.max(...ranks.map((r) => (r ? 1 / r : 0)));
    }
    results.push(row);
  }
}
function scores(rows) {
  const mean = (arr) => +(arr.reduce((a, b) => a + Number(b), 0) / arr.length).toFixed(4);
  const subset = (k) => rows.filter((r) => k in r).map((r) => r[k]);
  const times = rows.map((r) => r.ms).sort((a, b) => a - b);
  return {
    n: rows.length,
    intent: mean(rows.map((r) => r.expected === r.actual)),
    recall5: mean(subset("recall")),
    mrr: mean(subset("rr")),
    facts: mean(subset("correct")),
    outside: mean(rows.filter((r) => r.expected === "unknown").map((r) => r.actual === "unknown")),
    p95: times[Math.ceil(times.length * 0.95) - 1],
    max: times.at(-1),
  };
}
for (const lang of ["id", "en", "all"])
  console.log(lang, scores(results.filter((r) => lang === "all" || r.lang === lang)));
for (const r of results.filter(
  (r) => r.actual !== r.expected || r.correct === false || r.recall === 0,
))
  console.log("Miss:", r.lang, r.question, r.actual, r.urls[0]);
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(results, null, 2));
if (process.argv.includes("--check")) {
  const s = scores(results);
  if (
    s.n < 100 ||
    !Object.values(s).every(Number.isFinite) ||
    s.intent < 0.9 ||
    s.recall5 < 0.9 ||
    s.mrr < 0.8 ||
    s.facts < 1 ||
    s.outside < 0.9
  )
    process.exitCode = 1;
}
