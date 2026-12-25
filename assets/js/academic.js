// Enhance the existing Jekyll pages. All content remains available without JavaScript.
(() => {
  const [, lang, menu, slug] = location.pathname.replace(/index\.html$/, "").split("/");
  if (
    !["id", "en"].includes(lang) ||
    !["", "teaching", "research", "publications", "students", "demos", "blog"].includes(menu)
  )
    return;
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
      all(".area-card").forEach((card) =>
        link(
          b,
          card.querySelector(".btn-detail").getAttribute("href") + "#topics",
          card.querySelector("h3").textContent,
        ),
      );
    }
    const b = box(t("Proyek dan publikasi", "Projects and publications"));
    link(b, "https://nlptoba.org/", "NLP Batak Toba");
    link(b, "https://github.com/cppmai1103/CoRaL", "CoRaL");
    link(b, base + "publications/", t("Daftar publikasi", "Publication list"));
  } else if (menu === "publications" || menu === "students") {
    // Read the counts after the original page filters have updated them.
    const pub = menu === "publications",
      b = box(
        pub ? t("Tahun publikasi", "Publication year") : t("Tahun kelulusan", "Graduation year"),
      );
    const years = all(".primary .year-group");
    function update() {
      b.querySelectorAll("a,p").forEach((a) => a.remove());
      years
        .filter((g) => g.style.display !== "none")
        .forEach((g) =>
          shortcut(
            b,
            g,
            g.querySelector(".year-label").textContent +
              " · " +
              g.querySelector(".year-count").textContent,
          ),
        );
      if (!b.querySelector("a"))
        b.append(
          node(
            "p",
            "callout",
            t("Belum ada alumni dalam bidang ini.", "No alumni in this area yet."),
          ),
        );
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
    if (pub) window.addEventListener("popstate", update);
    update();
    q(".pub-filter").addEventListener("click", () => queueMicrotask(update));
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
    adjust();
  }

  document.body.classList.add("academic");
})();
