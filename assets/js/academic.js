// Enhance the existing Jekyll pages. All content remains available without JavaScript.
(() => {
  const [, lang, menu, slug] = location.pathname.replace(/index\.html$/, "").split("/");
  if (
    !["id", "en"].includes(lang) ||
    !["", "teaching", "research", "publications", "students", "demos", "blog"].includes(menu)
  )
    return;
  if (menu === "research" && slug === "topics") {
    document.body.classList.add("academic");
    return;
  }
  const base = "/" + lang + "/",
    t = (id, en) => (lang === "id" ? id : en);
  const q = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  function node(tag, cls, text) {
    const n = document.createElement(tag);
    n.className = cls || "";
    if (text) n.textContent = text;
    return n;
  }
  function jump(el) {
    if (!el) return;
    if (el.matches("details")) el.open = true;
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "start" });
  }
  const article = q("article.prose"),
    cols = node("div", "columns"),
    main = node("div", "primary"),
    side = node("aside", menu ? "rail" : "updates");
  main.append(...article.childNodes);
  cols.append(main, side);
  article.append(cols);
  function box(title) {
    const b = node("section", "sidebox");
    b.append(node("h2", "", title));
    side.append(b);
    return b;
  }
  function link(b, path, name) {
    const a = node("a", "", name);
    a.setAttribute("href", path);
    if (path.startsWith("https:")) {
      a.target = "_blank";
      a.rel = "noopener";
    }
    if (path.startsWith("#"))
      a.onclick = (e) => {
        e.preventDefault();
        jump(document.getElementById(path.slice(1)));
      };
    b.append(a);
    return a;
  }
  let serial = 0;
  function shortcut(b, el, title) {
    if (!el.id) el.id = "shortcut-" + ++serial;
    return link(b, "#" + el.id, title || el.textContent.trim());
  }
  function headingLinks() {
    const b = box(t("Di halaman ini", "On this page"));
    all(".primary h2:not(.visually-hidden)").forEach((e) => shortcut(b, e));
  }
  function resources() {
    const b = box(t("Sumber belajar", "Learning resources"));
    link(b, "https://feliksmakarios.github.io/kupasai/", "KupasAI");
    link(b, "/demos/visualisasi-interaktif-nlp/", t("Visualisasi NLP", "NLP visualizations"));
    link(b, base + "demos/", t("Koleksi demo", "Demo gallery"));
  }
  if (!menu) {
    article.classList.add("home");
    const hero = q(".hero"),
      timeline = q(".news-timeline"),
      title = timeline?.previousElementSibling;
    if (!timeline) {
      article.replaceChildren(...main.childNodes);
      return;
    }
    cols.before(hero);
    side.append(title, timeline);
    const jumpLink = node("a", "jumpnews", title.textContent + " ↓");
    jumpLink.href = "#" + title.id;
    hero.after(jumpLink);
    all(".news-body").forEach((body) => {
      const d = node("details"),
        s = node("summary");
      s.append(body.querySelector("strong"));
      d.append(s, ...body.childNodes);
      body.append(d);
    });
    const facts = q(".about-facts"),
      items = all(".about-facts dd"),
      topics = node("div", "profile-topics");
    topics.setAttribute("role", "group");
    topics.setAttribute("aria-label", t("Topik profil", "Profile topics"));
    facts.before(topics);
    function choose(n) {
      items.forEach((dd, i) => {
        dd.hidden = i !== n;
        dd.previousElementSibling.hidden = i !== n;
        topics.children[i].setAttribute("aria-pressed", String(i === n));
      });
    }
    all(".about-facts dt").forEach((dt, i) => {
      const b = node("button", "topic", dt.textContent);
      items[i].id = "bio" + i;
      b.setAttribute("aria-controls", items[i].id);
      b.onclick = () => choose(i);
      topics.append(b);
    });
    choose(0);
  } else if (menu === "teaching") {
    if (slug) headingLinks();
    else {
      const b = box(t("Semester ini", "This semester")),
        groups = all(".primary>.area-grid");
      all(".course-card .course-badge").forEach((badge) => {
        const a = badge.closest(".course-card").querySelector("h3 a");
        link(b, a.getAttribute("href"), a.textContent);
      });
      if (!b.querySelector("a")) b.remove();
      if (groups.length) {
        const tabs = node("div", "pub-filter");
        tabs.setAttribute("role", "group");
        tabs.setAttribute("aria-label", t("Kelompok mata kuliah", "Course groups"));
        groups[0].previousElementSibling.before(tabs);
        [t("Semua", "All"), ...groups.map((g) => g.previousElementSibling.textContent)].forEach(
          (name, i) => {
            const btn = node("button", "", name);
            btn.onclick = () => {
              groups.forEach((g, j) => {
                g.hidden = g.previousElementSibling.hidden = i !== 0 && i !== j + 1;
              });
              [...tabs.children].forEach((x) => {
                x.classList.toggle("active", x === btn);
                x.setAttribute("aria-pressed", x === btn);
              });
            };
            tabs.append(btn);
          },
        );
        tabs.firstChild.click();
      }
    }
    resources();
  } else if (menu === "research") {
    if (slug) headingLinks();
    else {
      const b = box(t("Topik skripsi", "Thesis topics"));
      all(".map-area:has(.map-topics)").forEach((card) =>
        link(
          b,
          card.querySelector(".map-topics").getAttribute("href"),
          card.querySelector(".map-name").textContent,
        ),
      );
    }
    const b = box(t("Proyek dan publikasi", "Projects and publications"));
    link(b, "https://nlptoba.org/", "NLP Batak Toba");
    link(b, "https://github.com/cppmai1103/CoRaL", "CoRaL");
    if (slug) link(b, base + "publications/", t("Daftar publikasi", "Publication list"));
    else
      all(".research-extra").forEach((section) => {
        section.classList.add("sidebox");
        side.append(section);
      });
  } else if (menu === "publications" || menu === "students") {
    const pub = menu === "publications";
    if (pub) {
      const panel = box(t("Publikasi per tahun", "Publications by year"));
      const chart = node("div", "pub-chart");
      panel.append(chart);
      const years = all(".pub-timeline .year-group").reverse();
      function draw() {
        const max = Math.max(1, ...years.map((g) => Number(g.dataset.count)));
        const ceiling = max <= 4 ? max : Math.ceil(max / 2) * 2;
        const ticks = node("div", "ticks");
        const columns = node("div", "columns-plot");
        chart.replaceChildren(ticks, columns);
        for (let i = 0; i <= ceiling; i += ceiling <= 4 ? 1 : ceiling / 2) {
          const tick = node("span", "", String(i));
          tick.style.bottom = (100 * i) / ceiling + "%";
          ticks.append(tick);
        }
        years.forEach((group) => {
          const n = Number(group.dataset.count);
          const button = node("button", "year-bar");
          button.type = "button";
          button.disabled = !n;
          button.setAttribute(
            "aria-label",
            group.dataset.year + " · " + group.querySelector(".year-count").textContent,
          );
          const bar = node("span", "bar");
          bar.style.height = (100 * n) / ceiling + "%";
          bar.append(node("b", "", String(n)));
          button.append(bar, node("span", "axis-year", group.dataset.year));
          button.onclick = () => jump(group);
          columns.append(button);
        });
      }
      document.addEventListener("publications-filtered", draw);
      draw();
    } else {
      const panel = box(t("Skripsi per bidang", "Theses by research area"));
      const students = all(".student-item");
      const filters = all(".student-filter button");
      const entries = filters
        .slice(1)
        .map((filter) => ({
          filter,
          label: filter.textContent.replace(/\s*\(\d+\)\s*$/, ""),
          count: students.filter((s) => s.dataset.area === filter.dataset.filter).length,
        }))
        .sort((a, b) => b.count - a.count);
      const plot = node("div", "theses");
      panel.append(plot);
      plot.append(
        node(
          "p",
          "scope",
          students.length +
            t(" skripsi · mahasiswa aktif dan alumni", " theses · current students and alumni"),
        ),
      );
      for (const { filter, label, count } of entries) {
        const button = node("button", "field-bar");
        button.type = "button";
        button.dataset.area = filter.dataset.filter;
        const track = node("span", "track"),
          bar = node("span", "bar");
        bar.style.width = (100 * count) / Math.max(1, entries[0].count) + "%";
        track.append(bar);
        button.append(node("span", "", label), node("b", "", String(count)), track);
        button.onclick = () => {
          (filter.classList.contains("active") ? filters[0] : filter).click();
          if (matchMedia("(max-width:970px)").matches) jump(q(".student-filter"));
        };
        plot.append(button);
      }
      function sync() {
        const selected = q(".student-filter .active").dataset.filter;
        all(".field-bar").forEach((b) =>
          b.setAttribute("aria-pressed", String(b.dataset.area === selected)),
        );
        all(".alumni-timeline .year-group").forEach((g) => {
          g.open = selected !== "all" && g.style.display !== "none";
        });
      }
      q(".student-filter").addEventListener("click", sync);
      sync();
    }
    const related = box(
      pub ? t("Profil akademik", "Academic profiles") : t("Bimbingan", "Supervision"),
    );
    if (pub) {
      link(related, "https://scholar.google.com/citations?user=JGC7RIoAAAAJ", "Google Scholar");
      link(related, "https://orcid.org/0009-0006-0364-0275", "ORCID");
    } else {
      link(related, base + "research/", t("Bidang riset", "Research areas"));
      link(
        related,
        base + "teaching/#supervision",
        t("Informasi bimbingan", "Supervision information"),
      );
    }
  } else if (menu === "demos" || menu === "blog") {
    const demo = menu === "demos",
      b = box(demo ? t("Pilih demo", "Jump to demo") : t("Daftar tulisan", "Article index"));
    function index() {
      b.querySelectorAll("a").forEach((a) => a.remove());
      all(demo ? ".card-demo" : ".blog-item")
        .filter((el) => el.style.display !== "none" && !el.closest("[hidden]"))
        .forEach((el) => {
          const a = el.querySelector(demo ? "h3" : ".blog-title a");
          if (demo) shortcut(b, el, a.textContent.split(":")[0]);
          else link(b, a.getAttribute("href"), a.textContent);
        });
    }
    index();
    q(demo ? ".demo-tabs" : ".blog-filter").addEventListener("click", () => queueMicrotask(index));
    if (demo) {
      const x = box(t("Belajar lebih lanjut", "Further learning"));
      link(x, "https://feliksmakarios.github.io/kupasai/", "KupasAI");
      link(x, base + "teaching/", t("Mata kuliah", "Courses"));
    } else {
      const x = box(t("Tentang blog", "About this blog"));
      x.append(q(".primary .callout"), q(".primary .muted-note"));
    }
  }
  // Put shortcuts before the content on narrow screens for keyboard users.
  if (menu) {
    const button = node(
      "button",
      "rail-toggle",
      side.querySelector("h2").textContent + " · " + t("Pintasan", "Shortcuts"),
    );
    side.id = "sidebar";
    button.setAttribute("aria-controls", side.id);
    button.setAttribute("aria-expanded", "false");
    button.onclick = () =>
      button.setAttribute("aria-expanded", button.getAttribute("aria-expanded") !== "true");
    cols.before(button);
    const mobile = window.matchMedia("(max-width: 970px)");
    const adjust = () => {
      if (mobile.matches) cols.prepend(side);
      else cols.append(side);
    };
    mobile.addEventListener("change", adjust);
    if (menu === "research" && !slug) {
      button.textContent = t("Pintasan riset dan pengabdian", "Research and engagement");
    }
    adjust();
  }

  document.body.classList.add("academic");

  // Search results and incoming links can point into collapsed sections.
  function reveal() {
    const el = document.getElementById(location.hash.slice(1));
    if (!el) return;
    if (side.contains(el) && menu) q(".rail-toggle").setAttribute("aria-expanded", "true");
    for (let parent = el.parentElement; parent; parent = parent.parentElement) {
      if (parent.matches("details")) parent.open = true;
    }
    if (el.matches(".topic-item,.news-item")) el.querySelector("details").open = true;
    if (el.closest(".about-facts dd")) {
      const idx = all(".about-facts dd").indexOf(el.closest("dd"));
      all(".profile-topics button")[idx]?.click();
    }
    jump(el);
  }
  window.addEventListener("hashchange", reveal);
  reveal();
})();
