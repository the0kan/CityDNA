// MapLibre custom layer. Geometry is measured in metres east, south and up.
// The roof pass projects the current aerial frame onto the footprints. No
// imagery leaves the GPU or gets written into the offline city catalogue.
function skylineLayer(map, buildings = false) {
  const vs = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 point;
    layout(location=1) in vec4 detail;
    uniform mat4 matrix;
    out vec4 v;
    out vec3 source;
    void main(){
      gl_Position=matrix*vec4(point,1.);
      vec4 ground=detail.w>3.5?matrix*vec4(point.xy+detail.xy,0.,1.):matrix*vec4(point.xy,detail.z,1.);
      source=ground.xyw;
      v=detail;
    }`;
  const fs = `#version 300 es
    precision highp float;
    uniform sampler2D aerial;
    uniform float density;
    in vec4 v;
    in vec3 source;
    out vec4 fragColor;
    void main(){
      vec2 uv=source.xy/source.z*.5+.5;
      float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
      float coverage=density*smoothstep(-.02,.04,edge);
      vec3 photo=texture(aerial,clamp(uv,vec2(.002),vec2(.998))).rgb;
      vec3 color;
      if(v.w>3.5){
        // Blend the neighbouring water into the flat image of the road
        // directly under the suspended deck, keeping the photographed wake.
        color=photo;
        coverage=1.-smoothstep(.65,1.,abs(v.z));
      }else if(v.w>2.){
        // Solid geometry for bridges, domes, and towers.
        color=v.xyz;
        coverage=1.;
      }else if(v.w<0.){
        color=photo*1.04+vec3(.025,.013,.008);
      }else{
        vec2 cell=abs(fract(v.xy)-.5);
        float win=1.-smoothstep(.18,.26,max(cell.x,cell.y*.74));
        float pane=fract(sin(dot(floor(v.xy),vec2(65.32,88.19))+v.w*37.)*453.82);
        float row=smoothstep(.43,.5,cell.y);
        float fade=1.-smoothstep(.3,1.3,max(fwidth(v.x),fwidth(v.y)));
        float warmth=fract(v.w*118.372);
        color=mix(vec3(.84,.80,.72),vec3(.97,.80,.63),warmth);
        color*=v.w*(.45+.55*smoothstep(-.25,3.,v.y));
        color=mix(color,vec3(.16,.23,.30)*v.w+pane*.24,win*fade*.91);
        color+=row*.085*fade;
        color=mix(color,photo,.29);
        color+=.025*fade*step(.91,fract(v.x));
      }
      if(coverage<.01)discard;
      fragColor=vec4(color*coverage,coverage);
    }`;
  const merc = (p) => maplibregl.MercatorCoordinate.fromLngLat(p);
  let program,
    vao,
    vbo,
    frame,
    framebuffer,
    projection,
    density,
    vertexCount = 0,
    base,
    scale;
  let width = 0,
    height = 0,
    timer,
    last,
    closed = false;
  const attributes = 7;
  function makeCity() {
    const center = map.getCenter(),
      zoom = map.getZoom();
    last = { center, zoom, bearing: map.getBearing(), pitch: map.getPitch() };
    base = merc(center);
    scale = base.meterInMercatorCoordinateUnits();
    const local = (ll) => {
      const c = merc(ll);
      return [(c.x - base.x) / scale, (c.y - base.y) / scale];
    };
    const flat = [];
    function solid(a, b, c, rgb, f = 1) {
      for (const p of [a, b, c]) flat.push(...p, rgb[0] * f, rgb[1] * f, rgb[2] * f, 3);
    }
    function quad(a, b, c, d, col, shade) {
      solid(a, b, c, col, shade);
      solid(a, c, d, col, shade);
    }
    function bridge(from, to, deck, top, span) {
      const [x, y] = local(from),
        [u, v] = local(to),
        len = Math.hypot(u - x, v - y);
      const cs = (u - x) / len,
        sn = (v - y) / len;
      const at = (t, w, h) => [x + t * cs - w * sn, y + t * sn + w * cs, h];
      const steel = [0.84, 0.85, 0.82],
        edge = [0.34, 0.4, 0.44],
        road = [0.335, 0.36, 0.38];
      function box(l, r, a, b, h, H, col) {
        const p = at(l, a, h),
          q = at(r, a, h),
          s = at(r, b, h),
          t = at(l, b, h);
        const P = at(l, a, H),
          Q = at(r, a, H),
          S = at(r, b, H),
          T = at(l, b, H);
        quad(P, Q, S, T, col, 1);
        quad(p, q, Q, P, col, 0.62);
        quad(q, s, S, Q, col, 0.9);
        quad(s, t, T, S, col, 0.84);
        quad(t, p, P, T, col, 0.58);
      }
      const inset = (len - span) / 2 + 12;
      for (const side of [-1, 1]) {
        // Coordinates in the secondary attribute offset the projected sample
        // laterally, away from the aerial image of the deck.
        const patch = (t, w) =>
          flat.push(...at(t, side * w, 1.5), -sn * side * 43, cs * side * 43, w / 41, 4);
        patch(inset, 0);
        patch(len - inset, 0);
        patch(len - inset, 41);
        patch(inset, 0);
        patch(len - inset, 41);
        patch(inset, 41);
      }
      box(0, len, -17, 17, deck - 4, deck, road);
      box(0, len, -1, 1, deck, deck + 1, steel);
      for (const side of [-1, 1]) {
        const w = side * 17;
        box(0, len, w - 1, w + 1, deck - 3, deck + 2, steel);
        for (let t = 0; t < len; t += 18) {
          for (let k = 1; k < 3; k++) {
            const a = k * side * 5.45;
            quad(
              at(t, a, deck + 0.18),
              at(t + 6, a, deck + 0.18),
              at(t + 6, a + 0.45, deck + 0.18),
              at(t, a + 0.45, deck + 0.18),
              steel,
              1,
            );
          }
          if (t % 36 === 0) {
            const lane = side * (4 + (Math.round(t / 36) % 3) * 5);
            box(t, t + 5, lane - 1, lane + 1, deck + 0.1, deck + 1.6, t % 72 === 0 ? steel : edge);
          }
        }
        const margin = (len - span) / 2;
        for (const t of [margin, len - margin]) {
          box(t - 6, t + 6, w - 4, w + 4, 0, top, steel);
          box(t - 9, t + 9, w - 6, w + 6, 0, deck - 5, edge);
          if (side === 1) {
            for (const z of [deck + 12, top - 12]) box(t - 4, t + 4, -17, 17, z, z + 6, steel);
          }
        }
        const curve = (t) =>
          t < margin
            ? deck + ((top - deck) * t) / margin
            : t > len - margin
              ? deck + ((top - deck) * (len - t)) / margin
              : deck + 9 + (top - deck - 9) * Math.pow((t - len / 2) / (span * 0.5), 2);
        for (let i = 0; i < 136; i++) {
          const a = (len * i) / 136,
            b = (len * (i + 1)) / 136;
          const h = curve(a),
            H = curve(b);
          quad(at(a, w, h - 1.35), at(b, w, H - 1.35), at(b, w, H + 1.35), at(a, w, h + 1.35), steel, 1);
          quad(at(a, w - 1, h), at(b, w - 1, H), at(b, w + 1, H), at(a, w + 1, h), steel, 1);
          if (i % 2 === 0) box(a - 0.48, a + 0.48, w - 0.5, w + 0.5, deck, h, steel);
        }
      }
    }
    function tower(loc, profile) {
      const [x, y] = local(loc),
        baseZ = map.queryTerrainElevation(loc) || 0;
      const point = (angle, z, r) => [x + Math.cos(angle) * r, y + Math.sin(angle) * r, baseZ + z];
      const stone = [0.89, 0.79, 0.64],
        roof = [0.29, 0.34, 0.36],
        gold = [1, 0.72, 0.26],
        trim = [0.59, 0.48, 0.37];
      profile.forEach(([z, r, Z, R, kind]) => {
        for (let i = 0; i < 48; i++) {
          const a = (i * Math.PI) / 24,
            b = ((i + 1) * Math.PI) / 24;
          const col =
            kind === 2
              ? roof
              : kind === 3
                ? gold
                : kind === 4
                  ? trim
                  : kind === 1 && i % 3 === 0
                    ? roof
                    : stone;
          quad(
            point(a, z, r),
            point(b, z, r),
            point(b, Z, R),
            point(a, Z, R),
            col,
            0.71 + 0.29 * Math.cos(a - 2.2) + (kind === 2 ? 0.06 * (i % 2) : 0),
          );
        }
      });
    }
    const istanbul = Math.abs(center.lng - 29) < 0.27 && Math.abs(center.lat - 41.05) < 0.19;
    if (istanbul && zoom > 11.8) {
      bridge([29.028665, 41.050983], [29.04011, 41.039995], 68, 165, 1074);
      bridge([29.05427, 41.090986], [29.06806, 41.09161], 68, 169, 1090);
      if (buildings) {
        tower(
          [28.974212, 41.025635],
          [
            [-4, 9, 10, 8.7],
            [10, 8.7, 10.6, 8.7, 4],
            [10.6, 8.7, 16, 8.5],
            [16, 8.5, 17.4, 8.5, 1],
            [17.4, 8.5, 24, 8.4],
            [24, 8.4, 25.9, 8.4, 1],
            [25.9, 8.4, 31, 8.3],
            [31, 8.3, 31.7, 8.5, 4],
            [31.7, 8.5, 34, 8.3],
            [34, 8.3, 36.5, 8.3, 1],
            [36.5, 8.3, 40, 8.3],
            [40, 8.3, 43, 8.3, 1],
            [43, 8.3, 45.4, 8.5],
            [45.4, 8.5, 46.8, 10, 4],
            [46.8, 10, 47.3, 10],
            [47.3, 10, 48.5, 10, 1],
            [47.3, 8.4, 49, 8.4, 4],
            [49, 8.4, 53, 8.4, 1],
            [53, 8.4, 54.2, 8.4],
            [54.2, 8.4, 55, 9, 4],
            [55, 9, 67, 0.4, 2],
            [67, 0.5, 69, 0.15, 3],
          ],
        );
        const maiden = [29.00412, 41.02112];
        // The lighthouse rises from a low masonry enclosure on the islet.
        const [x, y] = local(maiden),
          z = map.queryTerrainElevation(maiden) || 0;
        const basePt = (u, v, h) => [x + u * 0.88 - v * 0.475, y + u * 0.475 + v * 0.88, z + h];
        for (const side of [-1, 1]) {
          const column = side * 9;
          quad(
            basePt(-9, column, 0),
            basePt(12, column, 0),
            basePt(12, column, 5),
            basePt(-9, column, 5),
            [0.86, 0.8, 0.71],
            side > 0 ? 1 : 0.74,
          );
          quad(
            basePt(-9, column, 5),
            basePt(12, column, 5),
            basePt(12, side * 5, 7),
            basePt(-9, side * 5, 7),
            [0.44, 0.38, 0.32],
            1,
          );
          const end = side > 0 ? 12 : -9;
          quad(
            basePt(end, -9, 0),
            basePt(end, 9, 0),
            basePt(end, 9, 5),
            basePt(end, -9, 5),
            [0.74, 0.65, 0.56],
            0.95,
          );
          quad(
            basePt(end, -9, 5),
            basePt(end, 9, 5),
            basePt(end - side * 4, 5, 7),
            basePt(end - side * 4, -5, 7),
            [0.37, 0.32, 0.28],
            1,
          );
        }
        tower(maiden, [
          [0, 5, 14, 4],
          [14, 4, 16, 6],
          [16, 5, 20, 5, 1],
          [20, 5, 23, 2, 2],
          [23, 2, 26, 0.1, 3],
        ]);
      }
    }
    if (buildings && zoom >= 15.0 && map.getLayer("footprints")) {
      const features = map.queryRenderedFeatures({ layers: ["footprints"] });
      const visited = new Set(),
        near = [];
      const mx = 111320 * Math.cos((center.lat * Math.PI) / 180);
      // A vector tile can group thousands of unrelated houses in one feature.
      // Choose individual polygons near the camera target, independent of tile order.
      for (const f of features) {
        if (f.properties.hide_3d) continue;
        const geom = f.geometry;
        for (const poly of geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates) {
          const ring = poly[0];
          if (!ring || ring.length < 4 || ring.length > 380) continue;
          const [lng, lat] = ring[0];
          const d = ((lng - center.lng) * mx) ** 2 + ((lat - center.lat) * 111320) ** 2;
          if (d < 2100 ** 2) near.push({ d, poly, f });
        }
      }
      near.sort((a, b) => a.d - b.d);
      const radius = Math.sqrt(near[Math.min(4800, near.length - 1)]?.d || 1);
      for (const { d, poly, f } of near.slice(0, 4800)) {
        const ring = poly[0],
          [lng, lat] = ring[0];
        const key = lng + "@" + lat;
        if (visited.has(key)) continue;
        visited.add(key);
        if (istanbul && Math.hypot((lng - 28.974212) * 84000, (lat - 41.025635) * 111000) < 14) continue;
        const arr = [],
          holes = [];
        for (const boundary of poly) {
          if (arr.length) holes.push(arr.length / 2);
          for (let i = 0; i < boundary.length - 1; i++) {
            const p = local(boundary[i]);
            arr.push(p[0], p[1]);
          }
        }
        const h = map.queryTerrainElevation(ring[0]) || 0;
        const floor = h + Number(f.properties.render_min_height || 0);
        const height = Number(f.properties.render_height) || 5;
        const fade = Math.min(1, (1 - Math.sqrt(d) / radius) * 4);
        const top = h + (height <= 5 && istanbul ? 12 : height) * fade;
        if (top <= floor) continue;
        const tris = earcut.default(arr, holes);
        for (const i of tris) flat.push(arr[2 * i], arr[2 * i + 1], top, 0, 0, h, -1);
        for (let i = 0; i < ring.length - 1; i++) {
          const j = (i + 1) % (ring.length - 1);
          const x = arr[2 * i],
            y = arr[2 * i + 1],
            X = arr[2 * j],
            Y = arr[2 * j + 1],
            dx = X - x,
            dy = Y - y;
          const len = Math.hypot(dx, dy);
          if (len < 0.1) continue;
          const light =
            0.57 +
            0.39 * Math.max(0, (dx * 0.75 + dy * 0.66) / len) +
            0.07 * Math.abs(Math.sin(lng * 34000 + lat * 18000));
          const cols = Math.max(1, Math.round(len / 3.25)),
            rows = Math.max(1, Math.round((top - floor) / 3.2));
          const bot = floor === h ? floor - 5 : floor;
          function wall(u, v, z, a, b) {
            flat.push(u, v, z, a, b, h, light);
          }
          const low = (bot - floor) / 3.2;
          wall(x, y, bot, 0, low);
          wall(X, Y, bot, cols, low);
          wall(X, Y, top, cols, rows);
          wall(x, y, bot, 0, low);
          wall(X, Y, top, cols, rows);
          wall(x, y, top, 0, rows);
        }
      }
    }
    return new Float32Array(flat);
  }
  let pending;
  function rebuild() {
    timer = 0;
    if (closed || !map.getLayer("footprints")) return;
    pending = makeCity();
    map.triggerRepaint();
  }
  function queue() {
    if (!timer && !closed) timer = setTimeout(rebuild, 320);
  }
  function change() {
    if (
      !last ||
      last.zoom >= 15 !== map.getZoom() >= 15 ||
      Math.abs(last.zoom - map.getZoom()) > 0.36 ||
      last.center.distanceTo(map.getCenter()) >
        (map.getZoom() < 15 ? 1500 : 290 / Math.max(1, Math.pow(2, map.getZoom() - 16))) ||
      Math.abs(last.bearing - map.getBearing()) > 22
    )
      queue();
  }
  function data(e) {
    if (map.getZoom() >= 15 && e.isSourceLoaded && (e.sourceId === "elev" || e.sourceId === "open")) queue();
  }
  function shader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  return {
    id: "aerial-architecture",
    type: "custom",
    renderingMode: "3d",
    onAdd(_, gl) {
      program = gl.createProgram();
      for (const [type, source] of [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, fs],
      ]) {
        const s = shader(gl, type, source);
        gl.attachShader(program, s);
        gl.deleteShader(s);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      projection = gl.getUniformLocation(program, "matrix");
      density = gl.getUniformLocation(program, "density");
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, attributes * 4, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, attributes * 4, 12);
      gl.bindVertexArray(null);
      frame = gl.createTexture();
      framebuffer = gl.createFramebuffer();
      map.on("move", change);
      map.on("sourcedata", data);
      queue();
    },
    render(gl, args) {
      if (pending) {
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, pending, gl.STATIC_DRAW);
        vertexCount = pending.length / attributes;
        pending = null;
      }
      if (!vertexCount) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, frame);
      if (width !== gl.drawingBufferWidth || height !== gl.drawingBufferHeight) {
        width = gl.drawingBufferWidth;
        height = gl.drawingBufferHeight;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
          gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
        for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
          gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
      }
      const target = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, frame, 0);
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, target);
      const a = args.defaultProjectionData.mainMatrix,
        m = new Float32Array(16);
      for (let i = 0; i < 12; i++) m[i] = a[i] * scale;
      for (let i = 0; i < 4; i++) m[12 + i] = a[i] * base.x + a[4 + i] * base.y + a[12 + i];
      gl.useProgram(program);
      gl.uniformMatrix4fv(projection, false, m);
      gl.uniform1f(density, Math.max(0, Math.min(1, (map.getZoom() - 15) * 1.12)));
      gl.bindVertexArray(vao);
      gl.disable(gl.CULL_FACE);
      gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
      gl.bindVertexArray(null);
    },
    onRemove(_, gl) {
      closed = true;
      clearTimeout(timer);
      map.off("move", change);
      map.off("sourcedata", data);
      gl.deleteTexture(frame);
      gl.deleteFramebuffer(framebuffer);
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(vbo);
      gl.deleteProgram(program);
    },
  };
}
