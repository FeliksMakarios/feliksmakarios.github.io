// Local, source-linked answers. Use collection metadata for counts and eligibility.
const filler = new Set(
  (
    "apa apakah saja bisa dapat berapa jumlah ada yang dan di oleh saya ingin cari mencari tentang untuk dengan dari pada dalam pak bapak feliks samosir terbaru tolong cocok rekomendasi rekomendasikan punya mengenai sedang masih terbuka pilihan minat tertarik menguasai tahu diajarkan diambil nya berapakah anda beliau ini itu dimiliki memiliki sebutkan tampilkan carikan jelaskan mana berjumlah pernah telah sudah " +
    "what which where can do does is are the a an me show find suggest recommend some for with by about of how many has have i know interested in and please my to on latest recent available open suitable teaches teach taught his total number list tell there any you he your s dr mr lecturer works written did conducted been"
  ).split(" "),
);

function termsOf(q) {
  return [...new Set(q.split(" ").filter((word) => word && !filler.has(word)))];
}

export function answer(q, index, id, normalize) {
  const t = (a, b) => (id ? a : b);
  const base = id ? "/id/" : "/en/";
  const page = (path) => index.find((x) => x.url === base + path);
  const group = (kind) => index.filter((x) => x.kind === kind);
  const result = (summary, ...rows) => ({ summary, rows: rows.filter(Boolean) });
  const missing = () =>
    result(
      t(
        "Saya belum menemukan informasi yang sesuai. Coba nama bidang, judul, atau kata kunci lain.",
        "I couldn't find that information. Try a field, title or different keywords.",
      ),
      page("research/"),
      page("publications/"),
    );
  q = q
    .replace(/\bfairness\b/g, id ? "keadilan" : "fairness")
    .replace(/\bkeadilan\b/g, id ? "keadilan" : "fairness")
    .replace(/\bnatural language processing\b/g, "nlp");
  const count = /\b(berapa|berapakah|jumlah|how many|number|total)\b/.test(q);
  const topic = /\b(topik|skripsi|tugas akhir|ta|thesis|topics?)\b/.test(q);
  const papers =
    /\b(publikasi|artikel|makalah|jurnal|konferensi|papers?|articles?|publications?|journals?|conferences?)\b/.test(
      q,
    );
  const contact =
    /\b(email|e mail|kontak|hubungi|menghubungi|contact|kolaborasi|collaborat\w*)\b/.test(q);
  const home = page("");
  if (contact && home?.meta.email)
    return result(
      t(
        "Untuk pertanyaan akademik atau kolaborasi, hubungi Feliks Samosir melalui ",
        "For academic questions or collaboration, contact Feliks Samosir at ",
      ) +
        home.meta.email +
        ".",
      { kind: "Email", title: home.meta.email, info: home.title, url: "mailto:" + home.meta.email },
      home,
    );
  if (/\b(cv|curriculum vitae|resume)\b/.test(q) && home?.meta.pdf)
    return result(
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
      t(
        `Tercatat ${students.length} mahasiswa bimbingan, terdiri dari ${current} mahasiswa aktif dan ${alumni} alumni.`,
        `The site lists ${students.length} supervised students, including ${current} current students and ${alumni} alumni.`,
      ),
      page("students/"),
    );
  }

  // Match whole words, favor titles and require evidence for specific constraints.
  function ranked(pool, words) {
    return pool
      .map((row) => {
        const title = new Set(row.key.split(" "));
        const tags = new Set(
          normalize(
            [row.info, row.meta.prereq, row.meta.level, ...(row.meta.skills || [])].join(" "),
          ).split(" "),
        );
        const body = new Set(
          normalize([row.meta.description, row.meta.outcome].join(" ")).split(" "),
        );
        let points = 0,
          hits = 0;
        for (const word of words) {
          const weight = title.has(word) ? 5 : tags.has(word) ? 3 : body.has(word) ? 1 : 0;
          if (weight) hits++;
          points += weight;
        }
        return { row, points, hits };
      })
      .filter((item) => item.hits === words.length)
      .sort((a, b) => b.points - a.points)
      .map((item) => item.row);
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
    const words = termsOf(
      q
        .replace(regional, " ")
        .replace(level || "", " ")
        .replace(
          /\b(tugas akhir|topik|skripsi|ta|thesis|topics?|research|riset|penelitian|bahasa|language|tersedia|dikerjakan|butuh|keahlian|skill|skills|memakai|using|menggunakan|tanpa|belum|pernah|pengalaman|memiliki|belajar|tidak|without|no|never|not|experience|used|studied|any|but|tetapi|tapi|saya|cocok|sarankan|bagi|berikan|rekomendasinya|relevant|use|would|like|looking|based|skills|myself)\b/g,
          " ",
        )
        .replace(noDL ? /\b(deep learning|dl)\b/g : /^$/, ""),
    );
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
        /\b(publikasi|artikel|makalah|jurnal|konferensi|papers?|articles?|publications?|journals?|conferences?|published|terbit|diterbitkan|tahun|year|terakhir|most)\b/g,
        " ",
      ),
    );
    const pool = group("paper").filter(
      (r) => journal === conference || r.meta.venue === (journal ? "journal" : "conference"),
    );
    const matches = ranked(pool, words).sort((a, b) => b.meta.year - a.meta.year);
    if (!matches.length)
      return result(
        t(
          "Tidak ada publikasi yang cocok dalam daftar situs.",
          "No matching publications are listed.",
        ),
        page("publications/"),
      );
    const j = matches.filter((r) => r.meta.venue === "journal").length;
    const n = matches.length;
    return result(
      t(
        `Ditemukan ${n} publikasi (${j} artikel jurnal dan ${n - j} makalah konferensi). Diurutkan dari tahun terbaru.`,
        `Publications found: ${n} (journal articles: ${j}, conference papers: ${n - j}). Newest years first.`,
      ),
      ...matches,
      page("publications/"),
    );
  }
  if (/\b(mata kuliah|matkul|courses?|teach|teaches|taught|teaching|diajarkan|diampu)\b/.test(q)) {
    const words = termsOf(q.replace(/\b(mata kuliah|matkul|courses?|teaching|diampu)\b/g, " "));
    const rows = ranked(
      index
        .filter((r) => r.meta.course)
        .map((r) => ({
          ...r,
          meta: {
            ...r.meta,
            description: r.meta.course.replace("natural-language-processing", "nlp"),
          },
        })),
      words,
    );
    return result(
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
      t(`Proyek yang ditemukan: ${projects.length}.`, `Projects found: ${projects.length}.`),
      ...projects,
      page("research/"),
    );
  }
  if (research && !words.length) {
    const areas = index.filter((r) => r.meta.area);
    return result(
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
        t("Sumber terkait di situs ini", "Related sources on this site"),
        ...related.slice(0, 5),
      )
    : missing();
}
