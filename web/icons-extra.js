(() => {
  "use strict";

  const A = window.LabelArtwork;
  if (!A) return;

  // 9 tydliga kategorier för det visuella ikon-galleriet (inkl. 20 högupplösta illustrationer)
  const ICON_CATEGORIES = [
    "Illustrationer",
    "Jul & Högtider",
    "Present & Fest",
    "Djur & Natur",
    "Kök & Mat",
    "Hem & Verktyg",
    "Frakt & Varning",
    "Teknik & Gaming",
    "Pilar & Symboler"
  ];

  const STICKER_ICONS = [
    { id: "stk_xmas_bauble",      label: "Vintage Julkula",       src: "./stickers/xmas_bauble.png",      extraGroup: "Jul & Högtider",  tags: "jul kula gravyr vintage rosett" },
    { id: "stk_xmas_tree",        label: "Vintage Julgran",       src: "./stickers/xmas_tree.png",        extraGroup: "Jul & Högtider",  tags: "jul gran gravyr vintage" },
    { id: "stk_xmas_mistletoe",   label: "Vintage Mistel",        src: "./stickers/xmas_mistletoe.png",   extraGroup: "Jul & Högtider",  tags: "jul mistel gravyr vintage rosett" },
    { id: "stk_xmas_reindeer",    label: "Vintage Ren",           src: "./stickers/xmas_reindeer.png",    extraGroup: "Jul & Högtider",  tags: "jul ren rudolf gravyr vintage" },
    { id: "stk_xmas_star",        label: "Vintage Julstjärna",    src: "./stickers/xmas_star.png",        extraGroup: "Jul & Högtider",  tags: "jul stjärna gravyr vintage" },
    { id: "stk_xmas_santa",       label: "Vintage Tomte",         src: "./stickers/xmas_santa.png",       extraGroup: "Jul & Högtider",  tags: "jul tomte gravyr vintage" },
    { id: "stk_xmas_cottage",     label: "Vintage Vinterstuga",   src: "./stickers/xmas_cottage.png",     extraGroup: "Jul & Högtider",  tags: "jul stuga snö hus gravyr vintage" },
    { id: "stk_xmas_gingerbread", label: "Vintage Pepparkaka",    src: "./stickers/xmas_gingerbread.png", extraGroup: "Jul & Högtider",  tags: "jul pepparkaka gravyr vintage" },
    { id: "stk_mod_tree",         label: "Skandi Keramikgran",    src: "./stickers/xmas_mod_tree.png",    extraGroup: "Jul & Högtider",  tags: "jul gran skandi modern" },
    { id: "stk_mod_bowwreath",    label: "Skandi Rosettkrans",    src: "./stickers/xmas_mod_bowwreath.png", extraGroup: "Jul & Högtider", tags: "jul krans rosett skandi" },
    { id: "stk_mod_stocking",     label: "Skandi Julstrumpa",     src: "./stickers/xmas_mod_stocking.png", extraGroup: "Jul & Högtider", tags: "jul strumpa stickad skandi" },
    { id: "stk_mod_starball",     label: "Skandi Stjärnkula",     src: "./stickers/xmas_mod_starball.png", extraGroup: "Jul & Högtider", tags: "jul kula stjärna skandi" },
    { id: "stk_mod_giftbox",      label: "Skandi Rutigt Paket",   src: "./stickers/xmas_mod_giftbox.png", extraGroup: "Jul & Högtider",  tags: "jul paket present skandi" },
    { id: "stk_mod_wreath",       label: "Skandi Granriskrans",   src: "./stickers/xmas_mod_wreath.png",  extraGroup: "Jul & Högtider",  tags: "jul krans gran skandi" },
    { id: "stk_bday_cupcake",     label: "Kalas Cupcake",         src: "./stickers/bday_cupcake.png",     extraGroup: "Present & Fest",  tags: "kalas födelsedag cupcake tårta" },
    { id: "stk_bday_balloons",    label: "Kalas Ballong & Hatt",  src: "./stickers/bday_balloons.png",    extraGroup: "Present & Fest",  tags: "kalas födelsedag ballong partyhatt" },
    { id: "stk_bday_twotier",     label: "Kalas Tvåvåningstårta", src: "./stickers/bday_twotier.png",     extraGroup: "Present & Fest",  tags: "kalas födelsedag tårta ljus" },
    { id: "stk_bday_cakeballoon", label: "Kalas Tårta & Ballong", src: "./stickers/bday_cake_balloon.png",extraGroup: "Present & Fest",  tags: "kalas födelsedag tårta ballong" },
    { id: "stk_bday_cakehat",     label: "Kalas Tårta & Hatt",    src: "./stickers/bday_cake_hat.png",    extraGroup: "Present & Fest",  tags: "kalas födelsedag tårta partyhatt" },
    { id: "stk_bday_candle",      label: "Kalas Cupcake Ljus",    src: "./stickers/bday_cupcake_candle.png", extraGroup: "Present & Fest", tags: "kalas födelsedag cupcake ljus" },
    // 15 nya gravyr-illustrationer (Kök & Kryddor, Djur & Natur, Hobby)
    { id: "stk_ill_rosemary",     label: "Rosmarin & Örter",      src: "./stickers/ill_rosemary.png",     extraGroup: "Kök & Mat",       tags: "rosmarin timjan krydda ört kök gravyr" },
    { id: "stk_ill_chili",        label: "Chilipeppar",           src: "./stickers/ill_chili.png",        extraGroup: "Kök & Mat",       tags: "chili peppar stark krydda kök gravyr" },
    { id: "stk_ill_coffee",       label: "Kaffekopp & Bönor",     src: "./stickers/ill_coffee.png",       extraGroup: "Kök & Mat",       tags: "kaffe kopp bönor fika dryck gravyr" },
    { id: "stk_ill_spicejar",     label: "Kryddburk",             src: "./stickers/ill_spicejar.png",     extraGroup: "Kök & Mat",       tags: "kryddburk burk glas skafferi krydda gravyr" },
    { id: "stk_ill_honey",        label: "Honungsburk & Bi",      src: "./stickers/ill_honey.png",        extraGroup: "Kök & Mat",       tags: "honung burk bi söt kök gravyr" },
    { id: "stk_ill_cat",          label: "Katt (Gravyr)",         src: "./stickers/ill_cat.png",          extraGroup: "Djur & Natur",    tags: "katt husdjur djur gravyr" },
    { id: "stk_ill_dog",          label: "Hund (Gravyr)",         src: "./stickers/ill_dog.png",          extraGroup: "Djur & Natur",    tags: "hund vovve husdjur djur gravyr" },
    { id: "stk_ill_owl",          label: "Uggla (Gravyr)",        src: "./stickers/ill_owl.png",          extraGroup: "Djur & Natur",    tags: "uggla fågel skog natur gravyr" },
    { id: "stk_ill_bear",         label: "Björn (Gravyr)",        src: "./stickers/ill_bear.png",         extraGroup: "Djur & Natur",    tags: "björn skog djur natur gravyr" },
    { id: "stk_ill_butterfly",    label: "Fjäril (Gravyr)",       src: "./stickers/ill_butterfly.png",    extraGroup: "Djur & Natur",    tags: "fjäril insekt natur vår sommar gravyr" },
    { id: "stk_ill_rose",         label: "Ros (Gravyr)",          src: "./stickers/ill_rose.png",         extraGroup: "Djur & Natur",    tags: "ros blomma kärlek natur gravyr" },
    { id: "stk_ill_lavender",     label: "Lavendel",              src: "./stickers/ill_lavender.png",     extraGroup: "Djur & Natur",    tags: "lavendel blomma doft ört natur gravyr" },
    { id: "stk_ill_cactus",       label: "Kaktus i kruka",        src: "./stickers/ill_cactus.png",       extraGroup: "Djur & Natur",    tags: "kaktus växt kruka blomma gravyr" },
    { id: "stk_ill_camera",       label: "Retro-kamera",          src: "./stickers/ill_camera.png",       extraGroup: "Hem & Verktyg",   tags: "kamera foto retro hobby gravyr" },
    { id: "stk_ill_guitar",       label: "Akustisk Gitarr",       src: "./stickers/ill_guitar.png",       extraGroup: "Present & Fest",  tags: "gitarr musik instrument fest hobby gravyr" },
    // 50 nya ComfyUI FLUX.2 Klein gravyr-illustrationer (Kryddor, Kök, Frys & Present)
    { id: "stk_ill2_basil",       label: "Basilika",              src: "./stickers/ill2_basil.png",       extraGroup: "Kök & Mat",       tags: "basilika krydda ört kök gravyr" },
    { id: "stk_ill2_oregano",     label: "Oregano",               src: "./stickers/ill2_oregano.png",     extraGroup: "Kök & Mat",       tags: "oregano krydda ört pizza kök gravyr" },
    { id: "stk_ill2_thyme",       label: "Timjan",                src: "./stickers/ill2_thyme.png",       extraGroup: "Kök & Mat",       tags: "timjan krydda ört kök gravyr" },
    { id: "stk_ill2_dill",        label: "Dill",                  src: "./stickers/ill2_dill.png",        extraGroup: "Kök & Mat",       tags: "dill krydda ört fisk kök gravyr" },
    { id: "stk_ill2_parsley",     label: "Persilja",              src: "./stickers/ill2_parsley.png",     extraGroup: "Kök & Mat",       tags: "persilja krydda ört kök gravyr" },
    { id: "stk_ill2_cinnamon",    label: "Kanelstänger",          src: "./stickers/ill2_cinnamon.png",    extraGroup: "Kök & Mat",       tags: "kanel kanelstång krydda bak jul gravyr" },
    { id: "stk_ill2_staranise",   label: "Stjärnanis",            src: "./stickers/ill2_staranise.png",   extraGroup: "Kök & Mat",       tags: "stjärnanis anis krydda jul glögg gravyr" },
    { id: "stk_ill2_cardamom",    label: "Kardemumma",            src: "./stickers/ill2_cardamom.png",    extraGroup: "Kök & Mat",       tags: "kardemumma krydda bak bullar gravyr" },
    { id: "stk_ill2_peppercorn",  label: "Pepparkorn",            src: "./stickers/ill2_peppercorn.png",  extraGroup: "Kök & Mat",       tags: "peppar svartpeppar krydda kök gravyr" },
    { id: "stk_ill2_garlic",      label: "Vitlök",                src: "./stickers/ill2_garlic.png",      extraGroup: "Kök & Mat",       tags: "vitlök krydda matlagning kök gravyr" },
    { id: "stk_ill2_ginger",      label: "Ingefära",              src: "./stickers/ill2_ginger.png",      extraGroup: "Kök & Mat",       tags: "ingefära rot krydda te kök gravyr" },
    { id: "stk_ill2_saffron",     label: "Saffran",               src: "./stickers/ill2_saffron.png",     extraGroup: "Kök & Mat",       tags: "saffran krokus krydda lussebullar jul gravyr" },
    { id: "stk_ill2_bayleaf",     label: "Lagerblad",             src: "./stickers/ill2_bayleaf.png",     extraGroup: "Kök & Mat",       tags: "lagerblad blad krydda gryta kök gravyr" },
    { id: "stk_ill2_paprika",     label: "Paprika",               src: "./stickers/ill2_paprika.png",     extraGroup: "Kök & Mat",       tags: "paprika grönsak krydda kök gravyr" },
    { id: "stk_ill2_mill",        label: "Pepparkvarn",           src: "./stickers/ill2_mill.png",        extraGroup: "Kök & Mat",       tags: "pepparkvarn saltkvarn krydda kök gravyr" },
    { id: "stk_ill2_masonjar",    label: "Konservburk",           src: "./stickers/ill2_masonjar.png",    extraGroup: "Kök & Mat",       tags: "glasburk burk skafferi inläggning kök gravyr" },
    { id: "stk_ill2_sourdough",   label: "Surdegsbröd",           src: "./stickers/ill2_sourdough.png",   extraGroup: "Kök & Mat",       tags: "bröd surdeg limpa baka kök frys gravyr" },
    { id: "stk_ill2_pasta",       label: "Pasta & Spaghetti",     src: "./stickers/ill2_pasta.png",       extraGroup: "Kök & Mat",       tags: "pasta spaghetti skafferi mat kök gravyr" },
    { id: "stk_ill2_oliveoil",    label: "Olivolja",              src: "./stickers/ill2_oliveoil.png",    extraGroup: "Kök & Mat",       tags: "olivolja olja flaska kök gravyr" },
    { id: "stk_ill2_baking",      label: "Kavel & Visp",          src: "./stickers/ill2_baking.png",      extraGroup: "Kök & Mat",       tags: "baka kavel visp bakning kök gravyr" },
    { id: "stk_ill2_teapot",      label: "Tekanna",               src: "./stickers/ill2_teapot.png",      extraGroup: "Kök & Mat",       tags: "te tekanna fika dryck kök gravyr" },
    { id: "stk_ill2_flourbag",    label: "Mjöl- / Sockerpåse",    src: "./stickers/ill2_flourbag.png",    extraGroup: "Kök & Mat",       tags: "mjöl socker skafferi bak kök gravyr" },
    { id: "stk_ill2_jamjar",      label: "Syltburk",              src: "./stickers/ill2_jamjar.png",      extraGroup: "Kök & Mat",       tags: "sylt marmelad burk hemgjord kök gravyr" },
    { id: "stk_ill2_apple",       label: "Äpple",                 src: "./stickers/ill2_apple.png",       extraGroup: "Kök & Mat",       tags: "äpple frukt must kök gravyr" },
    { id: "stk_ill2_strawberry",  label: "Jordgubbar",            src: "./stickers/ill2_strawberry.png",  extraGroup: "Kök & Mat",       tags: "jordgubbe bär sylt sommar frys gravyr" },
    { id: "stk_ill2_lemon",       label: "Citron",                src: "./stickers/ill2_lemon.png",       extraGroup: "Kök & Mat",       tags: "citron citrus frukt kök gravyr" },
    { id: "stk_ill2_chanterelle", label: "Kantareller",           src: "./stickers/ill2_chanterelle.png", extraGroup: "Kök & Mat",       tags: "kantarell svamp skog frys kök gravyr" },
    { id: "stk_ill2_cheese",      label: "Ostbit",                src: "./stickers/ill2_cheese.png",      extraGroup: "Kök & Mat",       tags: "ost mejeri kyl kök gravyr" },
    { id: "stk_ill2_stewpot",     label: "Gryta / Hemlagat",      src: "./stickers/ill2_stewpot.png",     extraGroup: "Kök & Mat",       tags: "gryta matlåda frys hemlagat kök gravyr" },
    { id: "stk_ill2_salmon",      label: "Fisk / Lax",            src: "./stickers/ill2_salmon.png",      extraGroup: "Kök & Mat",       tags: "fisk lax frys matlåda kök gravyr" },
    { id: "stk_ill2_chicken",     label: "Kyckling / Höna",       src: "./stickers/ill2_chicken.png",     extraGroup: "Kök & Mat",       tags: "kyckling fågel frys matlåda kök gravyr" },
    { id: "stk_ill2_soupbowl",    label: "Soppskål",              src: "./stickers/ill2_soupbowl.png",    extraGroup: "Kök & Mat",       tags: "soppa skål frys matlåda varmt kök gravyr" },
    { id: "stk_ill2_berries",     label: "Hallon & Björnbär",     src: "./stickers/ill2_berries.png",     extraGroup: "Kök & Mat",       tags: "hallon björnbär bär frys sylt gravyr" },
    { id: "stk_ill2_veggies",     label: "Morötter & Grönsaker",  src: "./stickers/ill2_veggies.png",     extraGroup: "Kök & Mat",       tags: "grönsaker morot ärtor frys kök gravyr" },
    { id: "stk_ill2_pizza",       label: "Pizzabit",              src: "./stickers/ill2_pizza.png",       extraGroup: "Kök & Mat",       tags: "pizza mat frys kök gravyr" },
    { id: "stk_ill2_cinnamonbun", label: "Kanelbulle",            src: "./stickers/ill2_cinnamonbun.png", extraGroup: "Kök & Mat",       tags: "kanelbulle bulle fika frys baka gravyr" },
    { id: "stk_ill2_icecream",    label: "Glass",                 src: "./stickers/ill2_icecream.png",    extraGroup: "Kök & Mat",       tags: "glass frys efterrätt sommar gravyr" },
    { id: "stk_ill2_snowflake",   label: "Iskristall / Frys",     src: "./stickers/ill2_snowflake.png",   extraGroup: "Kök & Mat",       tags: "iskristall snöflinga frys kallt vinter gravyr" },
    { id: "stk_ill2_giftbox",     label: "Presentpaket (Gravyr)", src: "./stickers/ill2_giftbox.png",     extraGroup: "Present & Fest",  tags: "present paket rosett gåva fest gravyr" },
    { id: "stk_ill2_champagne",   label: "Champagneglas",         src: "./stickers/ill2_champagne.png",   extraGroup: "Present & Fest",  tags: "champagne skål nyår bröllop fest gravyr" },
    { id: "stk_ill2_heartwreath", label: "Hjärtkrans",            src: "./stickers/ill2_heartwreath.png", extraGroup: "Present & Fest",  tags: "hjärta krans kärlek bröllop present gravyr" },
    { id: "stk_ill2_crown",       label: "Kungakrona",            src: "./stickers/ill2_crown.png",       extraGroup: "Present & Fest",  tags: "krona vip kung drottning present fest gravyr" },
    { id: "stk_ill2_balloons",    label: "Festballonger",         src: "./stickers/ill2_balloons.png",    extraGroup: "Present & Fest",  tags: "ballonger kalas födelsedag fest gravyr" },
    { id: "stk_ill2_loveletter",  label: "Kärleksbrev & Sigill",  src: "./stickers/ill2_loveletter.png",  extraGroup: "Present & Fest",  tags: "brev kuvert sigill hjärta present gravyr" },
    { id: "stk_ill2_fireworks",   label: "Fyrverkeri",            src: "./stickers/ill2_fireworks.png",   extraGroup: "Present & Fest",  tags: "fyrverkeri nyår fest kalas gravyr" },
    { id: "stk_ill2_partycake",   label: "Festtårta",             src: "./stickers/ill2_partycake.png",   extraGroup: "Present & Fest",  tags: "tårta födelsedag kalas fest gravyr" },
    { id: "stk_ill2_rings",       label: "Bröllopsringar",        src: "./stickers/ill2_rings.png",       extraGroup: "Present & Fest",  tags: "ringar bröllop kärlek förlovning present gravyr" },
    { id: "stk_ill2_bouquet",     label: "Blomsterbukett",        src: "./stickers/ill2_bouquet.png",     extraGroup: "Present & Fest",  tags: "bukett blommor rosor present grattis gravyr" },
    { id: "stk_ill2_ribbon",      label: "Sidenrosett",           src: "./stickers/ill2_ribbon.png",      extraGroup: "Present & Fest",  tags: "rosett band present dekor fest gravyr" },
    { id: "stk_ill2_stars",       label: "Stjärnregn",            src: "./stickers/ill2_stars.png",       extraGroup: "Present & Fest",  tags: "stjärnor gnista fest present jul gravyr" }
  ];

  // Mappa om befintliga 39 handritade ikoner till de 8 nya kategorierna + sökord
  const EXISTING_REMAP = {
    santa:       { group: "Jul & Högtider",  tags: "jul tomte jultomte vinter" },
    snowman:     { group: "Jul & Högtider",  tags: "jul snögubbe snö vinter" },
    reindeer:    { group: "Jul & Högtider",  tags: "jul rudolf ren djur vinter" },
    xmastree:    { group: "Jul & Högtider",  tags: "jul gran julgran vinter" },
    gingerbread: { group: "Jul & Högtider",  tags: "jul pepparkaka kaka bak" },
    stocking:    { group: "Jul & Högtider",  tags: "jul strumpa julstrumpa" },
    candycane:   { group: "Jul & Högtider",  tags: "jul polkagris godis" },
    wreath:      { group: "Jul & Högtider",  tags: "jul krans julkrans rosett" },
    sleigh:      { group: "Jul & Högtider",  tags: "jul säck julklapp klappar" },
    snowflake:   { group: "Jul & Högtider",  tags: "jul snö snöflinga vinter kallt frys" },
    gift:        { group: "Present & Fest",  tags: "present paket gåva julklapp födelsedag" },
    cake:        { group: "Present & Fest",  tags: "tårta födelsedag kalas fest" },
    balloons:    { group: "Present & Fest",  tags: "ballong fest kalas fira" },
    champagne:   { group: "Present & Fest",  tags: "skål champagne nyår fest bubbel" },
    heart:       { group: "Present & Fest",  tags: "hjärta kärlek love" },
    star:        { group: "Present & Fest",  tags: "stjärna gnista glitter" },
    crown:       { group: "Present & Fest",  tags: "krona vip kung drottning" },
    envelope:    { group: "Present & Fest",  tags: "brev kärleksbrev kort hälsning" },
    flower:      { group: "Djur & Natur",    tags: "blomma natur vår sommar" },
    coffee:      { group: "Kök & Mat",       tags: "kaffe kopp fika varm dryck" },
    paw:         { group: "Djur & Natur",    tags: "tass hund katt husdjur djur" },
    bone:        { group: "Djur & Natur",    tags: "hundben hund djur mat" },
    box:         { group: "Hem & Verktyg",   tags: "låda kartong förvaring flytt" },
    house:       { group: "Hem & Verktyg",   tags: "hus hem bostad" },
    wrench:      { group: "Hem & Verktyg",   tags: "verktyg skiftnyckel meka garage" },
    recycle:     { group: "Frakt & Varning", tags: "återvinning miljö sortera sopor" },
    leaf:        { group: "Kök & Mat",       tags: "blad krydda ört eko natur" },
    jar:         { group: "Kök & Mat",       tags: "glasburk burk sylt skafferi" },
    chef:        { group: "Kök & Mat",       tags: "kock matlagning kök baka" },
    fragile:     { group: "Frakt & Varning", tags: "bräckligt glas akta frakt" },
    arrows_up:   { group: "Frakt & Varning", tags: "denna sida upp pilar frakt" },
    warning:     { group: "Frakt & Varning", tags: "varning obs fara" },
    no_knife:    { group: "Frakt & Varning", tags: "ej kniv öppna frakt" },
    wifi:        { group: "Teknik & Gaming", tags: "wifi nätverk internet trådlöst" },
    bolt:        { group: "Teknik & Gaming", tags: "el ström laddare blixt kabel" },
    server:      { group: "Teknik & Gaming", tags: "server nätverk dator it rack" },
    battery:     { group: "Teknik & Gaming", tags: "batteri laddning energi" },
    tag:         { group: "Frakt & Varning", tags: "prislapp etikett märke rea" },
    user:        { group: "Hem & Verktyg",   tags: "person kontakt namn" }
  };

  for (const ic of A.ICONS) {
    const rm = EXISTING_REMAP[ic.id];
    if (rm) {
      ic.group = rm.group;
      ic.tags = rm.tags;
    }
  }

  // ~124 extra knivskarpa 24×24 SVG-vektorikoner (100 % offline, 203 DPI-anpassade)
  // s = stroke-path(s), f = fill-path(s)
  const EXTRA_ICONS = [
    // ===== JUL & HÖGTIDER (10 nya -> 20 totalt) =====
    { id: "x_bell", label: "Julklocka", group: "Jul & Högtider", tags: "klocka bjällra jul ring",
      s: "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9 M10 21a2 2 0 0 0 4 0 M12 2v1" },
    { id: "x_candle", label: "Adventsljus", group: "Jul & Högtider", tags: "ljus advent jul mys",
      s: "M9 11h6v10H9z M6 21h12 M12 3c2 2.2 2.5 4.2 0 6-2.5-1.8-2-3.8 0-6z" },
    { id: "x_bauble", label: "Julkula", group: "Jul & Högtider", tags: "julkula gran pynt jul",
      s: "M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M10 7V5h4v2 M12 5V2 M6 13c2 1.5 4 1.5 6 0s4-1.5 6 0" },
    { id: "x_star_big", label: "Julstjärna", group: "Jul & Högtider", tags: "stjärna jul topp betlehem",
      s: "M12 2l2.9 6.3L22 9.2l-5.2 4.7 1.4 7L12 17.6 5.8 20.9l1.4-7L2 9.2l7.1-.9z" },
    { id: "x_mitten", label: "Vintertumvante", group: "Jul & Högtider", tags: "vante vinter kallt kläder",
      s: "M8 18V9a4 4 0 0 1 8 0v2h2a2 2 0 0 1 0 4h-2v3 M6 18h12v3H6z" },
    { id: "x_egg", label: "Påskägg", group: "Jul & Högtider", tags: "påsk ägg högtid vår",
      s: "M12 2C8 2 5 8 5 14a7 7 0 0 0 14 0c0-6-3-12-7-12z M5.5 12l2.5 2 2-2 2 2 2-2 2 2 2.5-2" },
    { id: "x_pumpkin", label: "Pumpa / Halloween", group: "Jul & Högtider", tags: "pumpa halloween höst",
      s: "M12 7c-5 0-8 3-8 7.5S7 21 12 21s8-2 8-6.5S17 7 12 7z M12 7c0-2 1-4 3-4 M12 7v14",
      f: "M8.5 12.5l1.5 1.5-1.5 1.5z M15.5 12.5L14 14l1.5 1.5z" },
    { id: "x_ghost", label: "Spöke", group: "Jul & Högtider", tags: "spöke halloween bus",
      s: "M5 20V11a7 7 0 0 1 14 0v9l-2.3-2-2.3 2-2.4-2-2.4 2-2.3-2z",
      f: "M9.5 11.5a1.2 1.2 0 1 0 0 .1z M14.5 11.5a1.2 1.2 0 1 0 0 .1z" },
    { id: "x_firework", label: "Fyrverkeri / Nyår", group: "Jul & Högtider", tags: "fyrverkeri nyår fest smällare",
      s: "M12 2v4 M12 18v4 M2 12h4 M18 12h4 M4.9 4.9l2.8 2.8 M16.3 16.3l2.8 2.8 M19.1 4.9l-2.8 2.8 M7.7 16.3l-2.8 2.8",
      f: "M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" },
    { id: "x_partyhat", label: "Partyhatt", group: "Jul & Högtider", tags: "party hatt nyår kalas fest",
      s: "M4 20L12 3l8 17z M7 14h10 M9 9h6",
      f: "M12 2a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z" },

    // ===== PRESENT & FEST (14 nya -> 22 totalt) =====
    { id: "x_ribbon", label: "Rosett", group: "Present & Fest", tags: "rosett band present dekor",
      s: "M12 12c-3-5-8-5-8-1s5 4 8 1z M12 12c3-5 8-5 8-1s-5 4-8 1z M12 12l-4 9 M12 12l4 9" },
    { id: "x_diamond", label: "Diamant / Lyx", group: "Present & Fest", tags: "diamant lyx juvel bröllop",
      s: "M6 4h12l4 6-10 11L2 10z M2 10h20 M12 21L8 10l4-6 4 6z" },
    { id: "x_trophy", label: "Pokal / Vinnare", group: "Present & Fest", tags: "pokal trofé pris tävling sport",
      s: "M7 4h10v6a5 5 0 0 1-10 0z M7 6H4a2 2 0 0 0 0 4h3 M17 6h3a2 2 0 0 1 0 4h-3 M12 15v5 M8 20h8" },
    { id: "x_medal", label: "Medalj", group: "Present & Fest", tags: "medalj pris bäst guld",
      s: "M8 2l4 7 4-7 M12 11a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 14v4" },
    { id: "x_smile", label: "Glad Smiley", group: "Present & Fest", tags: "smiley glad leende ansikte",
      s: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M8 14s1.5 2.5 4 2.5 4-2.5 4-2.5",
      f: "M9 9.5a1.2 1.2 0 1 0 0 .1z M15 9.5a1.2 1.2 0 1 0 0 .1z" },
    { id: "x_wink", label: "Blink-Smiley", group: "Present & Fest", tags: "smiley blink rolig",
      s: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M8 14s1.5 2.5 4 2.5 4-2.5 4-2.5 M14 9.5h3",
      f: "M9 9.5a1.2 1.2 0 1 0 0 .1z" },
    { id: "x_hearts", label: "Dubbla hjärtan", group: "Present & Fest", tags: "hjärta kärlek bröllop alla hjärtans",
      s: "M9 19s-6-4-6-8a3.5 3.5 0 0 1 6-2.4A3.5 3.5 0 0 1 15 11c0 4-6 8-6 8z M16.5 13s4.5-2.8 4.5-5.8a2.6 2.6 0 0 0-4.5-1.8 2.6 2.6 0 0 0-4.5 1.8" },
    { id: "x_music", label: "Musiknoter", group: "Present & Fest", tags: "musik not sång ljud",
      s: "M9 18V5l12-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" },
    { id: "x_guitar", label: "Gitarr", group: "Present & Fest", tags: "gitarr musik rock instrument",
      s: "M19 3l2 2-6 6 M11 11a5 5 0 1 0 2 2z M9 15l-2 2 M16 6l2 2" },
    { id: "x_mic", label: "Mikrofon", group: "Present & Fest", tags: "mikrofon sång podcast ljud",
      s: "M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z M19 10v1a7 7 0 0 1-14 0v-1 M12 18v4 M8 22h8" },
    { id: "x_camera", label: "Kamera / Foto", group: "Present & Fest", tags: "kamera foto bild semester",
      s: "M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" },
    { id: "x_film", label: "Film / Bio", group: "Present & Fest", tags: "film bio video kamera",
      s: "M3 5h18v14H3z M7 5v14 M17 5v14 M3 9h4 M3 15h4 M17 9h4 M17 15h4 M10 10l5 2.5-5 2.5z" },
    { id: "x_sun", label: "Sol", group: "Present & Fest", tags: "sol sommar väder ljus",
      s: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4" },
    { id: "x_moon", label: "Måne & Stjärna", group: "Present & Fest", tags: "måne natt sömn stjärna",
      s: "M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z M17 4v4 M15 6h4" },

    // ===== DJUR & NATUR (16 nya -> 19 totalt) =====
    { id: "x_cat", label: "Katt", group: "Djur & Natur", tags: "katt husdjur djur mjau",
      s: "M5 10V4l4 3h6l4-3v6a7 7 0 0 1-14 0z M12 14v2 M10 16h4 M3 13h3 M18 13h3",
      f: "M9.5 11.5a1 1 0 1 0 0 .1z M14.5 11.5a1 1 0 1 0 0 .1z" },
    { id: "x_dog", label: "Hund", group: "Djur & Natur", tags: "hund vovve husdjur djur",
      s: "M7 7l-3 5a2 2 0 0 0 2 3h1 M17 7l3 5a2 2 0 0 1-2 3h-1 M7 7h10v7a5 5 0 0 1-10 0z M10 15c1 1 3 1 4 0",
      f: "M10 11a1 1 0 1 0 0 .1z M14 11a1 1 0 1 0 0 .1z M12 13a1.2 1.2 0 1 0 0 .1z" },
    { id: "x_bird", label: "Fågel", group: "Djur & Natur", tags: "fågel natur djur vinge",
      s: "M16 7h.01 M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.3-2.3L3 14l4 1z M20 7l2 1-2 1 M10 18v3 M14 17.5V21" },
    { id: "x_fish", label: "Fisk", group: "Djur & Natur", tags: "fisk fiske hav akvarium mat",
      s: "M3 12s4-6 10-6c4 0 7 3 8 6-1 3-4 6-8 6-6 0-10-6-10-6z M3 12l-1-4 M3 12l-1 4 M15 8v8",
      f: "M17.5 11.5a1 1 0 1 0 0 .1z" },
    { id: "x_owl", label: "Uggla", group: "Djur & Natur", tags: "uggla fågel klok skog",
      s: "M6 6l3 2h6l3-2v7a6 6 0 0 1-12 0z M9.5 12a2 2 0 1 0 0 .1z M14.5 12a2 2 0 1 0 0 .1z M12 14l-1 2 1 1 1-1z M9 19v2 M15 19v2" },
    { id: "x_butterfly", label: "Fjäril", group: "Djur & Natur", tags: "fjäril insekt vår sommar natur",
      s: "M12 7v12 M12 11C9 5 3 5 3 10c0 3 4 4 9 3 M12 11c3-6 9-6 9-1 0 3-4 4-9 3 M12 14c-4 1-7 3-6 6 1 2 4 1 6-2 M12 14c4 1 7 3 6 6-1 2-4 1-6-2 M10 4l2 3 2-3" },
    { id: "x_bee", label: "Bi / Honung", group: "Djur & Natur", tags: "bi honung insekt natur",
      s: "M12 8c-3 0-5 2.5-5 6s2 6 5 6 5-2.5 5-6-2-6-5-6z M7.5 12h9 M7.5 15.5h9 M10 8C7 4 3 6 5 10 M14 8c3-4 7-2 5 2 M10 5l1 3 M14 5l-1 3" },
    { id: "x_bear", label: "Björn / Nalle", group: "Djur & Natur", tags: "björn nalle djur barn",
      s: "M6 7a2.5 2.5 0 1 1 4-2 M18 7a2.5 2.5 0 1 0-4-2 M12 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M9.5 14.5a2.5 2 0 1 0 5 0 2.5 2 0 0 0-5 0z",
      f: "M9.5 11a1 1 0 1 0 0 .1z M14.5 11a1 1 0 1 0 0 .1z M12 14a1 1 0 1 0 0 .1z" },
    { id: "x_rabbit", label: "Kanin", group: "Djur & Natur", tags: "kanin hare påsk djur",
      s: "M9 11V4a2 2 0 0 1 4 0v6 M15 11V4a2 2 0 0 0-4 0 M12 10a6 5.5 0 1 0 0 11 6 5.5 0 0 0 0-11z",
      f: "M9.8 14.5a1 1 0 1 0 0 .1z M14.2 14.5a1 1 0 1 0 0 .1z" },
    { id: "x_pine", label: "Skog / Träd", group: "Djur & Natur", tags: "träd skog gran natur utomhus",
      s: "M12 3l-6 8h4l-5 7h14l-5-7h4z M12 18v4" },
    { id: "x_mountain", label: "Berg / Äventyr", group: "Djur & Natur", tags: "berg fjäll natur vandring",
      s: "M2 20L9 6l5 9 3-4 5 9z M6.5 11l2.5 2 2.5-2" },
    { id: "x_cactus", label: "Kaktus / Växt", group: "Djur & Natur", tags: "kaktus växt kruka blomma",
      s: "M12 21V5a2 2 0 0 0-4 0v7 M12 11h4a2 2 0 0 0 2-2V7 M12 14H8a2 2 0 0 1-2-2v-2 M7 21h10" },
    { id: "x_clover", label: "Fyrklöver / Tur", group: "Djur & Natur", tags: "klöver tur grön natur",
      s: "M12 12c-3-4-7-1-4 2 M12 12c-4 3-1 7 2 4 M12 12c3 4 7 1 4-2 M12 12c4-3 1-7-2-4 M12 12c0 5-2 8-4 9" },
    { id: "x_cloud", label: "Moln / Väder", group: "Djur & Natur", tags: "moln väder himmel",
      s: "M6 19h12a4 4 0 0 0 .8-7.9A6 6 0 0 0 7.2 9.5 4.5 4.5 0 0 0 6 19z" },
    { id: "x_rain", label: "Regn", group: "Djur & Natur", tags: "regn väder droppar vått",
      s: "M6 15h12a3.5 3.5 0 0 0 .7-6.9A5.5 5.5 0 0 0 7.5 6.8 4 4 0 0 0 6 15z M8 18l-1 3 M12 18l-1 3 M16 18l-1 3" },
    { id: "x_water", label: "Vattendroppe", group: "Djur & Natur", tags: "vatten droppe dryck vätska",
      s: "M12 2.5C12 2.5 5 10.5 5 15a7 7 0 0 0 14 0c0-4.5-7-12.5-7-12.5z M9 15.5a3 3 0 0 0 3 3" },

    // ===== KÖK & MAT (16 nya -> 20 totalt) =====
    { id: "x_utensils", label: "Bestick / Mat", group: "Kök & Mat", tags: "bestick gaffel kniv mat middag",
      s: "M5 3v7a3 3 0 0 0 6 0V3 M8 3v18 M16 3v18 M16 3c3 0 4 4 4 8h-4" },
    { id: "x_plate", label: "Tallrik", group: "Kök & Mat", tags: "tallrik mat servis kök",
      s: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" },
    { id: "x_wine", label: "Vinglas", group: "Kök & Mat", tags: "vin glas dryck fest middag",
      s: "M8 2h8l1 6a5 5 0 0 1-10 0z M12 13v8 M8 21h8 M7.5 8h9" },
    { id: "x_beer", label: "Ölsejdel", group: "Kök & Mat", tags: "öl sejdel dryck fest",
      s: "M5 7h10v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z M15 9h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-3 M8 11v6 M12 11v6 M5 7a3 3 0 0 1 5-2 3 3 0 0 1 5 2" },
    { id: "x_tea", label: "Tekopp", group: "Kök & Mat", tags: "te kopp varm dryck fika",
      s: "M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M16 11h2a2.5 2.5 0 0 1 0 5h-2 M10 10V5 M10 13h2v3h-2z" },
    { id: "x_cupcake", label: "Cupcake / Muffins", group: "Kök & Mat", tags: "cupcake muffins baka fika kaka",
      s: "M5 13h14l-2 8H7z M6 13a3 3 0 0 1 1-5.8A4 4 0 0 1 15 6a3.5 3.5 0 0 1 3 7 M12 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" },
    { id: "x_pizza", label: "Pizza", group: "Kök & Mat", tags: "pizza mat snabbmat",
      s: "M12 2L3 20c5 2 13 2 18 0z M5 16c4 1.5 10 1.5 14 0",
      f: "M11 10a1.3 1.3 0 1 0 0 .1z M14 13a1.3 1.3 0 1 0 0 .1z M9.5 14a1.3 1.3 0 1 0 0 .1z" },
    { id: "x_apple", label: "Äpple / Frukt", group: "Kök & Mat", tags: "äpple frukt nyttigt mat",
      s: "M12 7c-3-2-7 0-7 5 0 5 3 9 5.5 9 1 0 1.5-.5 1.5-.5s.5.5 1.5.5c2.5 0 5.5-4 5.5-9 0-5-4-7-7-5z M12 7c0-2 1.5-4 3.5-4" },
    { id: "x_cherry", label: "Bär / Körsbär", group: "Kök & Mat", tags: "bär körsbär sylt frukt",
      s: "M8 14a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M16 14a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M8 14c1-5 4-9 8-11 M16 14c0-4-1-8 0-11 M16 3l3 2" },
    { id: "x_chili", label: "Chili / Starkt", group: "Kök & Mat", tags: "chili stark krydda het mat",
      s: "M16 6c-3 0-5 2-6 5-1 3-3 5-6 6 2 3 8 3 12-1 3-3 4-7 2-9z M16 6l2-3 M16 6l3 1" },
    { id: "x_carrot", label: "Morot / Grönsak", group: "Kök & Mat", tags: "morot grönsak odla mat",
      s: "M4 20l5-11 6 6z M13 9l4-4 M15 11l4-2 M11 7l2-4" },
    { id: "x_cheese", label: "Ost / Mejeri", group: "Kök & Mat", tags: "ost mejeri kyl mat",
      s: "M3 11l10-6 8 6v8H3z M3 11h18",
      f: "M8 15a1.4 1.4 0 1 0 0 .1z M14 14a1.2 1.2 0 1 0 0 .1z M16 17a1 1 0 1 0 0 .1z" },
    { id: "x_bread", label: "Bröd / Bageri", group: "Kök & Mat", tags: "bröd limpa baka skafferi",
      s: "M4 11a4 4 0 0 1 1-7h14a4 4 0 0 1 1 7v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M9 10v4 M15 10v4" },
    { id: "x_bottle", label: "Flaska / Dryck", group: "Kök & Mat", tags: "flaska saft olja vin dryck",
      s: "M10 2h4v4l3 4v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10l3-4z M7 13h10 M7 18h10" },
    { id: "x_freezer", label: "Frys / Djupfryst", group: "Kök & Mat", tags: "frys kallt is kylskåp",
      s: "M12 2v20 M2 12h20 M5 5l14 14 M19 5L5 19 M9 4l3 3 3-3 M9 20l3-3 3 3 M4 9l3 3-3 3 M20 9l-3 3 3 3" },
    { id: "x_pot", label: "Kastrull / Hemlagat", group: "Kök & Mat", tags: "kastrull gryta matlagning hemlagat",
      s: "M4 10h16v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z M2 10h20 M9 6h6 M12 6V4 M2 12h2 M20 12h2" },

    // ===== HEM & VERKTYG (18 nya -> 22 totalt) =====
    { id: "x_shirt", label: "Tröja / Kläder", group: "Hem & Verktyg", tags: "tröja kläder garderob tvätt",
      s: "M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0z" },
    { id: "x_shoe", label: "Sko / Skolåda", group: "Hem & Verktyg", tags: "sko skor garderob låda",
      s: "M3 16v-6l4-2 2 3c3 1 6 1 9 2a3 3 0 0 1 3 3v2H3z M3 18h18" },
    { id: "x_hanger", label: "Galge / Garderob", group: "Hem & Verktyg", tags: "galge garderob kläder",
      s: "M12 7a2 2 0 1 0-2-2 M12 7v2l9 7a1.5 1.5 0 0 1-1 2.7H4a1.5 1.5 0 0 1-1-2.7z" },
    { id: "x_washer", label: "Tvättmaskin", group: "Hem & Verktyg", tags: "tvätt tvättstuga maskin hem",
      s: "M4 3h16v18H4z M4 8h16 M12 10a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z M8 14.5c1.5-1 2.5 1 4 0s2.5-1 4 0" },
    { id: "x_key", label: "Nyckel", group: "Hem & Verktyg", tags: "nyckel lås dörr förråd",
      s: "M7.5 11a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z M11 9.5L21 19.5 M16 14.5l3-3 M18.5 17l2.5-2.5" },
    { id: "x_lock", label: "Hänglås (Låst)", group: "Hem & Verktyg", tags: "lås hänglås säkert privat",
      s: "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M12 15v3" },
    { id: "x_unlock", label: "Hänglås (Öppet)", group: "Hem & Verktyg", tags: "öppet lås upplåst",
      s: "M5 11h14v10H5z M8 11V7a4 4 0 0 1 7.5-2 M12 15v3" },
    { id: "x_scissors", label: "Sax / Pyssel", group: "Hem & Verktyg", tags: "sax klipp pyssel kontor",
      s: "M6 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M6 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M8.5 10.5L20 18 M8.5 15.5L20 8" },
    { id: "x_hammer", label: "Hammare", group: "Hem & Verktyg", tags: "hammare verktyg snickra garage",
      s: "M14 4l6 6-2 2-3-3-9 9-3-3 9-9-3-3z M10 8l4-4" },
    { id: "x_screwdriver", label: "Skruvmejsel", group: "Hem & Verktyg", tags: "skruvmejsel verktyg meka",
      s: "M15 3l6 6-3 1-5-5z M13 8l-8 8-2 5 5-2 8-8" },
    { id: "x_bulb", label: "Glödlampa / Idé", group: "Hem & Verktyg", tags: "lampa belysning idé el",
      s: "M9 18h6 M10 21h4 M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" },
    { id: "x_book", label: "Bok / Pärm", group: "Hem & Verktyg", tags: "bok pärm dokument arkiv skola",
      s: "M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M9 7h7" },
    { id: "x_pen", label: "Penna", group: "Hem & Verktyg", tags: "penna skriv kontor skola",
      s: "M17 3l4 4L8 20H4v-4z M14 6l4 4" },
    { id: "x_calendar", label: "Kalender / Datum", group: "Hem & Verktyg", tags: "kalender datum bäst före tid",
      s: "M4 5h16v16H4z M16 3v4 M8 3v4 M4 10h16 M8 14h2 M12 14h2 M16 14h2 M8 17h2 M12 17h2" },
    { id: "x_clock", label: "Klocka / Tid", group: "Hem & Verktyg", tags: "klocka tid schema",
      s: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6v6l4 2" },
    { id: "x_trash", label: "Sopkorg / Avfall", group: "Hem & Verktyg", tags: "sopor avfall kasta papperskorg",
      s: "M3 6h18 M8 6V4h8v2 M6 6l1 15h10l1-15 M10 11v6 M14 11v6" },
    { id: "x_bed", label: "Säng / Sovrum", group: "Hem & Verktyg", tags: "säng sovrum lakan textil",
      s: "M3 7v12 M21 11v8 M3 15h18 M3 11h18a2 2 0 0 1 0 4 M7 11V9a2 2 0 0 1 4 0v2" },
    { id: "x_car", label: "Bil / Garage", group: "Hem & Verktyg", tags: "bil garage fordon däck",
      s: "M3 13l2-5h14l2 5v5H3z M6 18a2 2 0 1 0 0 .1z M18 18a2 2 0 1 0 0 .1z M5 13h14" },

    // ===== FRAKT & VARNING (14 nya -> 19 totalt) =====
    { id: "x_truck", label: "Lastbil / Leverans", group: "Frakt & Varning", tags: "lastbil frakt leverans post paket",
      s: "M2 6h13v11H2z M15 10h4l3 3v4h-7z M6.5 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M17.5 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" },
    { id: "x_umbrella", label: "Håll torrt / Paraply", group: "Frakt & Varning", tags: "paraply torrt regn frakt",
      s: "M12 3a9 9 0 0 0-9 9h18a9 9 0 0 0-9-9z M12 12v7a2 2 0 0 1-4 0" },
    { id: "x_fire", label: "Brandfarligt / Eld", group: "Frakt & Varning", tags: "eld brandfarligt hett varning",
      s: "M12 2c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 0 2 1.5 3 2 3 0-3 1-5 1-7z" },
    { id: "x_skull", label: "Gift / Fara", group: "Frakt & Varning", tags: "gift fara dödskalle kemikalie",
      s: "M12 3a7 7 0 0 0-7 7c0 2.6 1.4 4.8 3 6v3h8v-3c1.6-1.2 3-3.4 3-6a7 7 0 0 0-7-7z M10 19v2 M14 19v2",
      f: "M9.5 11a1.4 1.4 0 1 0 0 .1z M14.5 11a1.4 1.4 0 1 0 0 .1z" },
    { id: "x_highvolt", label: "Högspänning", group: "Frakt & Varning", tags: "högspänning el fara ström",
      s: "M12 3L2 20h20z M12.5 9l-3 5h3l-1 4 3.5-5.5h-3z" },
    { id: "x_ban", label: "Förbudsskylt", group: "Frakt & Varning", tags: "förbud stopp ej förbjudet",
      s: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M5 5l14 14" },
    { id: "x_thermo", label: "Temperatur", group: "Frakt & Varning", tags: "termometer temperatur varmt kallt",
      s: "M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z M12 10v7" },
    { id: "x_weight", label: "Tungt / Vikt", group: "Frakt & Varning", tags: "tungt vikt frakt kilo",
      s: "M6 8h12l2 12H4z M9 8a3 3 0 0 1 6 0" },
    { id: "x_barcode", label: "Streckkod", group: "Frakt & Varning", tags: "streckkod lager artikel sku",
      s: "M3 5v14 M7 5v14 M10 5v14 M14 5v14 M17 5v14 M21 5v14" },
    { id: "x_cart", label: "Kundvagn / Butik", group: "Frakt & Varning", tags: "kundvagn butik köp beställning",
      s: "M2 4h3l2.5 11h11l2-8H6 M9 19a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z M17 19a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" },
    { id: "x_firstaid", label: "Första hjälpen", group: "Frakt & Varning", tags: "första hjälpen vård apotek medicin",
      s: "M3 7h18v13H3z M9 7V4h6v3 M12 10v7 M8.5 13.5h7" },
    { id: "x_pill", label: "Medicin / Apotek", group: "Frakt & Varning", tags: "medicin piller apotek tablett",
      s: "M10.5 4.5a4.2 4.2 0 0 1 6 6l-6 6a4.2 4.2 0 0 1-6-6z M7.5 10.5l6 6" },
    { id: "x_shield", label: "Sköld / Säkerhet", group: "Frakt & Varning", tags: "sköld säkerhet garanti skydd",
      s: "M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z M9 12l2 2 4-4" },
    { id: "x_eye", label: "Öga / Inspektera", group: "Frakt & Varning", tags: "öga kontrollera se syn",
      s: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" },

    // ===== TEKNIK & GAMING (16 nya -> 20 totalt) =====
    { id: "x_bluetooth", label: "Bluetooth", group: "Teknik & Gaming", tags: "bluetooth trådlöst parning",
      s: "M7 7l10 10-5 5V2l5 5L7 17" },
    { id: "x_usb", label: "USB-kontakt", group: "Teknik & Gaming", tags: "usb kabel laddare dator",
      s: "M12 2v17 M12 2l-3 3 M12 2l3 3 M12 14l5-4V7 M12 16l-5-4V9",
      f: "M12 19a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M16 5h3v3h-3z M6 7.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" },
    { id: "x_plug", label: "Elkontakt / Sladd", group: "Teknik & Gaming", tags: "kontakt sladd kabel ström",
      s: "M9 3v5 M15 3v5 M6 8h12v4a6 6 0 0 1-12 0z M12 18v4" },
    { id: "x_router", label: "Router / Bredband", group: "Teknik & Gaming", tags: "router internet wifi nätverk",
      s: "M3 14h18v6H3z M6 14V7 M18 14V7 M7 17h1 M11 17h1 M16 17h2 M4 4c1.5-1.5 3.5-1.5 5 0" },
    { id: "x_laptop", label: "Dator / Laptop", group: "Teknik & Gaming", tags: "dator laptop pc jobb",
      s: "M4 5h16v11H4z M2 19h20" },
    { id: "x_phone", label: "Mobiltelefon", group: "Teknik & Gaming", tags: "mobil telefon smartphone",
      s: "M7 2h10v20H7z M11 18h2" },
    { id: "x_tablet", label: "Surfplatta", group: "Teknik & Gaming", tags: "surfplatta ipad platta",
      s: "M5 3h14v18H5z M11 17.5h2" },
    { id: "x_headphones", label: "Hörlurar", group: "Teknik & Gaming", tags: "hörlurar ljud musik gaming",
      s: "M3 14v-2a9 9 0 0 1 18 0v2 M3 14h3v6H4a1 1 0 0 1-1-1z M18 14h3v5a1 1 0 0 1-1 1h-2z" },
    { id: "x_speaker", label: "Högtalare / Ljud", group: "Teknik & Gaming", tags: "högtalare ljud musik volym",
      s: "M11 5L6 9H3v6h3l5 4z M15.5 8.5a5 5 0 0 1 0 7 M18.5 6a8.5 8.5 0 0 1 0 12" },
    { id: "x_gamepad", label: "Gamepad / Spel", group: "Teknik & Gaming", tags: "gamepad handkontroll spel gaming konsol",
      s: "M6 8h12a4 4 0 0 1 3.8 5l-1 4.5a2.5 2.5 0 0 1-4.2 1.2L14 16h-4l-2.6 2.7a2.5 2.5 0 0 1-4.2-1.2l-1-4.5A4 4 0 0 1 6 8z M8 10.5v3 M6.5 12h3",
      f: "M16 11a1 1 0 1 0 0 .1z M18 13a1 1 0 1 0 0 .1z" },
    { id: "x_printer", label: "Skrivare", group: "Teknik & Gaming", tags: "skrivare etikett papper kontor",
      s: "M6 9V3h12v6 M4 9h16v8h-3 M7 17H4V9 M7 14h10v7H7z" },
    { id: "x_drive", label: "Hårddisk / Backup", group: "Teknik & Gaming", tags: "hårddisk ssd backup lagring",
      s: "M3 13h18v7H3z M5 5h14l2 8H3z M7 16.5h1 M11 16.5h1" },
    { id: "x_cloud_tech", label: "Moln / Cloud", group: "Teknik & Gaming", tags: "moln cloud backup synk",
      s: "M6 18h12a4 4 0 0 0 .7-7.9A5.5 5.5 0 0 0 7.5 8.5 4.2 4.2 0 0 0 6 18z M12 11v5 M9.5 13.5L12 11l2.5 2.5" },
    { id: "x_webcam", label: "Webbkamera", group: "Teknik & Gaming", tags: "kamera webbkamera video möte",
      s: "M12 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12z M12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M12 16v4 M7 20h10" },
    { id: "x_mail", label: "E-post / Mejl", group: "Teknik & Gaming", tags: "mejl epost kontakt brev",
      s: "M3 5h18v14H3z M3 6l9 7 9-7" },
    { id: "x_call", label: "Telefon / Ring", group: "Teknik & Gaming", tags: "telefon ring kontakt nummer",
      s: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" },

    // ===== PILAR & SYMBOLER (18 nya -> 18 totalt) =====
    { id: "x_arrow_r", label: "Pil Höger", group: "Pilar & Symboler", tags: "pil höger riktning nästa",
      s: "M4 12h16 M14 6l6 6-6 6" },
    { id: "x_arrow_l", label: "Pil Vänster", group: "Pilar & Symboler", tags: "pil vänster riktning tillbaka",
      s: "M20 12H4 M10 6l-6 6 6 6" },
    { id: "x_arrow_u", label: "Pil Upp", group: "Pilar & Symboler", tags: "pil upp riktning",
      s: "M12 20V4 M6 10l6-6 6 6" },
    { id: "x_arrow_d", label: "Pil Ner", group: "Pilar & Symboler", tags: "pil ner riktning",
      s: "M12 4v16 M6 14l6 6 6-6" },
    { id: "x_arrows_lr", label: "Dubbelpil", group: "Pilar & Symboler", tags: "dubbelpil byt riktning",
      s: "M4 12h16 M8 8l-4 4 4 4 M16 8l4 4-4 4" },
    { id: "x_refresh", label: "Uppdatera / Cirkelpil", group: "Pilar & Symboler", tags: "cirkelpil uppdatera återanvänd",
      s: "M20 11a8 8 0 1 0 2 5.3 M20 4v7h-7" },
    { id: "x_check", label: "Bock / Godkänd", group: "Pilar & Symboler", tags: "bock ok klar godkänd check",
      s: "M4 12.5l5.5 5.5L20 6" },
    { id: "x_check_circle", label: "OK i cirkel", group: "Pilar & Symboler", tags: "ok godkänd cirkel bock",
      s: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M8 12.5l3 3 5.5-6" },
    { id: "x_cross", label: "Kryss / Stäng", group: "Pilar & Symboler", tags: "kryss fel nej av",
      s: "M5 5l14 14 M19 5L5 19" },
    { id: "x_plus", label: "Plus", group: "Pilar & Symboler", tags: "plus lägg till mer",
      s: "M12 4v16 M4 12h16" },
    { id: "x_minus", label: "Minus", group: "Pilar & Symboler", tags: "minus ta bort streck",
      s: "M4 12h16" },
    { id: "x_exclam", label: "Utropstecken / Viktigt", group: "Pilar & Symboler", tags: "utropstecken viktigt obs",
      s: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 7v6",
      f: "M12 16a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z" },
    { id: "x_question", label: "Frågetecken / Hjälp", group: "Pilar & Symboler", tags: "frågetecken hjälp fråga",
      s: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M9.5 9.5a2.7 2.7 0 0 1 5.2 1c0 1.8-2.7 2.2-2.7 4",
      f: "M12 16.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z" },
    { id: "x_info", label: "Info", group: "Pilar & Symboler", tags: "info information detaljer",
      s: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 11v6",
      f: "M12 7a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z" },
    { id: "x_pin", label: "Platsnål / Adress", group: "Pilar & Symboler", tags: "plats nål karta adress gps",
      s: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z M12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" },
    { id: "x_compass", label: "Kompass", group: "Pilar & Symboler", tags: "kompass riktning resa karta",
      s: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M16 8l-2.5 6.5L8 16l2.5-6.5z" },
    { id: "x_flag", label: "Flagga / Mål", group: "Pilar & Symboler", tags: "flagga mål markering",
      s: "M5 3v18 M5 4h12l-2.5 4.5L17 13H5" },
    { id: "x_bookmark", label: "Bokmärke", group: "Pilar & Symboler", tags: "bokmärke spara favorit",
      s: "M6 3h12v18l-6-4.5L6 21z" }
  ];

  const STICKER_MAP = new Map();
  for (const st of STICKER_ICONS) {
    STICKER_MAP.set(st.id, st.src);
  }

  // Uppgradera befintliga vektorikon-ID:n som redan har motsvarande högupplöst gravyr!
  const ICON_UPGRADE_MAP = {
    santa:        "./stickers/xmas_santa.png",
    reindeer:     "./stickers/xmas_reindeer.png",
    xmastree:     "./stickers/xmas_tree.png",
    gingerbread:  "./stickers/xmas_gingerbread.png",
    stocking:     "./stickers/xmas_mod_stocking.png",
    wreath:       "./stickers/xmas_mod_wreath.png",
    snowflake:    "./stickers/ill2_snowflake.png",
    gift:         "./stickers/ill2_giftbox.png",
    cake:         "./stickers/bday_twotier.png",
    balloons:     "./stickers/ill2_balloons.png",
    champagne:    "./stickers/ill2_champagne.png",
    crown:        "./stickers/ill2_crown.png",
    envelope:     "./stickers/ill2_loveletter.png",
    flower:       "./stickers/ill_rose.png",
    coffee:       "./stickers/ill_coffee.png",
    jar:          "./stickers/ill_spicejar.png",
    leaf:         "./stickers/ill_rosemary.png",
    x_bauble:     "./stickers/xmas_bauble.png",
    x_star_big:   "./stickers/xmas_star.png",
    x_ribbon:     "./stickers/ill2_ribbon.png",
    x_firework:   "./stickers/ill2_fireworks.png",
    x_guitar:     "./stickers/ill_guitar.png",
    x_camera:     "./stickers/ill_camera.png",
    x_cat:        "./stickers/ill_cat.png",
    x_dog:        "./stickers/ill_dog.png",
    x_owl:        "./stickers/ill_owl.png",
    x_bear:       "./stickers/ill_bear.png",
    x_butterfly:  "./stickers/ill_butterfly.png",
    x_cactus:     "./stickers/ill_cactus.png",
    x_chili:      "./stickers/ill_chili.png",
    x_apple:      "./stickers/ill2_apple.png",
    x_cheese:     "./stickers/ill2_cheese.png",
    x_bread:      "./stickers/ill2_sourdough.png",
    x_pizza:      "./stickers/ill2_pizza.png",
    x_fish:       "./stickers/ill2_salmon.png",
    x_tea:        "./stickers/ill2_teapot.png",
    x_pot:        "./stickers/ill2_stewpot.png",
    x_cupcake:    "./stickers/bday_cupcake.png",
    x_freezer:    "./stickers/ill2_snowflake.png"
  };

  for (const [id, src] of Object.entries(ICON_UPGRADE_MAP)) {
    STICKER_MAP.set(id, src);
  }

  const EXTRA_MAP = new Map();
  // Infoga de nya ikonerna + 85 högupplösta illustrationerna före "none"
  const noneIdx = A.ICONS.findIndex((i) => i.id === "none");
  let insertAt = noneIdx >= 0 ? noneIdx : A.ICONS.length;
  for (const st of STICKER_ICONS) {
    A.ICONS.splice(insertAt++, 0, {
      id: st.id,
      label: st.label,
      group: "Illustrationer",
      extraGroup: st.extraGroup || "",
      tags: st.tags,
      stickerSrc: st.src
    });
  }
  for (let i = 0; i < EXTRA_ICONS.length; i++) {
    const ic = EXTRA_ICONS[i];
    EXTRA_MAP.set(ic.id, ic);
    const upg = ICON_UPGRADE_MAP[ic.id];
    A.ICONS.splice(insertAt++, 0, {
      id: ic.id,
      label: ic.label,
      group: ic.group,
      tags: ic.tags || "",
      ...(upg ? { stickerSrc: upg } : {})
    });
  }
  // Märk även befintliga artwork.js-ikoner med stickerSrc så galleriet visar gravyren
  for (const ic of A.ICONS) {
    if (!ic.stickerSrc && ICON_UPGRADE_MAP[ic.id]) {
      ic.stickerSrc = ICON_UPGRADE_MAP[ic.id];
    }
  }

  const origDrawIcon = A.drawIcon;
  A.drawIcon = function drawIconExtended(ctx, iconId, x, y, size, color = "#000000") {
    const extra = EXTRA_MAP.get(iconId);
    if (!extra) {
      return origDrawIcon(ctx, iconId, x, y, size, color);
    }

    ctx.save();
    ctx.translate(x, y);
    const scale = size / 24;
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.1;

    if (extra.s && typeof Path2D !== "undefined") {
      const p = new Path2D(extra.s);
      ctx.stroke(p);
    }
    if (extra.f && typeof Path2D !== "undefined") {
      const pf = new Path2D(extra.f);
      ctx.fill(pf);
    }
    ctx.restore();
  };

  A.ICON_CATEGORIES = ICON_CATEGORIES;
  A.STICKER_MAP = STICKER_MAP;
})();
