/*
 * オフラインで使えるようにするための Service Worker
 * 同じフォルダのファイルだけをキャッシュします（外部には接続しません）。
 *
 * ★ words.js や config.js などを書きかえたら、下の VERSION の数字を1つ上げてください。
 *    （上げないと、前のファイルが表示されつづけることがあります）
 */
const VERSION = 1;
const CACHE = `eitango-quiz-v${VERSION}`;
const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./config.js",
  "./words.js",
  "./js/storage.js",
  "./js/speech.js",
  "./js/pets-svg.js",
  "./js/quiz.js",
  "./js/pet.js",
  "./js/app.js",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(e.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      });
    })
  );
});
