// Local, source-linked answers. Use collection metadata for counts and eligibility.
const filler = new Set(
  (
    "apa apakah saja bisa dapat berapa jumlah ada yang dan di oleh saya ingin cari mencari tentang untuk dengan dari pada dalam pak bapak feliks samosir terbaru tolong cocok rekomendasi rekomendasikan punya mengenai sedang masih terbuka pilihan minat tertarik menguasai tahu diajarkan diambil nya berapakah anda beliau ini itu dimiliki memiliki sebutkan tampilkan carikan jelaskan mana tingkat ide berjumlah pernah telah sudah " +
    "what which where can do does is are the a an me show find suggest recommend some for with by about of how many has have i know interested in and please my to on latest recent available open suitable teaches teach taught his total number list tell there any you he your s dr mr lecturer works written did conducted been count all from listed covers ideas could"
  ).split(" "),
);

function termsOf(q) {
  return [...new Set(q.split(" ").filter((word) => word && !filler.has(word)))];
}

// Normalize Indonesian and English phrases on both sides of retrieval.
const phrases = [
  [/\b(pemelajaran mesin|pembelajaran mesin|machine learning)\b/g, "ml"],
  [/\b(deep learning|pembelajaran mendalam)\b/g, "dl"],
  [/\b(natural language processing|pemrosesan bahasa alami|pengolahan bahasa alami)\b/g, "nlp"],
  [/\b(named entity recognition|pengenalan entitas bernama)\b/g, "ner"],
  [/\b(kereta rel listrik)\b/g, "krl"],
  [/\b(basis data|pangkalan data)\b/g, "database"],
  [/\b(sains data)\b/g, "data science"],
  [/\b(karya ilmiah|artikel ilmiah)\b/g, "paper"],
  [/\b(daftar riwayat hidup(?:nya)?)\b/g, "cv"],
  [/\b(dosen pembimbing|thesis advisor|thesis supervisor|pembimbing)\b/g, "supervisor"],
];
const synonyms = {
  surel: "email",
  kelas: "course",
  class: "course",
  pengantar: "intro",
  introduction: "intro",
  keadilan: "fairness",
  tokeniser: "tokenizer",
  pengenalan: "intro",
  statistika: "stats",
  statistics: "stats",
  statistik: "stats",
  linguistik: "linguistics",
  summarization: "peringkasan",
  sentimen: "sentiment",
  banjir: "flood",
  purchases: "purchase",
  transactions: "transaction",
  transaksi: "transaction",
  dokumen: "document",
  documents: "document",
  pribadi: "personal",
  reviews: "review",
  datasets: "dataset",
  produktivitas: "productivity",
  klasifikasi: "classification",
  anotasi: "annotation",
  pytorch: "torch",
  llms: "llm",
  detection: "deteksi",
  audits: "audit",
};
function canonical(text) {
  for (const [pattern, replacement] of phrases) text = text.replace(pattern, replacement);
  return text
    .split(" ")
    .map((x) => (Object.hasOwn(synonyms, x) ? synonyms[x] : x))
    .join(" ");
}

// One insertion, deletion, substitution or adjacent transposition. Never alter numbers.
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return near(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}

const caches = new WeakMap();
function buildIndex(index, normalize) {
  if (caches.has(index)) return caches.get(index);
  const df = new Map(),
    docs = new Map();
  let total = 0;
  for (const row of index) {
    const { meta: m } = row;
    const tf = new Map();
    let length = 0;
    for (const [text, weight] of [
      [row.title, 3],
      [m.alternate, 2],
      [row.info, 1],
      [m.course, 2],
      [m.prereq, 2],
      [m.skills?.map((skill) => (skill === "corpus" ? "linguistics" : skill)).join(" "), 3],
      [m.description, 1],
      [m.outcome, 1],
    ]) {
      if (!text) continue;
      for (const term of canonical(normalize(text)).split(" ")) {
        if (!term) continue;
        tf.set(term, (tf.get(term) || 0) + weight);
        length++;
      }
    }
    for (const term of tf.keys()) df.set(term, (df.get(term) || 0) + 1);
    total += length;
    docs.set(row, { tf, length });
  }
  const vocab = new Set([
    ...Object.values(synonyms),
    ...df.keys(),
    ..."publikasi publication publications skripsi thesis jurnal penelitian kuliah proyek research courses project papers".split(
      " ",
    ),
  ]);
  function correct(word) {
    if (!/^[a-z]{5,30}$/.test(word) || vocab.has(word) || filler.has(word)) return word;
    let match;
    for (const term of vocab) {
      if (term[0] === word[0] && /^[a-z]+$/.test(term) && near(word, term)) {
        if (match) return word;
        match = term;
      }
    }
    return match || word;
  }
  // BM25 with field-weighted term frequencies and corpus-wide document frequencies.
  function ranked(pool, words) {
    if (!words.length) return pool.slice();
    const scores = [];
    for (const row of pool) {
      const { tf, length } = docs.get(row);
      if (!words.every((w) => tf.has(w))) continue;
      const k = 1.2,
        b = 0.65,
        norm = k * (1 - b + (b * length) / (total / index.length));
      let score = 0;
      for (const w of words) {
        const idf = Math.log(1 + (index.length - df.get(w) + 0.5) / (df.get(w) + 0.5));
        score += (idf * tf.get(w) * (k + 1)) / (tf.get(w) + norm);
      }
      scores.push({ row, score });
    }
    return scores.sort((a, b) => b.score - a.score).map((x) => x.row);
  }
  const engine = { correct, ranked };
  caches.set(index, engine);
  return engine;
}

