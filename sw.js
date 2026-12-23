const CACHE_NAME = "warsha-arish-v4";
const SHELL_FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./favicon.png",
  "./logo.png",
  "./assets/hero.webp",
  "./assets/electric.webp",
  "./assets/plumb.webp",
  "./assets/carp.webp"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET") return;
  // لا نخزن طلبات قاعدة البيانات Supabase لتبقى البيانات والمحادثات محدثة دائمًا
  if (url.hostname.includes("supabase.co")) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put("./index.html", copy));
          return res;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // ملفات التصميم والكود: الشبكة أولًا حتى لا يظهر تصميم قديم مع صفحة جديدة
  if (/\.(css|js)$/.test(url.pathname)) {
    event.respondWith(
      fetch(event.request)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});

/* ================= إشعارات Push ================= */
self.addEventListener("push", event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) {}
  const title = d.title || "ورشة العريش";
  event.waitUntil((async () => {
    // لو الموقع مفتوح وظاهر قدام المستخدم، مفيش داعي لإشعار (الموقع نفسه بيعرض تنبيه)
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (wins.some(w => w.visibilityState === "visible")) return;
    await self.registration.showNotification(title, {
      body: d.body || "",
      icon: "./logo.png",
      badge: "./favicon.png",
      tag: d.tag || "warsha",
      dir: "rtl",
      lang: "ar",
      data: { r: d.r || null, c: d.c || null }
    });
  })());
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const { r, c } = event.notification.data || {};
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (wins.length) {
      const w = wins[0];
      try { await w.focus(); } catch (e) {}
      w.postMessage({ type: "open-notif", r, c });
      return;
    }
    const q = r && c ? "?nr=" + encodeURIComponent(r) + "&nc=" + encodeURIComponent(c) : "";
    await self.clients.openWindow("./" + q);
  })());
});
