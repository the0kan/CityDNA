// The studio miniatures are illustrations. Place data comes from the same
// catalogue used by the maps and every match below uses the active weights.
const miniatures = ["galata", "asakusa", "jordaan"];
let sceneIndex = 0;
const destinations = [
  ["barcelona", "gracia"],
  ["tokyo", "shibuya"],
  ["new-york", "west-village"],
  ["paris", "marais"],
  ["amsterdam", "jordaan"],
  ["istanbul", "galata"],
  ["porto", "ribeira"],
  ["london", "soho"],
];
const discovery = {
  tr: [
    "Keşfet",
    "Mahallenin",
    "ikizini bul.",
    "{cities} şehirde {areas} mahalleyi karşılaştır. Sokak dokusundan yeşil alanlara, yaşadığın yere en çok benzeyen mahalleyi bul.",
    "Mahalleni seç",
    "Şehirleri keşfet",
    "Tümünü gör",
    "Önceki şehir",
    "Sonraki şehir",
    "Öne çıkan eşleşmeler",
  ],
  en: [
    "Explore",
    "Find your",
    "urban twin.",
    "Compare {areas} neighbourhoods in {cities} cities. Discover which one matches yours, from its street grid to its green spaces.",
    "Pick a neighbourhood",
    "Explore cities",
    "View all",
    "Previous city",
    "Next city",
    "Featured matches",
  ],
  pl: [
    "Odkrywaj",
    "Znajdź drugą",
    "taką dzielnicę.",
    "Porównaj {areas} dzielnic w {cities} miastach. Sprawdź, gdzie układ ulic i tereny zielone przypominają twoją okolicę.",
    "Wybierz dzielnicę",
    "Odkrywaj miasta",
    "Zobacz wszystkie",
    "Poprzednie miasto",
    "Następne miasto",
    "Wybrane pary",
  ],
  zh: [
    "探索",
    "寻找街区的",
    "双胞胎。",
    "对比 {cities} 座城市中的 {areas} 个街区。从街道布局到绿地分布，看看哪里最像你生活的地方。",
    "选择街区",
    "探索城市",
    "查看全部",
    "上一座城市",
    "下一座城市",
    "精选配对",
  ],
  hi: [
    "खोजें",
    "अपने इलाके का",
    "जुड़वाँ खोजें।",
    "{cities} शहरों के {areas} इलाकों की तुलना करें। गलियों से लेकर हरियाली तक, देखें कौन सा इलाका आपके इलाके जैसा है।",
    "इलाका चुनें",
    "शहरों की सैर",
    "सभी देखें",
    "पिछला शहर",
    "अगला शहर",
    "चुनिंदा जोड़ियाँ",
  ],
  es: [
    "Explorar",
    "Encuentra tu",
    "barrio gemelo.",
    "Compara {areas} barrios de {cities} ciudades. Descubre cuál se parece más al tuyo, desde sus calles hasta sus zonas verdes.",
    "Elige tu barrio",
    "Explora ciudades",
    "Ver todas",
    "Ciudad anterior",
    "Ciudad siguiente",
    "Parejas destacadas",
  ],
  fr: [
    "Explorer",
    "Un quartier",
    "comme le tien.",
    "Compare {areas} quartiers dans {cities} villes. Du tracé des rues aux espaces verts, découvre celui qui ressemble le plus au tien.",
    "Choisis ton quartier",
    "Explorer les villes",
    "Tout voir",
    "Ville précédente",
    "Ville suivante",
    "Quartiers similaires",
  ],
  bn: [
    "অন্বেষণ",
    "তোমার পাড়ার",
    "যমজ খোঁজো।",
    "{cities}টি শহরের {areas}টি পাড়া তুলনা করো। রাস্তা থেকে সবুজ জায়গা, কোন পাড়ার সঙ্গে তোমার পাড়ার মিল সবচেয়ে বেশি দেখো।",
    "পাড়া বেছে নাও",
    "শহর ঘুরে দেখো",
    "সব দেখো",
    "আগের শহর",
    "পরের শহর",
    "বাছাই করা জুটি",
  ],
  pt: [
    "Explorar",
    "Encontre seu",
    "bairro gêmeo.",
    "Compare {areas} bairros de {cities} cidades. Das ruas às áreas verdes, descubra qual bairro mais se parece com o seu.",
    "Escolha seu bairro",
    "Explore as cidades",
    "Ver todas",
    "Cidade anterior",
    "Próxima cidade",
    "Pares em destaque",
  ],
  id: [
    "Jelajahi",
    "Cari kembaran",
    "kawasanmu.",
    "Bandingkan {areas} kawasan di {cities} kota. Dari tata jalan hingga ruang hijau, temukan kawasan yang paling mirip dengan tempat tinggalmu.",
    "Pilih kawasan",
    "Jelajahi kota",
    "Lihat semua",
    "Kota sebelumnya",
    "Kota berikutnya",
    "Pasangan pilihan",
  ],
};
const copy = (i) =>
  discovery[language][i]
    .replace("{cities}", cityCount.toLocaleString(language))
    .replace("{areas}", catalog.length.toLocaleString(language));
