// Without internet: phone numbers, addresses and the last page still open.
const CACHE = "queue-live-3";
const PAGES = [
  "",
  "/112",
  "/1220",
  "/doctor",
  "/emo",
  "/emo/adult",
  "/emo/child",
  "/emo/teen-injury",
  "/emo/teen-illness",
  "/hospital/perh",
  "/hospital/ida-tallinna",
  "/hospital/laane-tallinna",
  "/hospital/lastehaigla",
  "/map",
  "/about",
];
const SLOW_MS = 4000;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
);

/** Keep a page together with the styles, fonts, scripts and pictures it names. */
async function keep(path, response) {
  const cache = await caches.open(CACHE);
  const html = await response.clone().text();
  await cache.put(path, response);
  const files = new Set(html.match(/\/(?:_next\/static|art)\/[^"'\\\s),]+/g));
  await Promise.allSettled(
    [...files].map(async (file) => {
      if (!(await cache.match(file))) await cache.add(file);
    })
  );
}

self.addEventListener("message", (event) => {
  const lang = event.data?.lang;
  if (!["et", "ru", "en"].includes(lang)) return;
  event.waitUntil(
    (async () => {
      for (const page of PAGES) {
        const path = `/${lang}${page}`;
        try {
          const response = await fetch(path);
          if (response.ok) await keep(path, response);
        } catch {
          return; // The connection is gone. The next visit continues.
        }
      }
    })()
  );
});

async function openPage(event, path) {
  const cached = await caches.match(path);
  const network = fetch(event.request).then((response) => {
    if (response.ok && !response.redirected) event.waitUntil(keep(path, response.clone()));
    return response;
  });
  // The bare address has no page of its own: any saved start page will do.
  const fallback = async () =>
    cached ??
    (await caches.match("/ru")) ??
    (await caches.match("/et")) ??
    (await caches.match("/en")) ??
    Response.error();
  if (!cached) return network.catch(fallback);
  const slow = new Promise((resolve) => setTimeout(() => resolve(cached), SLOW_MS));
  return Promise.race([network, slow]).catch(() => cached);
}

async function openFile(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  // The staff address holds a secret and must not stay in a shared browser.
  if (url.pathname.startsWith("/staff/")) return;
  if (request.mode === "navigate") event.respondWith(openPage(event, url.pathname));
  else if (/^\/(_next\/static|art)\//.test(url.pathname)) event.respondWith(openFile(request));
});
