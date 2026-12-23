// Local vector paths use metres east/south. Three.js uses east/up/south.
// Heights and animated traffic are illustrative, never inputs to the score.
const CityModel = (() => {
  const HALF = 760;
  const span = HALF * 2;

  function* lines(path = "") {
    for (const segment of path.split("M")) {
      if (!segment) continue;
      const coords = segment
        .replace(/Z$/, "")
        .split(" ")
        .map((p) => p.split(",").map(Number));
      if (coords.length >= 2) yield coords;
    }
  }
  function blocks(data, id) {
    let seed = 429;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const list = [];
    for (const points of lines(data.buildings)) {
      if (points.length < 3 || points.some(([x, z]) => Math.max(Math.abs(x), Math.abs(z)) >= HALF)) continue;
      let area = 0,
        x = 0,
        z = 0;
      for (let i = 0; i < points.length; i++) {
        const [u, v] = points[i],
          [s, t] = points[(i + 1) % points.length];
        x += u;
        z += v;
        area += u * t - v * s;
      }
      area = Math.abs(area) * 0.5;
      if (area < 14) continue;
      x /= points.length;
      z /= points.length;
      if (id === "galata" && Math.hypot(x, z) < 13) continue;
      const height =
        area < 50
          ? 5
          : area < 120
            ? 6 + random() * 9
            : 9 + random() * 15 + Math.min(27, area / 85) * random();
      list.push({ points, height: Math.round(height / 3) * 3, variation: random(), x, z });
    }
    return list;
  }

  function paintTerrain(paths, buildings, dark) {
    const sheet = document.createElement("canvas");
    sheet.width = sheet.height = 2048;
    const ctx = sheet.getContext("2d");
    ctx.scale(sheet.width / span, sheet.height / span);
    ctx.translate(HALF, HALF);
    ctx.fillStyle = dark ? "#253856" : "#e6d9c2";
    ctx.fillRect(-HALF, -HALF, span, span);
    ctx.fillStyle = dark ? "#145148" : "#74ac73";
    if (paths.green) ctx.fill(paths.green);
    if (paths.water) {
      const water = ctx.createLinearGradient(-HALF, -HALF, HALF, HALF);
      water.addColorStop(0, dark ? "#104171" : "#52c9cd");
      water.addColorStop(1, dark ? "#051c41" : "#057ba5");
      ctx.fillStyle = water;
      ctx.fill(paths.water);
      ctx.save();
      ctx.clip(paths.water);
      ctx.strokeStyle = dark ? "#387baa" : "#8ceae4";
      ctx.lineWidth = 7;
      ctx.stroke(paths.water);
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = dark ? "#80dbff75" : "#ffffffaa";
      ctx.beginPath();
      for (let i = 0; i < 15500; i++) {
        const x = ((i * 137.505) % span) - HALF,
          z = ((((Math.sin(i * 5.73) * 46547.73) % 1) + 1) % 1) * span - HALF;
        ctx.moveTo(x, z);
        ctx.lineTo(x + 2 + (i % 6), z - 0.55);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.lineJoin = ctx.lineCap = "round";
    for (const [key, w] of [
      ["paths", 1.3],
      ["streets", 5],
      ["main", 10],
    ]) {
      if (!paths[key]) continue;
      if (dark && key !== "paths") {
        ctx.save();
        ctx.strokeStyle = key === "main" ? "#ffad4360" : "#ff8b4329";
        ctx.lineWidth = w * 2.7;
        ctx.stroke(paths[key]);
        ctx.restore();
      }
      ctx.strokeStyle = dark ? "#101e31" : "#bcac94";
      ctx.lineWidth = w + 1.6;
      ctx.stroke(paths[key]);
      ctx.strokeStyle = dark ? (key === "main" ? "#f09746" : "#936541") : "#fcf1da";
      ctx.lineWidth = w;
      ctx.stroke(paths[key]);
      if (dark && key !== "paths") {
        ctx.strokeStyle = key === "main" ? "#fff0b4" : "#ffd08d";
        ctx.lineWidth = key === "main" ? 3.5 : 1.55;
        ctx.stroke(paths[key]);
      }
    }
    // Project the silhouettes onto the ground for a soft contact shadow.
    ctx.save();
    ctx.fillStyle = dark ? "#03091e88" : "#43332044";
    ctx.beginPath();
    for (const { points, height } of buildings) {
      const offset = height * 0.55;
      const [x, z] = points[0];
      ctx.moveTo(x + offset, z - offset * 0.62);
      for (const [u, v] of points) ctx.lineTo(u + offset, v - offset * 0.62);
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
    if (paths.green) {
      // Sample the painted parks, leaving the water, streets and roofs clear.
      const pixels = ctx.getImageData(0, 0, sheet.width, sheet.height).data;
      for (let i = 0; i < 33000; i++) {
        const x = (i * 381.963) % span,
          z = ((((Math.cos(i * 4.73) * 3456.7) % 1) + 1) % 1) * span;
        const pixel =
          (Math.floor((x * sheet.width) / span) + Math.floor((z * sheet.height) / span) * sheet.width) * 4;
        if (
          pixels[pixel] !== (dark ? 20 : 116) ||
          pixels[pixel + 1] !== (dark ? 81 : 172) ||
          pixels[pixel + 2] !== (dark ? 72 : 115)
        )
          continue;
        const r = 3 + (i % 5);
        for (const [delta, c] of [
          [2, dark ? "#102f32" : "#42855d"],
          [-1, dark ? "#267065" : "#8abd62"],
        ]) {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(x - HALF + delta, z - HALF, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    if (paths.buildings) {
      ctx.strokeStyle = dark ? "#09101e88" : "#50312c35";
      ctx.lineWidth = 4;
      ctx.stroke(paths.buildings);
    }
    return sheet;
  }
  function structure(buildings, id, night) {
    const { Vector2, ShapeUtils, BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial, DoubleSide } =
      THREE;
    const vertices = [],
      facets = [];
    function point(p, y, u, v, shade, kind) {
      vertices.push(p[0], y, p[1]);
      facets.push(u, v, shade, kind);
    }
    function walls(points, bottom, height, variation, radius = 1) {
      for (let i = 0; i < points.length; i++) {
        const a = points[i],
          b = points[(i + 1) % points.length],
          dx = b[0] - a[0],
          dz = b[1] - a[1];
        const len = Math.hypot(dx, dz);
        if (len < 0.1) continue;
        const shade = 0.48 + 0.45 * Math.abs((dx * 0.6 + dz * 0.8) / len) + 0.07 * variation;
        const u = Math.max(1, Math.round(len / 3.5)),
          v = (height - bottom) / 3.2;
        const c = radius === 1 ? b : b.map((n) => n * radius),
          d = radius === 1 ? a : a.map((n) => n * radius);
        const kind = variation;
        point(a, bottom, 0, 0, shade, kind);
        point(b, bottom, u, 0, shade, kind);
        point(c, height, u, v, shade, kind);
        point(a, bottom, 0, 0, shade, kind);
        point(c, height, u, v, shade, kind);
        point(d, height, 0, v, shade, kind);
      }
    }
    for (const { points, height, variation } of buildings) {
      const triangles = ShapeUtils.triangulateShape(
        points.map(([x, z]) => new Vector2(x, z)),
        [],
      );
      for (const tri of triangles)
        for (const j of tri) {
          point(points[j], height, 0, 0, variation, 2);
        }
      walls(points, 0, height, variation);
    }
    if (id === "galata") {
      // An illustrated landmark at the sample centre.
      const ring = (r) =>
        Array.from({ length: 36 }, (_, i) => [
          r * Math.sin((i * Math.PI) / 18),
          r * Math.cos((i * Math.PI) / 18),
        ]);
      for (const [y, h, r, r2] of [
        [0, 42, 10, 9],
        [42, 47, 9, 12],
        [47, 50, 12, 12],
        [50, 60, 10, 10],
        [60, 62, 11, 12],
        [62, 84, 12, 0.8],
        [84, 89, 0.8, 0.2],
      ]) {
        walls(ring(r), y, h, h >= 84 ? 1.5 : 0.7, r2 / r);
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    geometry.setAttribute("facade", new Float32BufferAttribute(facets, 4));
    return new Mesh(
      geometry,
      new ShaderMaterial({
        uniforms: { night },
        side: DoubleSide,
        vertexShader: `
        attribute vec4 facade;
        varying vec4 f;
        varying float altitude;
        void main(){
          f=facade;
          altitude=position.y;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
        fragmentShader: `
        varying vec4 f;
        varying float altitude;
        uniform float night;
        float random(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.545);}
        void main(){
          vec3 day;vec3 dark;
          if(f.w>1.8){
            day=mix(vec3(.84,.47,.29),vec3(1.,.79,.56),f.z*1.6);
            if(f.z>.44) day=mix(vec3(.71,.71,.67),vec3(1.,.96,.89),f.z);
            dark=mix(vec3(.125,.22,.37),vec3(.42,.58,.75),f.z);
          }else{
            float shading=f.z*(.66+.34*smoothstep(0.,13.,altitude));
            day=mix(vec3(.91,.82,.71),vec3(1.,.97,.91),f.w)*shading;
            dark=mix(vec3(.085,.15,.28),vec3(.21,.33,.51),f.w)*shading;
            vec2 pane=abs(fract(f.xy)-.5);
            float windowMask=1.-smoothstep(.22,.31,max(pane.x,pane.y));
            float detail=1.-smoothstep(.46,1.05,max(fwidth(f.x),fwidth(f.y)));
            float lit=step(.38,random(floor(f.xy)+floor(f.w*93.)));
            day=mix(day,vec3(.21,.29,.34)*f.z,windowMask*detail*.82);
            dark+=vec3(.30,.135,.04)*(1.-smoothstep(0.,8.,altitude));dark+=windowMask*(.72+.42*detail)*lit*vec3(1.,.76,.39);
            if(altitude>45. && f.w<1.)dark+=vec3(.88,.52,.24)*shading; if(f.w>1.){day=vec3(.28,.34,.41)*shading;dark=vec3(.33,.51,.73)*shading;}
          }
          gl_FragColor=vec4(mix(day,dark,night),1.);
        }`,
      }),
    );
  }

  function traffic(data, night) {
    const roads = [];
    for (const key of ["main", "streets"]) {
      for (const points of lines(data[key])) {
        const distances = [0];
        let length = 0;
        for (let i = 1; i < points.length; i++) {
          length += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
          distances.push(length);
        }
        if (length > 100 && points.some(([x, z]) => Math.max(Math.abs(x), Math.abs(z)) < HALF)) {
          roads.push({ points, distances, length });
        }
      }
      if (roads.length > 94) break;
    }
    const count = Math.min(120, roads.length);
    const pos = new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3);
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", pos);
    const material = new THREE.ShaderMaterial({
      uniforms: { night },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `uniform float night;void main(){if(position.y<0.){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;return;}vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(12000./-p.z,3.,22.)*(.6+night*.55);}`,
      fragmentShader: `void main(){float r=distance(gl_PointCoord,vec2(.5));gl_FragColor=vec4(1.,.92,.72,pow(max(0.,1.-r*2.),2.));}`,
    });
    const dots = new THREE.Points(geom, material);
    dots.frustumCulled = false;
    const update = (time) => {
      for (let i = 0; i < count; i++) {
        const { points, distances, length } = roads[i];
        const distance = (i * 43.3 + time * (8 + (i % 10))) % length;
        let j = 1;
        while (distances[j] < distance) j++;
        const f = (distance - distances[j - 1]) / (distances[j] - distances[j - 1] || 1);
        const x = points[j - 1][0] * (1 - f) + points[j][0] * f,
          z = points[j - 1][1] * (1 - f) + points[j][1] * f;
        pos.setXYZ(i, x, Math.max(Math.abs(x), Math.abs(z)) > HALF ? -3000 : 2, z);
      }
      pos.needsUpdate = true;
    };
    return { dots, update };
  }

  function build(renderer, root, data, id, preview, nightValue) {
    const { Scene, PerspectiveCamera, ShaderMaterial, Group, Mesh, PlaneGeometry } = THREE;
    const scene = new Scene(),
      city = new Group(),
      camera = new PerspectiveCamera(35, 1, 16, 45000);
    scene.add(city);
    const night = { value: nightValue };
    const buildings = blocks(data, id);
    const paths = pathsFor(id, data);
    const textures = [false, true].map((dark) => {
      const tex = new THREE.CanvasTexture(paintTerrain(paths, buildings, dark));
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      return tex;
    });
    const ground = new Mesh(
      new PlaneGeometry(span, span),
      new ShaderMaterial({
        uniforms: { sun: { value: textures[0] }, moon: { value: textures[1] }, night },
        vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;uniform float night;uniform sampler2D sun,moon;
        void main(){gl_FragColor=mix(texture2D(sun,v),texture2D(moon,v),night);}`,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    city.add(ground);
    const town = structure(buildings, id, night);
    city.add(town);
    const cars = traffic(data, night);
    city.add(cars.dots);
    const resize = () => {
      const w = root.clientWidth,
        h = root.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.clearViewOffset();
      if (preview) camera.setViewOffset(w, h, -w * (w > 640 ? 0.2 : 0.09), h * 0.06, w, h);
      else if (w > h) camera.setViewOffset(w, h, 0, h * 0.065, w, h);
      camera.updateProjectionMatrix();
    };
    function draw(s) {
      night.value = s.night;
      town.scale.y = s.growth;
      cars.update(s.time);
      const distance = (preview ? 2190 : Math.max(3110, 3650 / camera.aspect)) / s.zoom;
      const cos = Math.cos(s.pitch);
      camera.position.set(
        s.x + distance * cos * Math.sin(s.angle),
        distance * Math.sin(s.pitch),
        s.z + distance * cos * Math.cos(s.angle),
      );
      camera.lookAt(s.x, 0, s.z);
      renderer.render(scene, camera);
    }
    function focus(x, y) {
      const hit = new THREE.Vector3(x, y, 0.5).unproject(camera);
      const dir = hit.sub(camera.position).normalize();
      if (dir.y > -0.01) return null;
      const p = camera.position.clone().addScaledVector(dir, -camera.position.y / dir.y);
      return Math.max(Math.abs(p.x), Math.abs(p.z)) < HALF ? p : null;
    }
    return {
      resize,
      draw,
      focus,
      dispose() {
        scene.traverse((obj) => {
          obj.geometry?.dispose();
          obj.material?.dispose();
        });
        textures.forEach((t) => t.dispose());
        renderer.dispose();
        renderer.forceContextLoss();
      },
    };
  }

  return { build };
})();
