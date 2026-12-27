// The main URL follows the browser. A direct /en/ link stays in English.
(() => {
  const current = document.documentElement.lang;
  const url = new URL(location.href);
  const choice = url.searchParams.get('lang');
  const key = 'narudrop-language';
  const supported = lang => lang === 'ko' || lang === 'en';
  let saved;

  if (supported(choice) || choice === 'auto') {
    try {
      if (choice === 'auto') localStorage.removeItem(key);
      else localStorage.setItem(key, choice);
      url.searchParams.delete('lang');
      history.replaceState(history.state, '', url);
    } catch {
      // Keep the explicit choice in the URL when storage is unavailable.
    }
  } else {
    try { saved = localStorage.getItem(key); } catch {}
  }

  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  const preferred = languages.map(tag => tag?.toLowerCase().split('-')[0]).find(supported);
  const automatic = supported(saved) ? saved : preferred || 'en';
  const target = supported(choice) ? choice
    : current === 'en' && choice !== 'auto' ? 'en' : automatic;

  if (target !== current) {
    const next = new URL(target === 'en' ? 'en/' : '../', location.href);
    next.search = location.search;
    next.hash = location.hash;
    location.replace(next);
    return;
  }

  // Use real links so opening in a new tab also carries the choice and section.
  function updateLinks() {
    for (const link of document.querySelectorAll('a[hreflang]')) {
      const next = new URL(link.href);
      next.search = location.search;
      next.searchParams.set('lang', link.hreflang);
      next.hash = location.hash;
      link.href = next.href;
    }
  }
  document.addEventListener('DOMContentLoaded', updateLinks);
  window.addEventListener('hashchange', updateLinks);
})();