export function answer(q, index, id, normalize) {
  const t = (a, b) => (id ? a : b);
  const base = id ? "/id/" : "/en/";
  const page = (path) => index.find((x) => x.url === base + path);
  const group = (kind) => index.filter((x) => x.kind === kind);
  const raw = q;
  const result = (intent, summary, ...rows) => {
    const found = rows.filter(Boolean);
    return { intent, summary, rows: found, followups: nextQuestions(intent, found, id, raw) };
  };
  const missing = () =>
    result(
      "unknown",
      t(
        "Saya belum menemukan informasi yang sesuai. Coba nama bidang, judul, atau kata kunci lain.",
        "I couldn't find that information. Try a field, title or different keywords.",
      ),
      page("research/"),
      page("publications/"),
    );
  const { correct, ranked } = buildIndex(index, normalize);
  if (
    /\b(buatkan|tuliskan|write|generate|compose|biaya kuliah|uang kuliah|tuition|nilai ujian|exam grades?|gaji|salary|rektor|president|dekan|dean)\b/.test(
      q,
    )
  )
    return missing();

  q = canonical(q).split(" ").map(correct).join(" ");
  const resource = /\b(demos?|blog|tutorial)\b/.test(q);
  if (resource) {
    const kind = /\b(demos?)\b/.test(q) ? "demo" : "blog";
    const words = termsOf(q.replace(/\b(demos?|blog|tulisan|artikel|post|tutorial)\b/g, " "));
    const docs = ranked(group(kind), words);
    return docs.length
      ? result(
          "sources",
          t("Sumber terkait di situs ini", "Related sources on this site"),
          ...docs.slice(0, 5),
        )
      : missing();
  }
  const count = /\b(berapa|berapakah|jumlah|how many|number|total)\b/.test(q);
  const topic = /\b(topik|skripsi|tugas akhir|ta|thesis|topics?)\b/.test(q);
  const papers =
    /\b(publikasi|artikel|makalah|study|jurnal|konferensi|papers?|articles?|publications?|journals?|conferences?)\b/.test(
      q,
    );
  const contact =
    /\bsupervisor\b/.test(q) ||
    /\b(email|e mail|kontak|hubungi|menghubungi|contact|kolaborasi|collaborat\w*)\b/.test(q);
  const home = page("");
  if (contact && home?.meta.email)
    return result(
      "contact",
      t(
        "Untuk pertanyaan akademik atau kolaborasi, hubungi Feliks Samosir melalui ",
        "For academic questions or collaboration, contact Feliks Samosir at ",
      ) +
        home.meta.email +
        ".",
      { kind: "Email", title: home.meta.email, info: home.title, url: "mailto:" + home.meta.email },
      home,
    );
  if (!topic && /\b(cv|curriculum vitae|resume)\b/.test(q) && home?.meta.pdf)
    return result(
      "cv",
      t("CV tersedia dalam versi daring dan PDF.", "The CV is available online and as a PDF."),
      page("cv/"),
      { kind: "PDF", title: t("Unduh CV", "Download CV"), info: home.title, url: home.meta.pdf },
    );

  if (
    !topic &&
    !papers &&
    /\b(mahasiswa|bimbingan|students?|mentees|alumni)\b/.test(q) &&
    (count || /\b(supervised|bimbingan|alumni)\b/.test(q))
  ) {
    const students = group("student");
    const current = students.filter((s) => s.meta.status === "current").length;
    const alumni = students.filter((s) => s.meta.status === "alumni").length;
    return result(
      "students",
      t(
        `Tercatat ${students.length} mahasiswa bimbingan, terdiri dari ${current} mahasiswa aktif dan ${alumni} alumni.`,
        `The site lists ${students.length} supervised students, including ${current} current students and ${alumni} alumni.`,
      ),
      page("students/"),
    );
  }

  if (topic) {
    const noDL = /\b(tanpa|belum|tidak|without|no|never|not)\b.{0,45}\b(deep learning|dl)\b/.test(
      q,
    );
    let pool = group("topic").filter((r) => r.meta.status === "open");
    if (noDL)
      pool = pool.filter(
        (r) =>
          !r.meta.skills?.some((s) => ["dl", "torch", "transformers"].includes(s)) &&
          !/deep learning|\bdl\b|seq2seq|bert/i.test(r.meta.prereq),
      );
    // Apply explicit area and level filters before looking for descriptive words.
    const regional =
      /\b(bahasa daerah|local languages?|regional languages?|low resource languages?)\b/g;
    if (q.match(regional)) pool = pool.filter((r) => r.url.includes("/low-resource-languages/"));
    const level = q.match(/\b(pemula|beginners?|menengah|intermediate|lanjut|advanced)\b/)?.[0];
    if (level) {
      const code = /pemula|beginner/.test(level)
        ? "basic"
        : /menengah|intermediate/.test(level)
          ? "mid"
          : "high";
      pool = pool.filter((r) => r.meta.levelId === code);
    }
    const excluded = new Set();
    const text = q.replace(
      /\b(?:tanpa|without|no|tidak bisa|belum bisa) (python|torch|transformers|ml|llm|stats)\b/g,
      (_, skill) => {
        excluded.add(skill);
        return " ";
      },
    );
    pool = pool.filter((r) => !r.meta.skills?.some((skill) => excluded.has(skill)));
    const words = termsOf(
      text
        .replace(regional, " ")
        .replace(level || "", " ")
        .replace(
          /\b(tugas akhir|topik|skripsi|ta|thesis|topics?|project|research|riset|penelitian|bahasa|language|tersedia|dikerjakan|butuh|keahlian|skill|skills|memakai|using|menggunakan|tanpa|belum|pernah|pengalaman|memiliki|belajar|tidak|without|no|never|not|experience|used|studied|any|but|tetapi|tapi|saya|cocok|sarankan|bagi|berikan|rekomendasinya|relevant|use|would|like|looking|based|skills|myself)\b/g,
          " ",
        )
        .replace(noDL ? /\b(deep learning|dl)\b/g : /^$/, ""),
    );
    const requested = words.filter((w) =>
      ["python", "torch", "transformers", "stats", "llm", "dl"].includes(w),
    );
    pool = pool.filter((r) => requested.every((w) => r.meta.skills?.includes(w)));
    const matches = ranked(pool, words);
    const caveat = noDL
      ? t(
          " Filter ini hanya memeriksa label dan prasyarat terkait deep learning.",
          " This filter only checks tags and prerequisites related to deep learning.",
        )
      : "";
    const summary = matches.length
      ? t(
          `Ditemukan ${matches.length} topik terbuka. Periksa prasyarat sebelum memilih.`,
          `Open topics found: ${matches.length}. Check the prerequisites before choosing.`,
        )
      : t(
          "Belum ada topik terbuka yang cocok. Coba kurangi kata kunci.",
          "No matching open topics. Try fewer keywords.",
        );
    return result(
      "topics",
      summary + caveat,
      ...matches.map((r) => ({
        ...r,
        info: [r.meta.level, r.meta.prereq].filter(Boolean).join(" · "),
      })),
      page("research/topics/"),
    );
  }
  if (papers) {
    const journal = /\b(jurnal|journals?)\b/.test(q),
      conference = /\b(konferensi|conferences?)\b/.test(q);
    const words = termsOf(
      q.replace(
        /\b(publikasi|artikel|makalah|study|jurnal|konferensi|papers?|articles?|publications?|journals?|conferences?|published|terbit|diterbitkan|tahun|year|terakhir|most)\b/g,
        " ",
      ),
    );
    const years = words.filter((w) => /^(19|20)\d{2}$/.test(w));
    const pool = group("paper")
      .filter((r) => !years.length || years.includes(String(r.meta.year)))
      .filter(
        (r) => journal === conference || r.meta.venue === (journal ? "journal" : "conference"),
      );
    const matches = ranked(
      pool,
      words.filter((w) => !years.includes(w)),
    );
    const chronological = !words.length || /\b(latest|recent|terbaru|terakhir)\b/.test(q);
    if (chronological) matches.sort((a, b) => b.meta.year - a.meta.year);
    if (!matches.length)
      return result(
        "papers",
        t(
          "Tidak ada publikasi yang cocok dalam daftar situs.",
          "No matching publications are listed.",
        ),
        page("publications/"),
      );
    const j = matches.filter((r) => r.meta.venue === "journal").length;
    const n = matches.length;
    return result(
      "papers",
      t(
        `Ditemukan ${n} publikasi (${j} artikel jurnal dan ${n - j} makalah konferensi). ${chronological ? "Diurutkan dari tahun terbaru." : "Diurutkan berdasarkan relevansi."}`,
        `Publications found: ${n} (journal articles: ${j}, conference papers: ${n - j}). ${chronological ? "Newest years first." : "Ranked by relevance."}`,
      ),
      ...matches,
      page("publications/"),
    );
  }
  if (
    /\b(mata kuliah|kuliah|matkul|courses?|teach|teaches|taught|teaching|diajarkan|diampu)\b/.test(
      q,
    )
  ) {
    const words = termsOf(
      q.replace(/\b(mata kuliah|kuliah|matkul|courses?|teaching|diampu)\b/g, " "),
    );
    const rows = ranked(
      index.filter((r) => r.meta.course),
      words,
    );
    return result(
      "courses",
      t(`Mata kuliah yang ditemukan: ${rows.length}.`, `Courses found: ${rows.length}.`),
      ...rows,
      page("teaching/"),
    );
  }
  const research = /\b(riset|risetnya|penelitian|research|projects?|proyek|bidang)\b/.test(q);
  const words = termsOf(
    q.replace(
      /\b(riset|penelitian|research|projects?|proyek|bidang|risetnya|areas?|interests?|fields?|fokus|focus|jelaskan|tell|us)\b/g,
      " ",
    ),
  );
  if (/\b(projects?|proyek)\b/.test(q)) {
    const projects = ranked(
      group("research").filter((r) => r.url.includes("#project-")),
      words,
    );
    return result(
      "projects",
      t(`Proyek yang ditemukan: ${projects.length}.`, `Projects found: ${projects.length}.`),
      ...projects,
      page("research/"),
    );
  }
  if (research && !words.length) {
    const areas = index.filter((r) => r.meta.area);
    return result(
      "areas",
      t(
        `Ada ${areas.length} bidang riset. Pilih bidang untuk melihat proyek dan publikasinya.`,
        `Explore ${areas.length} research areas and their projects and publications.`,
      ),
      ...areas,
      page("research/"),
    );
  }
  if (!words.length) return missing();
  const related = ranked(
    index.filter((r) => r.kind !== "topic" && (!research || r.kind === "research" || r.meta.area)),
    words,
  );
  return related.length
    ? result(
        "sources",
        t("Sumber terkait di situs ini", "Related sources on this site"),
        ...related.slice(0, 5),
      )
    : missing();
}

