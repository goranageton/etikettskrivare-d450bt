const CACHE_NAME = "d450bt-pwa-v39";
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
  "./long-templates.js",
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
  "./stickers/ill_guitar.png",
  "./stickers/ill2_basil.png",
  "./stickers/ill2_oregano.png",
  "./stickers/ill2_thyme.png",
  "./stickers/ill2_dill.png",
  "./stickers/ill2_parsley.png",
  "./stickers/ill2_cinnamon.png",
  "./stickers/ill2_staranise.png",
  "./stickers/ill2_cardamom.png",
  "./stickers/ill2_peppercorn.png",
  "./stickers/ill2_garlic.png",
  "./stickers/ill2_ginger.png",
  "./stickers/ill2_saffron.png",
  "./stickers/ill2_bayleaf.png",
  "./stickers/ill2_paprika.png",
  "./stickers/ill2_mill.png",
  "./stickers/ill2_masonjar.png",
  "./stickers/ill2_sourdough.png",
  "./stickers/ill2_pasta.png",
  "./stickers/ill2_oliveoil.png",
  "./stickers/ill2_baking.png",
  "./stickers/ill2_teapot.png",
  "./stickers/ill2_flourbag.png",
  "./stickers/ill2_jamjar.png",
  "./stickers/ill2_apple.png",
  "./stickers/ill2_strawberry.png",
  "./stickers/ill2_lemon.png",
  "./stickers/ill2_chanterelle.png",
  "./stickers/ill2_cheese.png",
  "./stickers/ill2_stewpot.png",
  "./stickers/ill2_salmon.png",
  "./stickers/ill2_chicken.png",
  "./stickers/ill2_soupbowl.png",
  "./stickers/ill2_berries.png",
  "./stickers/ill2_veggies.png",
  "./stickers/ill2_pizza.png",
  "./stickers/ill2_cinnamonbun.png",
  "./stickers/ill2_icecream.png",
  "./stickers/ill2_snowflake.png",
  "./stickers/ill2_giftbox.png",
  "./stickers/ill2_champagne.png",
  "./stickers/ill2_heartwreath.png",
  "./stickers/ill2_crown.png",
  "./stickers/ill2_balloons.png",
  "./stickers/ill2_loveletter.png",
  "./stickers/ill2_fireworks.png",
  "./stickers/ill2_partycake.png",
  "./stickers/ill2_rings.png",
  "./stickers/ill2_bouquet.png",
  "./stickers/ill2_ribbon.png",
  "./stickers/ill2_stars.png"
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
