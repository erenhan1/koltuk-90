// Lets the game open without a connection. The build writes the list of pictures and their fingerprints into PICS.
const PICS = {/*PICS*/};
const PAGE = "koltuk-sayfa", ART = "koltuk-resim", WAIT = 4000;
const SHELL = ["./", "uygulama.webmanifest", "simge-192.png", "simge-512.png", "simge-maske.png", "simge-apple.png"];
const base = self.registration.scope, home = new URL("./", base).href;
/** A redrawn picture has another fingerprint, so it is fetched again and the old one is dropped */
const key = name => new URL(`olay/${name}?${PICS[name]}`, base).href;

self.addEventListener("install", ev => ev.waitUntil((async () => {
  await (await caches.open(PAGE)).addAll(SHELL.map(u => new Request(new URL(u, base), { cache: "reload" })));
  await self.skipWaiting();
})()));

self.addEventListener("activate", ev => ev.waitUntil((async () => {
  const art = await caches.open(ART), live = new Set(Object.keys(PICS).map(key));
  await Promise.all((await art.keys()).filter(r => !live.has(r.url)).map(r => art.delete(r)));
  await self.clients.claim();
})()));

/** The newest page when there is a connection, the stored one when there is none or it is too slow */
async function page(ev) {
  const store = await caches.open(PAGE);
  const fresh = fetch(home, { cache: "no-cache" }).then(async r => { if (r.ok) await store.put(home, r.clone()); return r; });
  ev.waitUntil(fresh.catch(() => {}));
  const late = new Promise(done => setTimeout(done, WAIT));
  const r = await Promise.race([fresh.catch(() => null), late]);
  return r?.ok ? r : await store.match(home) ?? fresh;
}

async function picture(name) {
  const store = await caches.open(ART), k = key(name), had = await store.match(k); if (had) return had;
  const r = await fetch(k); if (r.ok) await store.put(k, r.clone()).catch(() => {}); return r;
}

self.addEventListener("fetch", ev => {
  const u = new URL(ev.request.url); if (ev.request.method !== "GET" || !u.href.startsWith(base)) return;
  const path = u.pathname.slice(new URL(base).pathname.length), name = path.startsWith("olay/") ? path.slice(5) : "";
  if (ev.request.mode === "navigate") { if (path === "" || path === "index.html") ev.respondWith(page(ev)); }
  else if (name in PICS) ev.respondWith(picture(name));
  else if (SHELL.includes(path)) ev.respondWith(caches.match(new URL(path, base).href).then(r => r ?? fetch(ev.request)));
});

// The installed game asks for all pictures at once; a visitor in the browser only stores the ones they meet
let filling = null;
async function fill(tell) {
  const store = await caches.open(ART), had = new Set((await store.keys()).map(r => r.url)), all = Object.keys(PICS), todo = all.filter(n => !had.has(key(n)));
  let done = all.length - todo.length, failed = 0; tell({ done, all: all.length });
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let n; !failed && (n = todo.shift());) { try { if ((await picture(n)).ok) tell({ done: ++done, all: all.length }); else failed++; } catch { failed++; } }
  }));
  tell({ done, all: all.length, over: true });
}
self.addEventListener("message", ev => {
  if (ev.data !== "hepsi") return;
  const tell = async m => { for (const c of await self.clients.matchAll()) c.postMessage({ resim: m }); };
  ev.waitUntil(filling ??= fill(tell).finally(() => { filling = null; }));
});
