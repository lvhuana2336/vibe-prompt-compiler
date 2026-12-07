const CACHE_NAME = "yangou-v0.3.2-preview-1";
const APP_SHELL = [
  "",
  "index.html",
  "manifest.webmanifest",
  "favicon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "theme-wallpapers/blueprint.webp",
  "theme-wallpapers/terminal.webp",
  "theme-wallpapers/industrial.webp",
  "theme-wallpapers/titanium.webp",
  "provider-icons/openai.svg",
  "provider-icons/newapi.svg",
  "provider-icons/anthropic.svg",
  "provider-icons/gemini.svg",
  "provider-icons/deepseek.svg",
  "provider-icons/kimi.svg",
  "provider-icons/qwen.svg",
  "provider-icons/zhipu.svg",
  "provider-icons/siliconcloud.svg",
  "provider-icons/ollama.svg",
  "provider-icons/lmstudio.svg",
];

self.addEventListener("install", (event) => {
  const scope = self.registration.scope;
  const shellUrls = APP_SHELL.map((asset) => new URL(asset, scope).href);
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(shellUrls)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    const indexUrl = new URL("index.html", self.registration.scope).href;
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(indexUrl, copy));
          return response;
        })
        .catch(() => caches.match(indexUrl)),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