// Refine the current query using only values present in its results.
// The displayed question is self-contained. No conversation history is stored.
function nextQuestions(intent, rows, id, q) {
  const t = (a, b) => (id ? a : b);
  const choices = [];
  const add = (label, query = label) => {
    if (query !== q && query.length <= 320) choices.push({ label, query });
  };
  if (intent === "topics") {
    const matches = rows.filter((r) => r.kind === "topic");
    const levels = new Set(matches.map((r) => r.meta.level));
    if (levels.size > 1) for (const label of levels) if (label) add(label, q + " " + label);
    if (
      matches.some((r) => r.meta.skills?.includes("python")) &&
      matches.some((r) => !r.meta.skills?.includes("python"))
    )
      add("Python", q + " Python");
    if (!choices.length) add(t("Semua topik skripsi", "All thesis topics"));
  } else if (intent === "papers") {
    const papers = rows.filter((r) => r.kind === "paper");
    const years = new Set(papers.map((r) => r.meta.year));
    if (years.size > 1) add(String(Math.max(...years)), q + " " + Math.max(...years));
    if (
      new Set(papers.map((r) => r.meta.venue)).size > 1 &&
      !/\b(jurnal|konferensi|journals?|conferences?)\b/.test(q)
    ) {
      for (const label of [t("Jurnal", "Journal"), t("Konferensi", "Conference")])
        add(label, q + " " + label);
    }
    if (!choices.length) add(t("Publikasi terbaru", "Latest publications"));
  } else if (["areas", "projects", "sources"].includes(intent)) {
    const batak = rows.some((r) => /batak toba/i.test(r.title)) && /batak|toba/.test(q);
    add(
      batak
        ? t("Topik skripsi Batak Toba", "Batak Toba thesis topics")
        : t("Topik skripsi", "Thesis topics"),
    );
    add(t("Publikasi terbaru", "Latest publications"));
  } else {
    add(t("Bidang riset", "Research areas"));
    add(t("Topik untuk pemula", "Beginner thesis topics"));
  }
  return choices.slice(0, 3);
}
