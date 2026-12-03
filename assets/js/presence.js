(() => {
  const count = document.querySelector('[data-total-visitors]');
  if (!count) return;
  let pending = false;

  async function refresh() {
    if (document.hidden || pending) return;
    pending = true;
    try {
      const response = await fetch('/api/cms/presence', {
        method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(12000)
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      const total = Number.isSafeInteger(data.total) ? data.total : data.online;
      count.textContent = Number.isSafeInteger(total) ? total.toLocaleString('en-US') : '—';
    } catch {
      count.textContent = '—';
    } finally {
      pending = false;
    }
  }

  refresh();
  document.addEventListener('visibilitychange', refresh);
  setInterval(refresh, 30000);
})();
