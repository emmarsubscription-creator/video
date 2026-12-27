// So the installed program opens without internet too. With internet the newest page and version always come first; the encrypted parts are kept by the page itself.
const KEEP = 'emmar-video-page', PAGES = ['./', 'version.json', 'app.webmanifest', 'icon-192.png', 'icon-512.png'];
addEventListener('install', event => event.waitUntil(caches.open(KEEP).then(store => store.addAll(PAGES)).then(() => skipWaiting())));
addEventListener('activate', event => event.waitUntil(clients.claim()));
addEventListener('fetch', event => {
  const { request } = event, address = new URL(request.url), name = address.pathname.slice(new URL(registration.scope).pathname.length) || './';
  if (request.method !== 'GET' || address.origin !== location.origin || !PAGES.includes(name)) return;
  event.respondWith((async () => {
    const store = await caches.open(KEEP), slow = new AbortController(), clock = setTimeout(() => slow.abort(), 6000);
    try {
      const answer = await fetch(address.href, { cache: 'no-store', signal: slow.signal });
      if (!answer.ok) throw new Error(answer.status);
      await store.put(name, answer.clone());
      return answer;
    } catch { return await store.match(name) || Response.error(); } finally { clearTimeout(clock); }
  })());
});
