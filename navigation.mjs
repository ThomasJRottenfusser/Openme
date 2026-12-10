import { startHeroNetwork } from './hero-network.mjs?v=preview-3';
import { initAsk } from './ask/ask.mjs?v=preview-6';
import { startWorkPixels } from './work/pixel-motion.mjs?v=preview-17';

const root = new URL('./', import.meta.url);
const routes = new Set(['', 'work/', 'contact/', 'ask/'].map(path => new URL(path, root).pathname));

function route(url) {
  if (url.origin !== root.origin) return null;
  // Accept the old preview link as an alias, but don't intercept unrelated query strings.
  if ([...url.searchParams.keys()].some(key => key !== 'palette')) return null;
  const path = url.pathname.replace(/index\.html$/, '');
  return routes.has(path) ? path : null;
}

function freezeLinks(scope, base) {
  for (const element of scope.querySelectorAll('a[href], img[src], source[src], video[poster]')) {
    for (const attribute of ['href', 'src', 'poster']) {
      const value = element.getAttribute(attribute);
      if (value && !value.startsWith('#')) element.setAttribute(attribute, new URL(value, base).href);
    }
  }
}

const initial = new URL(location.href);
const initialRoute = route(initial);
const initialMain = document.querySelector('body > main#main');
if (initialRoute && initialMain) activate(initialRoute, initialMain, initial);

function activate(firstRoute, firstMain, firstUrl) {
  const title = document.querySelector('title');
  const description = document.querySelector('meta[name="description"]');
  const canonical = document.querySelector('link[rel="canonical"]');
  const nav = document.querySelector('nav[aria-label="Primary navigation"]');
  const header = document.querySelector('.site-header');
  if (header) {
    const updateClearance = () => {
      const height = Math.ceil(header.getBoundingClientRect().height) + 12;
      document.documentElement.style.setProperty('--site-header-clearance', height + 'px');
    };
    updateClearance();
    if ('ResizeObserver' in window) new ResizeObserver(updateClearance).observe(header);
    else window.addEventListener('resize', updateClearance, { passive: true });
  }
  const views = new Map();
  const requests = new Map();
  const scroll = new Map();
  const stateKey = 'portfolioEntry';
  let activeMain = firstMain;
  let activeRoute = firstRoute;
  let lastRequest = 0;
  let entryCount = 0;
  const newEntry = () => `${Date.now()}:${++entryCount}`;
  let entry = history.state?.[stateKey] ?? newEntry();

  freezeLinks(document, firstUrl);
  views.set(firstRoute, {
    main: firstMain,
    title: title.textContent,
    description: description?.content,
    canonical: canonical?.getAttribute('href'),
  });
  history.replaceState({ ...history.state, [stateKey]: entry }, '');
  history.scrollRestoration = 'manual';
  initAsk(firstMain);
  let stopHeroNetwork = startHeroNetwork(firstMain);
  let stopWorkPixels = startWorkPixels(firstMain);

  function preload(path) {
    if (views.has(path)) return Promise.resolve(views.get(path));
    if (requests.has(path)) return requests.get(path);
    const url = new URL(path, root);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const request = fetch(url, { signal: controller.signal, credentials: 'same-origin', cache: 'no-cache' })
      .then(async response => {
        if (!response.ok || route(new URL(response.url)) !== path || !response.headers.get('content-type')?.includes('text/html')) {
          throw new Error('Portfolio page could not be preloaded');
        }
        const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
        const page = doc.querySelector('body > main#main');
        if (!page || !doc.title) throw new Error('Unexpected portfolio page');
        const main = document.importNode(page, true);
        // Page behavior is bound explicitly. Never insert script tags from a fetched page.
        main.querySelectorAll('script').forEach(script => script.remove());
        freezeLinks(main, url);
        const view = {
          main,
          title: doc.title,
          description: doc.querySelector('meta[name="description"]')?.content,
          canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
        };
        views.set(path, view);
        return view;
      })
      .catch(() => null)
      .finally(() => { clearTimeout(timeout); requests.delete(path); });
    requests.set(path, request);
    return request;
  }

  function goToPosition(url, saved) {
    if (saved) {
      window.scrollTo({ left: saved.x, top: saved.y, behavior: 'instant' });
      return;
    }
    let id;
    try { id = decodeURIComponent(url.hash.slice(1)); } catch { id = ''; }
    const target = id && document.getElementById(id);
    if (target) {
      if (!target.matches('a, button, input, [tabindex]')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'instant' });
      return;
    }
    window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
    activeMain.tabIndex = -1;
    activeMain.focus({ preventScroll: true });
  }

  async function navigate(url, path, fromHistory = false, historyEntry = null) {
    const sequence = ++lastRequest;
    const view = views.get(path) ?? await preload(path);
    if (sequence !== lastRequest) return;
    if (!view) {
      if (fromHistory) location.reload();
      else location.assign(url.href);
      return;
    }

    scroll.set(entry, { x: window.scrollX, y: window.scrollY });
    let next = historyEntry ?? newEntry();
    if (fromHistory) {
      if (!historyEntry) history.replaceState({ ...history.state, [stateKey]: next }, '');
    } else {
      history.pushState({ [stateKey]: next }, '', url.href);
    }

    if (path !== activeRoute) {
      activeMain.replaceWith(view.main);
      activeMain = view.main;
      activeRoute = path;
      document.title = view.title;
      if (description && view.description !== undefined) description.content = view.description;
      // Static pages declare their own canonical; keep it consistent after a soft navigation.
      if (canonical && view.canonical) canonical.setAttribute('href', view.canonical);
      for (const link of nav?.querySelectorAll('a[href]') ?? []) {
        if (route(new URL(link.href)) === path) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
      initAsk(activeMain);
      stopHeroNetwork();
      stopHeroNetwork = startHeroNetwork(activeMain);
      stopWorkPixels();
      stopWorkPixels = startWorkPixels(activeMain);
    }
    entry = next;
    goToPosition(url, fromHistory ? scroll.get(next) : null);
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    const path = route(url);
    if (!path) return;
    event.preventDefault();
    if (url.href === location.href && !url.hash && path === activeRoute) return;
    void navigate(url, path);
  });

  window.addEventListener('popstate', event => {
    const url = new URL(location.href);
    const path = route(url);
    if (path) void navigate(url, path, true, event.state?.[stateKey]);
    else location.reload();
  });

  const warm = () => {
    void Promise.all([...routes].map(preload)).then(pages => {
      if (pages.every(Boolean)) document.documentElement.dataset.portfolioPreloaded = 'true';
    });
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(warm, { timeout: 500 });
  else setTimeout(warm, 0);
}
