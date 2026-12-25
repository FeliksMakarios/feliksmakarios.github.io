(() => {
  const form = document.querySelector("#preferences");
  const list = document.querySelector("#choices");
  const heading = document.querySelector("#results h2");
  const title = heading.textContent;
  const id = document.documentElement.lang === "id";
  const labels = new Map(
    [...form.querySelectorAll('[name="skill"]')].map((input) => [
      input.value,
      input.parentElement.textContent.trim(),
    ]),
  );
  const topics = [...list.children].map((el) => ({
    el,
    text: el.textContent.toLowerCase().replace(/\s+/g, " "),
    skills: el.dataset.skills.split(" ").filter(Boolean),
  }));

  function update() {
    const fields = new FormData(form);
    const areas = fields.getAll("area");
    const skills = fields.getAll("skill");
    const level = fields.get("level");
    const words = fields
      .get("keywords")
      .toLowerCase()
      .split(/[\s,]+/)
      .filter(Boolean);
    const visible = [];
    for (const { el, text, skills: tags } of topics) {
      el.hidden =
        (areas.length && !areas.includes(el.dataset.area)) ||
        (level && el.dataset.level !== level) ||
        !words.every((word) => text.includes(word));
      if (el.hidden) continue;
      const hits = tags.filter((tag) => skills.includes(tag));
      const reason = el.querySelector(".finder-match");
      reason.textContent = "";
      reason.classList.toggle("unmatched", !hits.length);
      if (skills.length && tags.length) {
        const names = hits.map((tag) => labels.get(tag)).join(", ");
        reason.textContent = hits.length
          ? (id ? "Cocok " : "Matched ") + hits.length + "/" + tags.length + " · " + names
          : id
            ? "Belum ada label yang cocok"
            : "No matching tags";
      }
      visible.push({ el, score: hits.length / (tags.length || 1), count: hits.length });
    }
    visible.sort((a, b) => b.score - a.score || b.count - a.count);
    for (const item of visible) list.append(item.el);
    heading.textContent = title + " · " + visible.length;
    document.querySelector("#no-topics").hidden = visible.length > 0;
  }

  form.hidden = false;
  document.querySelector(".finder-guide").hidden = false;
  form.addEventListener("input", update);
  form.addEventListener("reset", () => setTimeout(update, 0));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("#results").focus();
  });
  update();
})();