const forward =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
function scene() {
  const p = findPlace(miniatures[sceneIndex]);
  return `<button class="model" data-action="select" data-id="${p.id}" aria-label="${t("compare")} · ${p.name}">
    <span class="sky" aria-hidden="true">${[0, 1, 2].map(() => `<svg viewBox="0 0 42 17"><path d="M21 13 Q15 2 0 3 Q14 6 21 16 Q28 6 42 3 Q27 2 21 13Z"/></svg>`).join("")}</span>
    <img src="assets/${p.id}.webp" width="1536" height="1024" fetchpriority="high" alt="">
  </button>
  <button class="floating-3d" data-action="tour" data-id="${p.id}" aria-label="${tr3(0)} · ${p.name}">${symbol("cube", 19)}3D</button>
  <div class="caption">
    ${iconButton("prev", "chevron-right", copy(7))}
    <button aria-live="polite" data-action="select" data-id="${p.id}">${symbol("map-pin", 16)}${p.name}, ${p.city}</button>
    ${iconButton("next", "chevron-right", copy(8))}
  </div>`;
}
function turnScene(direction) {
  sceneIndex = (sceneIndex + direction + miniatures.length) % miniatures.length;
  const showcase = app.querySelector(".showcase");
  const focus = showcase.contains(document.activeElement) && document.activeElement.dataset.action;
  showcase.innerHTML = scene();
  if (focus) showcase.querySelector('[data-action="' + focus + '"]').focus({ preventScroll: true });
}
function cityCard([name, id]) {
  const p = findPlace(id);
  return `<button class="destination" data-action="destination" data-id="${id}">
    <img loading="lazy" src="assets/${name}.webp" alt="" width="850" height="760">
    <span><strong>${p.city}</strong><small>${country(p)}</small></span>${symbol("arrow-up-right", 20)}</button>`;
}
function pairRow(id) {
  const a = findPlace(id);
  const { place: b, score } = model.rank(a, weights).find((r) => r.place.city !== a.city);
  return `<button data-action="pair" data-id="${id}" data-target="${b.id}">
  ${preview(a)}${label(a)}${symbol("arrow-left-right")}${preview(b)}${label(b)}
  <strong class="percent">${pct(Math.round(score))}</strong>${symbol("chevron-right")}</button>`;
}
function discover() {
  return `<section class="intro"><div class="page hero">
    <div class="pitch">
      <h1>${copy(1)} <span>${copy(2)}</span></h1>
      <p>${copy(3)}</p>
      <div class="hero-actions"><button data-action="pick" data-side="0">${copy(4)} ${forward}</button>
      <button data-action="random">${symbol("shuffle", 18)}${tr3(1)}</button></div>
    </div>
    <div class="showcase">${scene()}</div>
  </div></section>
  <section class="page collection">
    <div class="section-title"><h2>${copy(5)}</h2>
      <button data-action="atlas">${copy(6)}${symbol("chevron-right", 16)}</button>
    </div>
    <div class="rail">${destinations.map(cityCard).join("")}</div>
    <div class="rail-controls">${iconButton("backward", "chevron-right", copy(7), "disabled")}${iconButton("forward", "chevron-right", copy(8))}</div>
  </section>
  ${tourBanner()}
  <section class="page pairs">
    <div class="section-title"><h2>${copy(9)}</h2><span>${t("similarity")}</span></div>
    ${["kadikoy", "praga", "soho"].map(pairRow).join("")}
  </section>`;
}
function bindDiscover() {
  const rail = app.querySelector(".rail");
  function checkEnds() {
    if (!rail.isConnected) return;
    app.querySelector('[data-action="backward"]').disabled = rail.scrollLeft < 2;
    app.querySelector('[data-action="forward"]').disabled =
      rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
  }
  rail.addEventListener("scroll", checkEnds);
  const showcase = app.querySelector(".showcase");
  let start;
  showcase.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches[0];
    },
    { passive: true },
  );
  showcase.addEventListener("touchend", (e) => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(46, Math.abs(dy) * 1.5)) turnScene(dx < 0 ? 1 : -1);
    start = null;
  });
}
function browseCities(direction) {
  const rail = app.querySelector(".rail");
  const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
  rail.scrollBy({ left: direction * step * Math.max(1, Math.round(rail.clientWidth / step)) });
}
