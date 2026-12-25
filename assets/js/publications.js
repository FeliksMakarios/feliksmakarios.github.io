(() => {
  const form = document.querySelector(".explore");
  const buttons = [...document.querySelectorAll(".pub-filter button")];
  const groups = [...document.querySelectorAll(".pub-timeline .year-group")];
  const query = form.querySelector("input"),
    year = form.querySelector("#pub-year"),
    type = form.querySelector("#pub-type");
  const id = document.documentElement.lang === "id";
  const normalize = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const metadata = new Map(
    [...document.querySelectorAll(".pub-item")].map((item) => [
      item,
      normalize(
        [
          item.querySelector(".pub-title").textContent,
          item.querySelector(".pub-authors").textContent,
          item.querySelector(".pub-venue").textContent,
          item.querySelector(".pub-title a")?.href,
        ].join(" "),
      ),
    ]),
  );
  const keys = ["area", "year", "type", "q"];
  function render() {
    const params = new URLSearchParams(location.search);
    const area = buttons.some((b) => b.dataset.filter === params.get("area"))
      ? params.get("area")
      : "all";
    for (const select of [year, type]) {
      select.value = params.get(select.id.slice(4)) || "";
      if (select.selectedIndex < 0) select.selectedIndex = 0;
    }
    const text = params.get("q") || "";
    if (query.value !== text) query.value = text;
    const terms = normalize(text).split(" ");
    const filtered = area !== "all" || year.value || type.value || normalize(text);
    buttons.forEach((button) => {
      const active = button.dataset.filter === area;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    let total = 0;
    groups.forEach((group) => {
      let count = 0;
      group.querySelectorAll(".pub-item").forEach((item) => {
        const show =
          (!year.value || year.value === group.dataset.year) &&
          (!type.value || type.value === item.dataset.type) &&
          (area === "all" || item.dataset.area === area) &&
          terms.every((term) => metadata.get(item).includes(term));
        item.hidden = !show;
        if (show) count++;
      });
      group.hidden = !count;
      group.dataset.count = count;
      group.open = !!(count && filtered);
      const label = group.querySelector(".year-count");
      label.textContent = count + " " + (count === 1 ? label.dataset.one : label.dataset.many);
      total += count;
    });
    form.querySelector("[role=status]").textContent = total
      ? total + (id ? " publikasi" : total === 1 ? " publication" : " publications")
      : id
        ? "Tidak ada publikasi yang cocok."
        : "No matching publications.";
    document.querySelectorAll(".lang-switch a").forEach((link) => {
      const u = new URL(link.href);
      u.search = location.search;
      u.hash = location.hash;
      link.href = u.href;
    });
    document.dispatchEvent(new Event("publications-filtered"));
  }
  function update(changes, replace = false) {
    const u = new URL(location.href);
    u.hash = "";
    for (const [k, v] of Object.entries(changes)) {
      if (v) u.searchParams.set(k, v);
      else u.searchParams.delete(k);
    }
    if (u.href !== location.href) history[replace ? "replaceState" : "pushState"](null, "", u);
    render();
  }
  buttons.forEach(
    (button) =>
      (button.onclick = () =>
        update({ area: button.dataset.filter === "all" ? "" : button.dataset.filter })),
  );
  query.oninput = () => update({ q: query.value }, true);
  year.onchange = () => update({ year: year.value });
  type.onchange = () => update({ type: type.value });
  form.querySelector("button").onclick = () => update(Object.fromEntries(keys.map((k) => [k, ""])));
  window.addEventListener("popstate", render);
  form.hidden = false;
  render();
  document.querySelectorAll(".copy-bib").forEach((button) => {
    const code = button.parentNode.querySelector("code");
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    button.parentNode.after(status);
    const original = button.textContent;
    let timer;
    button.addEventListener("click", async () => {
      clearTimeout(timer);
      status.textContent = "";
      button.textContent = original;
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = button.dataset.done;
        timer = setTimeout(() => {
          button.textContent = original;
        }, 1500);
      } catch {
        status.textContent =
          document.documentElement.lang === "id"
            ? "Gagal menyalin otomatis. Salin teks BibTeX secara manual."
            : "Automatic copy failed. Copy the BibTeX text manually.";
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    });
  });
})();
