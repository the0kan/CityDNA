// Maps JavaScript API and Maps Embed API have separate keys and usage rules.
// The local key exists only in this page's memory. Never reuse the Embed key.
const googleFlight = (() => {
  let sessionKey = "";
  const copy = {
    tr: [
      "Google bu bölgede fotogerçekçi 3D binalar sunmuyor. Gerçek cepheler için sokak fotoğraflarına geç.",
      "3D bina kapsamı konuma göre değişir. Google Maps kullanımı ücretli olabilir.",
      "Bu sekmede yalnızca Maps JavaScript API için kısıtlanmış bir anahtar kullan.",
      "Google 3D yüklenemedi. Anahtarı, kullanım kısıtlarını ve bağlantını kontrol et.",
      "Bina modelleri",
    ],
    en: [
      "Google has no photorealistic 3D buildings here. Open street photos to see the façades.",
      "3D building coverage varies. Google Maps usage may incur charges.",
      "Use a key restricted to Maps JavaScript API for this tab.",
      "Google 3D could not load. Check the key, restrictions and connection.",
      "Building models",
    ],
    pl: [
      "Google nie oferuje tu fotorealistycznych budynków 3D. Fasady zobaczysz na zdjęciach ulic.",
      "Zasięg budynków 3D jest różny. Korzystanie z Map Google może wiązać się z opłatami.",
      "Użyj w tej karcie klucza ograniczonego do Maps JavaScript API.",
      "Nie udało się uruchomić Google 3D. Sprawdź klucz, ograniczenia i połączenie.",
      "Modele budynków",
    ],
    es: [
      "Google no ofrece edificios 3D fotorrealistas aquí. Consulta las fotos de la calle para ver las fachadas.",
      "La cobertura 3D varía. Google Maps puede generar cargos.",
      "Usa una clave limitada a Maps JavaScript API en esta pestaña.",
      "No se pudo cargar Google 3D. Comprueba la clave, las restricciones y la conexión.",
      "Modelos de edificios",
    ],
    fr: [
      "Google ne propose pas de bâtiments 3D photoréalistes ici. Les façades sont visibles sur les photos de rue.",
      "La couverture 3D varie. Google Maps peut entraîner des frais.",
      "Utilisez dans cet onglet une clé limitée à Maps JavaScript API.",
      "Échec du chargement de Google 3D. Vérifiez la clé, les restrictions et la connexion.",
      "Modèles de bâtiments",
    ],
    pt: [
      "O Google não oferece edifícios 3D fotorrealistas aqui. Veja as fachadas nas fotos da rua.",
      "A cobertura 3D varia. O Google Maps pode gerar cobranças.",
      "Use uma chave restrita à Maps JavaScript API nesta aba.",
      "Falha ao carregar o Google 3D. Verifique a chave, as restrições e a conexão.",
      "Modelos de edifícios",
    ],
    zh: [
      "Google 在此地没有逼真的三维建筑。街景照片可显示真实外观。",
      "三维建筑覆盖范围因地而异。使用 Google 地图可能产生费用。",
      "仅在此标签页使用限制为 Maps JavaScript API 的密钥。",
      "无法加载 Google 3D。请检查密钥、限制和网络连接。",
      "建筑模型",
    ],
    hi: [
      "यहाँ Google की फ़ोटो जैसी 3D इमारतें उपलब्ध नहीं हैं। सड़क की तस्वीरों में इमारतें देखें।",
      "3D कवरेज बदल सकता है। Google Maps का शुल्क लग सकता है।",
      "इस टैब में सिर्फ़ Maps JavaScript API की प्रतिबंधित कुंजी इस्तेमाल करें।",
      "Google 3D लोड नहीं हुआ। कुंजी, पाबंदियाँ और कनेक्शन जाँचें।",
      "इमारतों के मॉडल",
    ],
    bn: [
      "এখানে Google-এর বাস্তবসম্মত 3D ভবন নেই। রাস্তার ছবিতে ভবন দেখুন।",
      "3D কভারেজ ভিন্ন হতে পারে। Google Maps ব্যবহারে খরচ হতে পারে।",
      "এই ট্যাবে শুধু Maps JavaScript API-এর জন্য সীমিত কী ব্যবহার করুন।",
      "Google 3D লোড হয়নি। কী, বিধিনিষেধ ও সংযোগ পরীক্ষা করুন।",
      "ভবনের মডেল",
    ],
    id: [
      "Google tidak menyediakan bangunan 3D fotorealistis di sini. Buka foto jalan untuk melihat fasad.",
      "Cakupan 3D bervariasi. Google Maps dapat dikenakan biaya.",
      "Gunakan kunci khusus Maps JavaScript API di tab ini.",
      "Google 3D gagal dimuat. Periksa kunci, batasan, dan koneksi.",
      "Model bangunan",
    ],
  };
  const msg = (i) => copy[language][i];
  const earthURL = (p) => "https://earth.google.com/web/search/" + p.lat + "," + p.lon;
  function link(url, label) {
    return `<a href="${url}" target="_blank" rel="noopener">${label} ${symbol("arrow-up-right", 15)}</a>`;
  }
  function options(place, failed = false) {
    const unsupported = place.country === "TR";
    const hint = unsupported ? msg(0) : failed ? msg(3) : msg(1);
    const setup = localPreview && !unsupported;
    const external = link(earthURL(place), "Google Earth");
    showModal(
      "Google 3D · " + place.name,
      `
      <p role="status">${hint}</p>
      <div class="earth-links">${external}${link("https://developers.google.com/maps/documentation/javascript/3d/coverage", "Google 3D · " + t("map"))}</div>
      ${
        setup
          ? `<form autocomplete="off">
        <p>${msg(2)}</p><code>${location.origin}/*</code>
        <label>Maps JavaScript API key<input type="password" maxlength="128" pattern="[A-Za-z0-9_\\-]{20,128}" autocomplete="off" spellcheck="false" required></label>
        <div class="actions">${link("https://developers.google.com/maps/billing-and-pricing/pricing", "Immersive Maps")}<button class="button primary">${t("apply")}</button></div>
      </form>`
          : `<div class="actions"><button class="button primary" data-action="walk">${symbol("footprints")}${t("walk")}</button></div>`
      }
    `,
      "google-setup",
    );
    const form = modal.querySelector("form");
    if (form)
      form.onsubmit = (e) => {
        e.preventDefault();
        const input = form.querySelector("input");
        sessionKey = input.value.trim();
        input.value = "";
        launch(place, sessionKey);
      };
  }
  function launch(place, key) {
    // A separate document owns the Google renderer, so closing the viewer
    // releases the SDK and allows retries without reloading CityDNA.
    showModal(
      "Google 3D · " + place.name,
      `
      <iframe title="Google 3D · ${place.name}" allow="fullscreen"></iframe>
      <div class="earth-wait" role="status">${t("loading")}</div>
      <div class="earth-controls glass">
        ${airControl("orbit", "play", tr3(9))}
        ${airControl("home", "locate-fixed", t("recenter"))}
        ${link(earthURL(place), "Google Earth")}
      </div>`,
      "earth-dialog",
    );
    const frame = modal.querySelector("iframe");
    const abort = new AbortController();
    const timeout = setTimeout(failed, 25000);
    function dispose() {
      clearTimeout(timeout);
      abort.abort();
      frame.remove();
    }
    function failed() {
      if (!frame.isConnected) return dispose();
      dispose();
      sessionKey = "";
      if (modal.open) options(place, true);
    }
    const send = (data) => frame.contentWindow?.postMessage(data, location.origin);
    function receive(e) {
      if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
      if (e.data === "init") send({ key, language, lat: place.lat, lng: place.lon });
      if (e.data === "failed") failed();
      if (e.data === "ready") {
        clearTimeout(timeout);
        modal.querySelector(".earth-wait")?.remove();
      }
      if (e.data === "playing" || e.data === "paused") {
        const b = modal.querySelector("[data-control=orbit]"),
          on = e.data === "playing";
        b.innerHTML = symbol(on ? "pause" : "play", 19);
        b.title = tr3(on ? 8 : 9);
        b.setAttribute("aria-label", b.title);
      }
    }
    modal.addEventListener("close", dispose, { once: true, signal: abort.signal });
    window.addEventListener("message", receive, { signal: abort.signal });
    modal.querySelectorAll("[data-control]").forEach((b) => (b.onclick = () => send(b.dataset.control)));
    frame.src = "earth.html?v=9";
  }
  function open(place) {
    const key = localPreview
      ? sessionKey
      : location.protocol === "https:" &&
        document.querySelector('meta[name="citydna-maps-js-key"]')?.content.trim();
    if (place.country === "TR" || !key) return options(place);
    launch(place, key);
  }
  return { open, modelLabel: () => msg(4) };
})();
