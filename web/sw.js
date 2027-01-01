const CACHE_NAME = "d450bt-pwa-v31";
const SHARE_CACHE = "d450bt-share-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./profiles.js",
  "./qrcode.js",
  "./artwork.js",
  "./icons-extra.js",
  "./templates.js",
  "./editor.js",
  "./portrait.js",
  "./tspl.js",
  "./transport.js",
  "./app.js",
  "./manifest.json",
  "./icon.svg",
  "./thumbs/style_thumb_comic.png",
  "./thumbs/style_thumb_engraving.png",
  "./thumbs/style_thumb_stencil.png",
  "./thumbs/style_thumb_stippling.png",
  "./thumbs/style_thumb_manga.png",
  "./thumbs/style_thumb_charcoal.png",
  "./thumbs/style_thumb_popart.png",
  "./thumbs/style_thumb_linocut.png",
  "./thumbs/style_thumb_caricature.png",
  "./thumbs/style_thumb_noir.png",
  "./thumbs/style_thumb_oneline.png",
  "./thumbs/style_thumb_nouveau.png",
  "./thumbs/style_thumb_chibi.png",
  "./thumbs/style_thumb_sumie.png",
  "./thumbs/style_thumb_stamp.png",
  "./thumbs/default_portrait_template.jpg",
  "./stickers/xmas_bauble.png",
  "./stickers/xmas_tree.png",
  "./stickers/xmas_mistletoe.png",
  "./stickers/xmas_reindeer.png",
  "./stickers/xmas_star.png",
  "./stickers/xmas_santa.png",
  "./stickers/xmas_cottage.png",
  "./stickers/xmas_gingerbread.png",
  "./stickers/xmas_mod_tree.png",
  "./stickers/xmas_mod_bowwreath.png",
  "./stickers/xmas_mod_stocking.png",
  "./stickers/xmas_mod_starball.png",
  "./stickers/xmas_mod_giftbox.png",
  "./stickers/xmas_mod_wreath.png",
  "./stickers/bday_cupcake.png",
  "./stickers/bday_balloons.png",
  "./stickers/bday_twotier.png",
  "./stickers/bday_cake_balloon.png",
  "./stickers/bday_cake_hat.png",
  "./stickers/bday_cupcake_candle.png",
  "./stickers/ill_rosemary.png",
  "./stickers/ill_chili.png",
  "./stickers/ill_coffee.png",
  "./stickers/ill_spicejar.png",
  "./stickers/ill_honey.png",
  "./stickers/ill_cat.png",
  "./stickers/ill_dog.png",
  "./stickers/ill_owl.png",
  "./stickers/ill_bear.png",
  "./stickers/ill_butterfly.png",
  "./stickers/ill_rose.png",
  "./stickers/ill_lavender.png",
  "./stickers/ill_cactus.png",
  "./stickers/ill_camera.png",
  "./stickers/ill_guitar.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== SHARE_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Android Dela-menyn (Web Share Target): spara delad bild och öppna Bild-läget
  if (event.request.method === "POST" && url.pathname.endsWith("/share-target")) {
    event.respondWith((async () => {
      try {
        const formData = await event.request.formData();
        const file = formData.get("image");
        if (file) {
          const cache = await caches.open(SHARE_CACHE);
          const res = new Response(file, {
            headers: {
              "Content-Type": file.type || "image/png",
              "X-Shared-Name": encodeURIComponent(file.name || "Delad bild")
            }
          });
          await cache.put("./shared-image", res);
        }
      } catch {
        // Ignorera och fortsätt till appen
      }
      return Response.redirect("./?shared=1", 303);
    })());
    return;
  }

  // Hoppa över lokalt PC-API
  if (url.pathname.startsWith("/api/")) {
    return;
  }

  // Cache-first för Google Fonts (CSS + woff2) så typsnitten funkar offline
  if (event.request.method === "GET" && (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com")) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-first med offline-fallback för statiska filer
  if (event.request.method === "GET") {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok && url.origin === self.location.origin) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
    );
  }
});
