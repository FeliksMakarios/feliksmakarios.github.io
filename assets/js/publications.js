(() => {
  const buttons = [...document.querySelectorAll('.pub-filter button')];
  const groups = document.querySelectorAll('.year-group');

  function setArea(url, area) {
    if (area === 'all') url.searchParams.delete('area');
    else url.searchParams.set('area', area);
    return url;
  }

  function render() {
    const request = new URL(location.href).searchParams.get('area');
    const area = buttons.some(b => b.dataset.filter === request) ? request : 'all';
    buttons.forEach(button => {
      const active = button.dataset.filter === area;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    groups.forEach((group, index) => {
      let count = 0;
      group.querySelectorAll('.pub-item').forEach(item => {
        const show = area === 'all' || item.dataset.area === area;
        item.style.display = show ? '' : 'none';
        if (show) count++;
      });
      group.style.display = count ? '' : 'none';
      group.open = count > 0 && (area !== 'all' || index === 0);
      const label = group.querySelector('.year-count');
      label.textContent = count + ' ' + (count === 1 ? label.dataset.one : label.dataset.many);
    });
    document.querySelectorAll('.lang-switch a').forEach(link => {
      link.href = setArea(new URL(link.href), area).href;
    });
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    const url = setArea(new URL(location.href), button.dataset.filter);
    if (url.href !== location.href) history.pushState(null, '', url);
    render();
  }));
  window.addEventListener('popstate', render);
  render();

  document.querySelectorAll('.copy-bib').forEach(button => {
    const code = button.parentNode.querySelector('code');
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    button.parentNode.after(status);
    const original = button.textContent;
    let timer;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      status.textContent = '';
      button.textContent = original;
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = button.dataset.done;
        timer = setTimeout(() => { button.textContent = original; }, 1500);
      } catch {
        status.textContent = document.documentElement.lang === 'id'
          ? 'Gagal menyalin otomatis. Salin teks BibTeX secara manual.'
          : 'Automatic copy failed. Copy the BibTeX text manually.';
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    });
  });
})();
