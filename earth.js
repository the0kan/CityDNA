// Standalone Google scene. Only the embedding CityDNA page can initialise it.
(() => {
  if (window.parent === window || location.protocol === "file:") return;
  const report = (state) => parent.postMessage(state, location.origin);
  let map,
    home,
    playing = false,
    started = false;
  const failed = () => report("failed");
  window.gm_authFailure = failed;
  function stop() {
    if (!playing) return;
    playing = false;
    map.stopCameraAnimation();
    report("paused");
  }
  async function init({ key, language, lat, lng }) {
    started = true;
    document.documentElement.lang = language;
    const script = document.createElement("script");
    const params = new URLSearchParams({
      key,
      v: "beta",
      loading: "async",
      libraries: "maps3d",
      language,
      callback: "startFlight",
    });
    script.src = "https://maps.googleapis.com/maps/api/js?" + params;
    script.onerror = failed;
    window.startFlight = async () => {
      try {
        const { Map3DElement } = await google.maps.importLibrary("maps3d");
        home = {
          center: { lat, lng, altitude: 0 },
          range: innerWidth < 600 ? 720 : 495,
          tilt: 63,
          heading: 32,
        };
        map = new Map3DElement({ ...home, mode: "SATELLITE" });
        map.addEventListener("gmp-error", failed);
        map.addEventListener("gmp-animationend", () => {
          playing = false;
          report("paused");
        });
        for (const type of ["pointerdown", "wheel", "keydown"])
          map.addEventListener(type, stop, { capture: true, passive: true });
        document.body.append(map);
        // The SDK is ready for interaction. Tile streaming may continue for
        // the whole flight, so never require all tiles to settle to keep it open.
        report("ready");
      } catch {
        failed();
      }
    };
    document.head.append(script);
  }
  window.addEventListener("message", (e) => {
    if (e.origin !== location.origin || e.source !== parent) return;
    if (!started && e.data?.key) return init(e.data);
    if (!map) return;
    if (e.data === "home") {
      stop();
      Object.assign(map, home);
    }
    if (e.data === "orbit") {
      if (playing) return stop();
      playing = true;
      report("playing");
      const { center, range, heading, tilt } = map;
      map.flyCameraAround({
        camera: { center, range, heading, tilt },
        durationMillis: 90000,
        repeatCount: 1,
      });
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  report("init");
})();
