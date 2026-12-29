/* Mesin gambar yang dipakai dua adegan: kartu pembuka (kereta.js) dan perjalanan karier (perjalanan.js).
   Semuanya digambar GPU lewat WebGL2. Tanpa WebGL2, gambar yang sama dibuat dengan kanvas 2D. */
export const Mesin = (function () {
  'use strict';

  const jepit = (a, b, x) => Math.max(a, Math.min(b, x));
  const sisa = (x, n) => ((x % n) + n) % n;
  const warna = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const campur = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const halus = (t) => t * t * (3 - 2 * t);

  const VERTEKS = `#version 300 es
in vec2 a; uniform vec4 kotak, petak, lentur, pusat; uniform float mampat; uniform vec2 layar, arah; out vec2 uv, di;
void main(){ di = a; uv = petak.xy + a * petak.zw; vec2 r = (a - .5) * kotak.zw;
  /* Badan dan kepala orang bisa menoleh dan melengkung: bagian tengahnya bergeser, tepinya tetap (xy),
     sisi atasnya melengkung (z), dan sisi bawahnya, seperti ujung toga, tertinggal (w) */
  if (pusat.z > 0.) { vec2 d = clamp((a - pusat.xy) * pusat.zw, -1., 1.), b = (1. - d * d) * (1. - d * d); float v = a.y - pusat.y;
    if (v > 0.) r.y -= v * kotak.w * mampat;
    r += lentur.xy * b.x * b.y; r.x += v * v * (v < 0. ? lentur.z : lentur.w); }
  vec2 p = (kotak.xy + kotak.zw * .5 + vec2(r.x * arah.x - r.y * arah.y, r.x * arah.y + r.y * arah.x)) / layar;
  gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0, 1); }`;

  const FRAGMEN = `#version 300 es
precision highp float;
in vec2 uv, di; out vec4 o;
uniform int jenis; uniform sampler2D gambar, kaca; uniform vec3 celup, s[3], pantul[2]; uniform vec4 polos; uniform vec3 batas;
uniform float pudar, terang, pekat, lewat, siang; uniform vec2 ukur;
float acak(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ombak(float x){ float i = floor(x), f = fract(x); return mix(fract(sin(i * 127.1) * 43758.5453), fract(sin((i + 1.) * 127.1) * 43758.5453), f * f * (3. - 2. * f)); }
void main(){
  if (jenis == 1) { float y = di.y;
    vec3 c = y < batas.y ? mix(s[0], s[1], clamp((y - batas.x) / (batas.y - batas.x), 0., 1.)) : mix(s[1], s[2], clamp((y - batas.y) / (batas.z - batas.y), 0., 1.));
    o = vec4(c + (acak(gl_FragCoord.xy) - .5) / 255., 1) * pudar; return; }
  if (jenis == 2) { o = vec4(polos.rgb, 1); return; }
  if (jenis == 3) { vec2 p = di * ukur; float t = ukur.y / 3.;
    float y = .5 * (tanh((p.y - t) / t * 1.7) - tanh((p.y - 2. * t) / t * 1.7)), x = (.5 + .5 * tanh(min((p.x - t) / t * 1.7, 5.))) * (.5 + .5 * tanh(min((ukur.x - p.x - t) / t * 1.7, 5.)));
    float a = polos.a * y * x; o = vec4(polos.rgb * a, a); return; }
  if (jenis == 5) { float d = length(di - .5) * 2., a = polos.a * pow(max(0., 1. - d), 2.) ; o = vec4(polos.rgb * a, a * pudar); return; }
  vec4 c = texture(gambar, uv, -.35);
  if (jenis == 4) {
    /* Badan kereta: bayangan pohon lewat di atasnya, dan pemandangan memantul di kacanya */
    float x = uv.x * 80. + lewat, g = smoothstep(.5, .9, texture(kaca, uv).a), y = uv.y;
    float teduh = smoothstep(.52, .86, ombak((x + y * 5.) * .16) * .72 + ombak((x + y * 3.) * .53) * .28);
    c.rgb *= 1. - teduh * .15 * siang;
    float puncak = .43 - .16 * ombak(x * .21) - .07 * ombak(x * .83) - .03 * ombak(x * 2.9);
    vec3 r = mix(pantul[0], pantul[1], smoothstep(puncak - .012, puncak + .012, y));
    r += .5 * smoothstep(.62, .95, ombak((x - y * 9.) * .37)) * siang;
    c.rgb = mix(c.rgb, r * max(c.a, .62), g * .27); c.a = max(c.a, g * .27);
  }
  vec3 w = c.rgb * celup * terang;
  o = vec4(mix(vec3(dot(w, vec3(.213, .715, .072))), w, pekat), c.a) * pudar;
}`;

  /* Kereta di rel melengkung. Tiap titik layar dicari letaknya di badan kendaraan (balok) atau di tanah,
     lalu diputar mundur mengikuti lengkung rel ke dua gambar terdekat. Dengan begitu lokomotif dan
     tiap gerbong bergerak dan berputar dengan benar di antara dua gambar, tanpa bayangan ganda. */
  const VREL = `#version 300 es
in vec2 a; uniform vec4 kotak; uniform vec2 layar; out vec2 p;
void main(){ p = kotak.xy + a * kotak.zw; vec2 q = p / layar; gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0, 1); }`;
  const FREL = `#version 300 es
precision highp float;
in vec2 p; out vec4 o;
uniform vec4 pandang, pos[4], ruang[2], petak[2]; uniform vec3 mata, bawah[4], atas[4], celup; uniform vec2 arah, putar[2], lembar[2], G; uniform float F, R, campuran, pudar, tanah; uniform sampler2D gA, gB;
vec2 uvKe(int i, vec3 q){
  vec2 c = q.xy - vec2(0, R); q.xy = vec2(c.x * putar[i].x - c.y * putar[i].y, c.x * putar[i].y + c.y * putar[i].x) + vec2(0, R);
  vec3 d = q - mata; float z = dot(d.xy, arah); vec2 s = vec2(1280. + dot(d.xy, vec2(arah.y, -arah.x)) / z * F - G.x, 640. - d.z / z * F + G.y);
  return (s - ruang[i].xy) * ruang[i].zw * petak[i].zw; }
vec4 ambil(int i, vec2 t){
  vec2 m = min(t, petak[i].zw - t); float dalam = clamp(min(m.x, m.y) + .5, 0., 1.); vec2 u = (petak[i].xy + clamp(t, vec2(.5), petak[i].zw - .5)) * lembar[i];
  return (i == 0 ? texture(gA, u, -.35) : texture(gB, u, -.35)) * dalam; }
void main(){
  vec2 s = vec2((p.x - pandang.z) / pandang.w + pandang.x, p.y / pandang.w + pandang.y);
  vec3 d = vec3(arah + vec2(arah.y, -arah.x) * ((s.x - 1280. + G.x) / F), -(s.y - 640. - G.y) / F); float t = 0.;
  if (tanah > .5) { if (d.z > -.002) discard; t = (-.32 - mata.z) / d.z; }
  else { float nilai = 1e9;
    for (int v = 0; v < 4; v++) {
      vec2 q = mata.xy - pos[v].xy, k = pos[v].zw; vec3 O = vec3(q.x * k.x + q.y * k.y, q.y * k.x - q.x * k.y, mata.z), D = vec3(d.x * k.x + d.y * k.y, d.y * k.x - d.x * k.y, d.z);
      vec3 a = (bawah[v] - O) / D, b = (atas[v] - O) / D, n = min(a, b), j = max(a, b); float dekat = max(n.x, max(n.y, n.z)), jauh = min(j.x, min(j.y, j.z)), x = dekat > jauh ? 1e4 + (dekat - jauh) * 100. : dekat;
      if (dekat > 0. && x < nilai) { nilai = x; t = dekat; } }
    if (t <= 0.) discard; }
  vec3 q = mata + d * t; vec4 c = ambil(0, uvKe(0, q)); if (campuran > 0.) c = mix(c, ambil(1, uvKe(1, q)), campuran);
  o = vec4(c.rgb * celup, c.a) * pudar;
}`;

  const muat = (url) =>
    new Promise((ya, tidak) => {
      const i = new Image();
      i.onload = () => ya(i);
      i.onerror = tidak;
      i.src = url;
    });

  function mesinGL(kanvas) {
    const gl = kanvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return null;
    const prog = gl.createProgram();
    for (const [t, k] of [
      [gl.VERTEX_SHADER, VERTEKS],
      [gl.FRAGMENT_SHADER, FRAGMEN],
    ]) {
      const s = gl.createShader(t);
      gl.shaderSource(s, k);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('Adegan memakai kanvas 2D:', gl.getProgramInfoLog(prog));
      return null;
    }
    const rakit = (v, f) => {
      const q = gl.createProgram();
      for (const [t, k] of [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ]) {
        const s = gl.createShader(t);
        gl.shaderSource(s, k);
        gl.compileShader(s);
        gl.attachShader(q, s);
      }
      gl.bindAttribLocation(q, 0, 'a');
      gl.linkProgram(q);
      return q;
    };
    let rel = null,
      W = 0,
      H = 0;
    gl.useProgram(prog);
    const u = {};
    [
      'kotak',
      'petak',
      'layar',
      'arah',
      'jenis',
      'gambar',
      'kaca',
      'celup',
      's',
      'pantul',
      'polos',
      'batas',
      'pudar',
      'terang',
      'pekat',
      'lewat',
      'siang',
      'ukur',
      'lentur',
      'pusat',
      'mampat',
    ].forEach((n) => {
      u[n] = gl.getUniformLocation(prog, n);
    });
    gl.uniform1i(u.gambar, 0);
    gl.uniform1i(u.kaca, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    /* Empat titik pertama untuk kotak biasa, sisanya jaring rapat untuk bagian yang melengkung */
    const titik = [0, 0, 1, 0, 0, 1, 1, 1],
      KOLOM = 10,
      BARIS = 12;
    for (let b = 0; b < BARIS; b++) {
      if (b) titik.push(0, b / BARIS);
      for (let k = 0; k <= KOLOM; k++) titik.push(k / KOLOM, b / BARIS, k / KOLOM, (b + 1) / BARIS);
      titik.push(1, (b + 1) / BARIS);
    }
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(titik), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const tajam = gl.getExtension('EXT_texture_filter_anisotropic'),
      maks = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const PUTIH = [1, 1, 1];
    const kotak = (x, y, w, h, c = 1, s = 0) => {
      gl.uniform2f(u.arah, c, s);
      gl.uniform4f(u.kotak, x, y, w, h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const siapkan = (t, o) => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      const p = o.petak || [0, 1];
      if (p.length > 2) gl.uniform4f(u.petak, p[0], p[1], p[2], p[3]);
      else gl.uniform4f(u.petak, p[0], 0, p[1], 1);
      gl.uniform3fv(u.celup, o.celup || PUTIH);
      gl.uniform1f(u.pudar, o.pudar === undefined ? 1 : o.pudar);
      gl.uniform1f(u.terang, o.terang || 1);
      gl.uniform1f(u.pekat, o.pekat || 1);
    };
    return {
      maks,
      gpu: true,
      async tekstur(img, ulang) {
        let b = img;
        try {
          b = await createImageBitmap(img, { premultiplyAlpha: 'premultiply' });
        } catch (e) {
          /* peramban lama: pakai gambarnya langsung */
        }
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, ulang ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (tajam) gl.texParameterf(gl.TEXTURE_2D, tajam.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        if (b.close) b.close();
        return t;
      },
      buang(t) {
        gl.deleteTexture(t);
      },
      rata() {},
      mulai(w, h) {
        W = w;
        H = h;
        gl.viewport(0, 0, kanvas.width, kanvas.height);
        gl.uniform2f(u.layar, w, h);
      },
      langit(w, h, tiga, batas, celup, pudar = 1) {
        gl.uniform1i(u.jenis, 1);
        gl.uniform1f(u.pudar, pudar);
        gl.uniform3fv(u.s, tiga.flat());
        gl.uniform3fv(u.batas, batas);
        kotak(0, 0, w, h);
      },
      blok(x, y, w, h, c) {
        gl.uniform1i(u.jenis, 2);
        gl.uniform4f(u.polos, c[0], c[1], c[2], 1);
        kotak(x, y, w, h);
      },
      bayang(x, y, w, h, r) {
        const t = h + r;
        gl.uniform1i(u.jenis, 3);
        gl.uniform4f(u.polos, 20 / 255, 16 / 255, 40 / 255, 0.5);
        const H = t * 3;
        gl.uniform2f(u.ukur, w + 2 * t, H);
        kotak(x - t, y + h / 2 - H / 2, w + 2 * t, H);
      },
      /* tebal 1 = asap yang menutupi, 0 = cahaya yang menambah terang */
      bola(x, y, r, c, a, tebal, ry = r) {
        gl.uniform1i(u.jenis, 5);
        gl.uniform4f(u.polos, c[0], c[1], c[2], a);
        gl.uniform1f(u.pudar, tebal);
        kotak(x - r, y - ry, r * 2, ry * 2);
      },
      /* o: gambar (dua pasang tekstur, letak, putaran), pandang, pos, ruang; tanah = lapisan bayangan */
      diRel(x, y, w, h, o) {
        if (!rel) {
          const q = rakit(VREL, FREL);
          if (!gl.getProgramParameter(q, gl.LINK_STATUS)) {
            console.warn(gl.getProgramInfoLog(q));
            throw new Error('rel');
          }
          rel = { q };
          gl.useProgram(q);
          for (const n of [
            'kotak',
            'layar',
            'pandang',
            'pos',
            'ruang',
            'petak',
            'mata',
            'bawah',
            'atas',
            'celup',
            'arah',
            'putar',
            'lembar',
            'G',
            'F',
            'R',
            'campuran',
            'pudar',
            'tanah',
            'gA',
            'gB',
          ])
            rel[n] = gl.getUniformLocation(q, n);
          const r = o.ruang;
          gl.uniform1i(rel.gA, 0);
          gl.uniform1i(rel.gB, 1);
          gl.uniform3fv(rel.mata, r.mata);
          gl.uniform2fv(rel.arah, r.arah);
          gl.uniform2fv(rel.G, r.geser);
          gl.uniform1f(rel.F, r.f);
          gl.uniform1f(rel.R, r.R);
          gl.uniform3fv(
            rel.bawah,
            r.kotak.flatMap((k) => k.slice(1, 4)),
          );
          gl.uniform3fv(
            rel.atas,
            r.kotak.flatMap((k) => k.slice(4, 7)),
          );
        }
        gl.useProgram(rel.q);
        gl.uniform2f(rel.layar, W, H);
        gl.uniform4f(rel.kotak, x, y, w, h);
        gl.uniform4fv(rel.pandang, o.pandang);
        gl.uniform4fv(rel.pos, o.pos);
        const [a, b] = o.gambar;
        gl.uniform4fv(rel.ruang, [...a.ruang, ...b.ruang]);
        gl.uniform4fv(rel.petak, [...a.petak, ...b.petak]);
        gl.uniform2fv(rel.putar, [...a.putar, ...b.putar]);
        gl.uniform2fv(rel.lembar, [...a.lembar, ...b.lembar]);
        gl.uniform3fv(rel.celup, o.celup || PUTIH);
        gl.uniform1f(rel.campuran, o.campuran);
        gl.uniform1f(rel.pudar, o.pudar);
        gl.uniform1f(rel.tanah, o.tanah ? 1 : 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, b.t);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, a.t);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.useProgram(prog);
      },
      gambar(t, x, y, w, h, o) {
        gl.uniform1i(u.jenis, 0);
        siapkan(t, o);
        kotak(x, y, w, h);
      },
      badan(t, kaca, x, y, w, h, o) {
        gl.uniform1i(u.jenis, kaca ? 4 : 0);
        if (kaca) {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, kaca);
          gl.activeTexture(gl.TEXTURE0);
          gl.uniform1f(u.lewat, o.lewat);
          gl.uniform1f(u.siang, o.siang);
          gl.uniform3fv(u.pantul, o.pantul.flat());
        }
        siapkan(t, o);
        kotak(x, y, w, h);
      },
      roda(t, daftar, r, c, s, o) {
        gl.uniform1i(u.jenis, 0);
        siapkan(t, o);
        for (const [x, y] of daftar) kotak(x - r, y - r, r * 2, r * 2, c, s);
      },
      /* Sepotong gambar yang diputar pada titik tengahnya, untuk orang-orang di peron.
         l: { geser: [x, y, atas, bawah], pusat: [x, y, 1/jari-jari x, 1/jari-jari y], mampat } */
      bagian(t, petak, x, y, w, h, c, s, celup, pudar, l) {
        gl.uniform1i(u.jenis, 0);
        siapkan(t, { petak, celup, pudar });
        if (!l) return kotak(x - w / 2, y - h / 2, w, h, c, s);
        gl.uniform4fv(u.lentur, l.geser);
        gl.uniform4fv(u.pusat, l.pusat);
        gl.uniform1f(u.mampat, l.mampat || 0);
        gl.uniform2f(u.arah, c, s);
        gl.uniform4f(u.kotak, x - w / 2, y - h / 2, w, h);
        gl.drawArrays(gl.TRIANGLE_STRIP, 4, titik.length / 2 - 4);
        gl.uniform4f(u.pusat, 0, 0, 0, 0);
      },
    };
  }

  function mesin2D(kanvas) {
    const c = kanvas.getContext('2d', { alpha: false });
    c.imageSmoothingQuality = 'high';
    const rgb = (a, t = 1) => `rgba(${a.map((x) => Math.round(jepit(0, 1, x) * 255)).join(',')},${t})`;
    const saringan = 'filter' in c;
    let W = 0,
      skala = 1,
      kk = null;
    const cahaya = (o) => {
      // celup warna didekati dengan mengatur terang dan pekatnya
      const p = o.celup || [1, 1, 1],
        t = (o.terang || 1) * (p[0] * 0.3 + p[1] * 0.5 + p[2] * 0.2);
      if (saringan && (t < 0.98 || (o.pekat || 1) !== 1))
        c.filter = `brightness(${t.toFixed(3)}) saturate(${o.pekat || 1})`;
    };
    const selesai = () => {
      if (saringan) c.filter = 'none';
      c.globalAlpha = 1;
    };
    const potong = (t, x, y, w, h, p) => {
      const L = t.naturalWidth || t.width,
        T = t.naturalHeight || t.height;
      c.drawImage(t, p[0] * L, 0, p[1] * L, T, x, y, w, h);
    };
    return {
      maks: 8192,
      async tekstur(img) {
        return img;
      },
      buang() {},
      mulai(w) {
        W = w;
        skala = kanvas.width / w;
        c.setTransform(skala, 0, 0, skala, 0, 0);
      },
      langit(w, h, tiga, batas, celup, pudar = 1) {
        c.globalAlpha = pudar;
        const g = c.createLinearGradient(0, 0, 0, h);
        batas.forEach((b, i) => g.addColorStop(jepit(0, 1, b), rgb(tiga[i].map((x, q) => x / celup[q]))));
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.globalAlpha = 1;
      },
      blok(x, y, w, h, a, celup) {
        c.fillStyle = rgb(a.map((x, q) => x / celup[q]));
        c.fillRect(x, y, w, h);
      },
      rata(x, y, w, h, a) {
        if (Math.min(...a) > 0.995) return;
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = rgb(a);
        c.fillRect(x, y, w, h);
        c.globalCompositeOperation = 'source-over';
      },
      bayang(x, y, w, h) {
        c.fillStyle = 'rgba(20,16,40,.35)';
        c.fillRect(x, y, w, h);
      },
      bola(x, y, r, a, t, tebal, ry = r) {
        c.save();
        c.translate(x, y);
        c.scale(1, ry / r);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
        [0, 0.25, 0.5, 0.75, 1].forEach((q) => g.addColorStop(q, rgb(a, t * (1 - q) * (1 - q))));
        c.globalCompositeOperation = tebal > 0.5 ? 'source-over' : 'lighter';
        c.fillStyle = g;
        c.fillRect(-r, -r, r * 2, r * 2);
        c.restore();
      },
      gambar(t, x, y, w, h, o) {
        if (o.pudar <= 0) return;
        c.globalAlpha = o.pudar === undefined ? 1 : jepit(0, 1, o.pudar);
        if (o.iris) cahaya(o);
        if (o.petak && o.petak.length > 2) {
          const p = o.petak,
            L = t.naturalWidth || t.width,
            T = t.naturalHeight || t.height;
          c.drawImage(t, p[0] * L, p[1] * T, p[2] * L, p[3] * T, x, y, w, h);
        } else if (o.petak && !o.iris) {
          const L = w / Math.abs(o.petak[1]);
          for (let q = -sisa(o.petak[0], 1) * L; q < W; q += L) c.drawImage(t, x + q, y, L + 0.5, h);
        } else if (o.balik) {
          c.save();
          c.translate(x + w, y);
          c.scale(-1, 1);
          c.drawImage(t, 0, 0, w, h);
          c.restore();
        } else c.drawImage(t, x, y, w, h);
        selesai();
      },
      diRel(x, y, w, h, o) {
        const [a, b] = o.gambar,
          n = Math.max(8, Math.min(160, Math.ceil(w / (o.tanah ? 12 : 5)))),
          S = skala,
          q = W && (kk || (kk = document.createElement('canvas'))),
          g = q.getContext('2d'),
          lw = Math.ceil(w * S),
          lt = Math.ceil(h * S);
        if (lw < 2 || lt < 2) return;
        if (q.width < lw || q.height < lt) {
          q.width = Math.max(q.width, lw);
          q.height = Math.max(q.height, lt);
        } else g.clearRect(0, 0, lw, lt);
        const y1 = y + h * 0.35,
          y2 = y + h * (o.tanah ? 0.8 : 0.7);
        [
          [a, 1],
          [b, o.campuran],
        ].forEach(([c, kuat], i) => {
          if (kuat <= 0.01) return;
          g.globalAlpha = kuat;
          let kiri = [o.cari(i, x, y1), o.cari(i, x, y2)];
          for (let j = 0; j < n; j++) {
            const xa = x + (w * (j + 1)) / n,
              kanan = [o.cari(i, xa, y1), o.cari(i, xa, y2)],
              [p, r] = kiri,
              s = kanan[0];
            kiri = kanan;
            if (!p || !r || !s) continue;
            const m = (r[1] - p[1]) / (y2 - y1),
              sw = s[0] - p[0];
            if (!(m > 0) || !(sw > 0) || sw > c.petak[2]) continue;
            let v0 = p[1] + (y - y1) * m,
              v1 = v0 + h * m,
              d0 = 0,
              d1 = h;
            if (v0 < 0) {
              d0 = -v0 / m;
              v0 = 0;
            }
            if (v1 > c.petak[3]) {
              d1 = h - (v1 - c.petak[3]) / m;
              v1 = c.petak[3];
            }
            const u0 = Math.max(0, p[0]),
              u1 = Math.min(c.petak[2], s[0]);
            if (u1 - u0 < sw * 0.5 || v1 <= v0) continue;
            g.drawImage(
              c.t,
              c.petak[0] + u0,
              c.petak[1] + v0,
              u1 - u0,
              v1 - v0,
              ((j * w) / n) * S,
              d0 * S,
              (w / n) * S + 0.6,
              (d1 - d0) * S,
            );
          }
        });
        g.globalAlpha = 1;
        cahaya(o);
        c.globalAlpha = o.pudar;
        c.drawImage(q, 0, 0, lw, lt, x, y, lw / S, lt / S);
        selesai();
      },
      badan(t, kaca, x, y, w, h, o) {
        cahaya(o);
        potong(t, x, y, w, h, o.petak);
        selesai();
      },
      roda(t, daftar, r, a, s, o) {
        cahaya(o);
        for (const [x, y] of daftar) {
          c.setTransform(skala * a, skala * s, -skala * s, skala * a, x * skala, y * skala);
          potong(t, -r, -r, r * 2, r * 2, o.petak);
        }
        c.setTransform(skala, 0, 0, skala, 0, 0);
        selesai();
      },
      bagian(t, petak, x, y, w, h, a, s, celup, pudar, l) {
        if (pudar <= 0) return;
        let [u, v, uw, vh] = petak;
        const balik = uw < 0 ? -1 : 1;
        if (balik < 0) {
          u += uw;
          uw = -uw;
        }
        cahaya({ celup });
        c.globalAlpha = jepit(0, 1, pudar);
        c.setTransform(skala * a, skala * s, -skala * s, skala * a, x * skala, y * skala);
        c.scale(balik, 1);
        const potongan = (v0, v1, dx, y0, y1) =>
          c.drawImage(
            t,
            u * t.width,
            (v + vh * v0) * t.height,
            uw * t.width,
            vh * (v1 - v0) * t.height,
            dx - w / 2,
            y0 - h / 2,
            w,
            y1 - y0,
          );
        if (!l) potongan(0, 1, 0, 0, h);
        else {
          // Tanpa GPU: lengkungnya didekati dengan irisan mendatar
          const N = 10,
            [, , atas, bawah] = l.geser,
            Y = (q) => (q - Math.max(0, q - l.pusat[1]) * (l.mampat || 0)) * h;
          for (let i = 0; i < N; i++) {
            const q = (i + 0.5) / N - l.pusat[1];
            potongan(i / N, (i + 1) / N, q * q * (q < 0 ? atas : bawah), Y(i / N), Y((i + 1) / N) + 0.6);
          }
        }
        c.setTransform(skala, 0, 0, skala, 0, 0);
        selesai();
      },
    };
  }

  /* Rangkaian kereta, digambar dalam bagian yang bergerak sendiri-sendiri:
     roda berputar di rel, rangka roda mengikuti rel, dan tiap badan kendaraan berayun di atas pegasnya.
     arah -1 = lokomotif di kiri, arah 1 = lokomotif di kanan. Ukuran dalam meter dari kiri gambar. */
  const PANJANG = 80,
    TINGGI = 4.7,
    POTONG = [0, 16.7, 37.4, 58.3, 80];
  const AS = [
    [2.83, 4.55, 6.27, 10.93, 12.65, 14.37].map((x) => [x, 0.457]),
    [26.95, 47.85, 68.75].flatMap((p) => [-8.1, -5.9, 5.9, 8.1].map((d) => [p + d, 0.43])),
  ].flat();
  const CEROBONG = 6.4,
    REL = 0.15; // kepala rel berada .15 m di atas tepi bawah gambar

  function Rangkaian(arah) {
    const cermin = (x) => (arah < 0 ? x : PANJANG - x);
    const iris = [0, 1, 2, 3].map((i) => {
      const a = cermin(POTONG[i]),
        b = cermin(POTONG[i + 1]);
      return [Math.min(a, b), Math.abs(b - a)];
    });
    const poros = AS.map(([x, r]) => [cermin(x), r]);
    const asap = Array.from({ length: 16 }, () => ({ umur: 9, x: 0, y: 0, u: 0, r: 0 }));
    let giliran = 0,
      tunggu = 0,
      sudut = 0,
      ayunan = [0, 0, 0, 0];
    return {
      cermin,
      /* dx = meter yang ditempuh sejak gambar lalu, laju = meter per detik di layar, gas 0..1 */
      maju(dt, dx, laju, gas, t, diam) {
        sudut += (arah * dx) / 0.457;
        const L = Math.min(1, Math.abs(laju) / 9);
        ayunan = ayunan.map((_, i) =>
          diam
            ? 0
            : L *
              (Math.sin(t * 7.1 - i * 1.3) * 0.01 +
                Math.sin(t * 12.7 - i * 2.1) * 0.006 +
                Math.sin(t * 3.3 + i) * 0.006),
        );
        if (diam) return false;
        let ada = false;
        if (gas > 0 || Math.abs(laju) > 0.2) tunggu -= dt * (0.3 + gas);
        if (tunggu <= 0) {
          tunggu = 0.16;
          const a = asap[giliran++ % asap.length];
          a.umur = 0;
          a.x = (Math.random() - 0.5) * 0.25;
          a.y = 0;
          a.u = 0.45 + gas * 0.55;
          a.r = Math.random() * 6;
        }
        for (const a of asap)
          if (a.umur < 2.4) {
            ada = true;
            a.umur += dt;
            a.x -= (laju * 0.42 + 0.25) * dt * arah;
            a.y += (1.15 - a.umur * 0.28) * dt;
          }
        return ada;
      },
      get ayun() {
        return ayunan[0];
      },
      gambar(m, tx, x, dasar, k, w, o) {
        const s = o.siang,
          muncul = o.pudar === undefined ? 1 : o.pudar;
        if (!tx.badan) return;
        const y = dasar - TINGGI * k,
          terang = o.terang;
        m.bayang(x + 0.5 * k, dasar - 0.16 * k, 79 * k, 0.24 * k, 0.12 * k);
        /* Roda. Saat kencang, gambarnya berganti ke versi yang sudah kabur berputar. */
        if (tx.roda) {
          const cepat = jepit(0, 1, (Math.abs(o.laju) - 7) / 7),
            a = sudut % (Math.PI * 2),
            c = Math.cos(a),
            sn = Math.sin(a);
          for (const r of [0.457, 0.43]) {
            const d = poros
                .filter((p) => p[1] === r && x + (p[0] + 1) * k > 0 && x + (p[0] - 1) * k < w)
                .map((p) => [x + p[0] * k, dasar - (REL + r) * k]),
              R = r * 1.0941 * k;
            if (!d.length) continue;
            if (cepat < 1)
              m.roda(tx.roda, d, R, c, sn, { petak: [0, 0.5], celup: o.celup, terang, pudar: muncul });
            if (cepat > 0)
              m.roda(tx.roda, d, R, 1, 0, {
                petak: [0.5, 0.5],
                celup: o.celup,
                terang,
                pudar: cepat * muncul,
              });
          }
        }
        if (tx.boge)
          m.gambar(tx.boge, x, y + ayunan[1] * 0.15 * k, PANJANG * k, TINGGI * k, {
            celup: o.celup,
            terang,
            pudar: muncul,
            petak: [0, 1],
            iris: 1,
          });
        iris.forEach(([a, l], i) => {
          const X = x + a * k,
            L = l * k;
          if (X > w || X + L < 0) return;
          const Y = y + ayunan[i] * k,
            p = [a / PANJANG, l / PANJANG];
          m.badan(tx.badan, tx.jendela, X, Y, L, TINGGI * k, {
            petak: p,
            celup: o.celup,
            terang,
            pekat: o.pekat,
            pudar: muncul,
            lewat: o.lewat,
            siang: s,
            pantul: o.pantul,
          });
          if (tx.jendela && o.nyala > 0)
            m.badan(tx.jendela, null, X, Y, L, TINGGI * k, { petak: p, pudar: o.nyala });
        });
        for (const a of asap)
          if (a.umur < 2.4) {
            const q = a.umur / 2.4;
            m.bola(
              x + cermin(CEROBONG) * k + a.x * k,
              y + 0.78 * k - a.y * k,
              (0.28 + q * 1.5) * k,
              o.asap || [0.42, 0.41, 0.47],
              a.u * 0.34 * (1 - q) * Math.min(1, a.umur * 7),
              1,
            );
          }
      },
    };
  }

  /* Penjaga kelancaran: kalau perangkat tidak kuat, ketajaman diturunkan sedikit demi sedikit,
     lalu dicoba naik lagi setelah lancar. Kalau penurunan tidak menolong (misalnya layar
     memang 30 Hz), ketajaman dikembalikan penuh dan tidak diubah lagi. */
  function Penjaga(ukur) {
    let catat = [],
      sebelum = 0,
      awas = 0,
      lancar = 0,
      naikLagi = 2,
      selesai = false;
    const p = {
      skala: 1,
      ulang() {
        catat = [];
      },
      catat(dt) {
        if (selesai || ++awas < 90) return;
        catat.push(dt);
        if (catat.length < 45) return;
        const tengah = catat.sort((a, b) => a - b)[22];
        catat = [];
        const ubah = (s) => {
          p.skala = s;
          awas = 45;
          ukur();
        };
        if (tengah < 21) {
          sebelum = 0;
          if (p.skala < 1 && naikLagi && ++lancar > 6) {
            lancar = 0;
            naikLagi--;
            ubah(Math.min(1, p.skala / 0.78));
          }
        } else if (sebelum && tengah > sebelum * 0.88) {
          selesai = true;
          ubah(1);
        } else if (p.skala > 0.5) {
          sebelum = tengah;
          lancar = 0;
          ubah(Math.max(0.5, p.skala * 0.78));
        }
      },
    };
    return p;
  }

  return {
    buat: (kanvas) => mesinGL(kanvas),
    cadangan: mesin2D,
    Rangkaian,
    Penjaga,
    muat,
    jepit,
    sisa,
    warna,
    campur,
    halus,
    PANJANG,
    TINGGI,
  };
})();
