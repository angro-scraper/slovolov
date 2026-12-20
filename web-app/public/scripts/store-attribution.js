(() => {
  const allowedKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  const safeValue = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;
  const incoming = new URLSearchParams(window.location.search);

  document.querySelectorAll('a[data-store-attribution="play"]').forEach((link) => {
    const destination = new URL(link.href);
    for (const key of allowedKeys) {
      const value = incoming.get(key);
      if (value && safeValue.test(value)) destination.searchParams.set(key, value);
    }
    link.href = destination.toString();
  });
})();
