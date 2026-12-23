// dibujo.js - la escena en la placa de video: las mismas pasadas de la red de TouchDesigner, en WebGL2
const VS = `#version 300 es
in vec2 aP; out vec3 vUV; void main() { vUV = vec3(aP * 0.5 + 0.5, 0.0); gl_Position = vec4(aP, 0.0, 1.0); }`;
export class Dibujo {
  constructor(lienzo, { shaders, malla, tatuajes, alto = 960, tonos }) {
    const g = (this.g = lienzo.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }));
    if (!g) throw new Error('sin webgl2');
    this.med = g.getExtension('EXT_color_buffer_float') ? 1 : g.getExtension('EXT_color_buffer_half_float') ? 1 : 0; g.getExtension('OES_texture_float_linear'); if (!this.med) throw new Error('sin texturas de media precision');
    this.S = shaders; this.M = malla; this.alto = alto; this.lienzo = lienzo; this.cuadro = 0; this.par = g.getExtension('KHR_parallel_shader_compile');
    const comp = (t, s) => { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); return h; }, vq = comp(g.VERTEX_SHADER, VS);
    const prog = (v, f) => { const p = g.createProgram(), fr = comp(g.FRAGMENT_SHADER, f); g.attachShader(p, v); g.attachShader(p, fr); g.bindAttribLocation(p, 0, v === vq ? 'aP' : 'P'); if (v !== vq) g.bindAttribLocation(p, 1, 'uv0'); g.linkProgram(p); return { p, u: {}, h: [v, fr] }; };
    this.P = { malla: prog(comp(g.VERTEX_SHADER, shaders.vert), shaders.frag) }; for (const k in shaders.top) this.P[k] = prog(vq, shaders.top[k]);
    this.cua = g.createVertexArray(); g.bindVertexArray(this.cua); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.m = {};
    for (const l of ['L', 'R']) { const v = g.createVertexArray(); g.bindVertexArray(v); const q = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, q); const d = malla[l].m; g.bufferData(g.ARRAY_BUFFER, d.d, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 24, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, 24, 12); const im = new Float32Array(5 * 1658 * 4), f = malla[l].fijo.d; im.set(f.subarray(0, 1658 * 4), 3 * 1658 * 4); im.set(f.subarray(1658 * 4, 2 * 1658 * 4), 4 * 1658 * 4); for (let i = 0; i < 1658; i++) im[(1658 + i) * 4 + 3] = f[(2 * 1658 + i) * 4 + 3]; this.m[l] = { v, n: d.shape[0], im, t: this.tex(1658, 5, g.RGBA32F, g.RGBA, g.FLOAT, g.NEAREST) }; }
    g.bindVertexArray(null);
    this.at = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.at); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, tatuajes); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); this.fil(g.LINEAR_MIPMAP_LINEAR, g.LINEAR);
    this.tonos = tonos; this.nd = 16 + tonos.length / 16; this.td = this.tex(4, this.nd, g.RGBA32F, g.RGBA, g.FLOAT, g.NEAREST); g.bindTexture(g.TEXTURE_2D, this.td); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 16, 4, this.nd - 16, g.RGBA, g.FLOAT, tonos);
    this.capa = null; this.medida(Math.round(alto * 1.5));
  }
  // los programas se arman solos en segundo plano: avisa cuantos van
  async listo(avisa = () => {}) {
    const g = this.g, L = Object.entries(this.P); for (;;) { const n = this.par ? L.filter(([, q]) => g.getProgramParameter(q.p, this.par.COMPLETION_STATUS_KHR)).length : L.length; avisa(n / L.length); if (n === L.length) break; await new Promise((r) => setTimeout(r, 40)); }
    for (const [k, q] of L) if (!g.getProgramParameter(q.p, g.LINK_STATUS)) throw new Error('placa: ' + k + ' ' + (g.getProgramInfoLog(q.p) || '').slice(0, 300) + ' ' + (q.h.map((h) => g.getShaderInfoLog(h) || '').join(' ')).slice(0, 300));
    return this;
  }
  fil(a, b) { const g = this.g; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, a); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, b); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); }
  tex(w, h, i, f, t, fi) { const g = this.g, x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texStorage2D(g.TEXTURE_2D, 1, i, w, h); this.fil(fi, fi); return x; }
  medida(ancho) {
    const g = this.g, W = ancho, H = this.alto; this.W = W; this.H = H; this.lienzo.width = W; this.lienzo.height = H; for (const k in this.F || {}) { g.deleteTexture(this.F[k].t); g.deleteFramebuffer(this.F[k].f); }
    const c = (d, fi = g.LINEAR) => { const w = Math.floor(W / d), h = Math.floor(H / d), t = this.tex(w, h, g.RGBA16F, g.RGBA, g.HALF_FLOAT, fi), f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f, w, h }; };
    this.F = { ren: c(1), aux: c(1, g.NEAREST), pre: c(1), lis1: c(2), lis: c(2), piel: c(1), tx: c(1), zo: c(4), zb1: c(4), zb: c(4), ru: c(1), pm: c(2), pb1: c(2), pb: c(2), cp: c(1), un: c(1), a1: c(4), a2: c(4), a3: c(4), a4: c(4), a5: c(4), pa: c(1), su1: c(2), su: c(2), bh: c(1), b2: c(1) }; g.bindFramebuffer(g.FRAMEBUFFER, this.F.bh.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, this.F.b2.t, 0); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]);
    this.esc = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.esc); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.F.ren.t, 0); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, this.F.aux.t, 0); if (this.prof) { g.deleteRenderbuffer(this.prof); } this.prof = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, this.prof); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, W, H); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, this.prof); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]);
    this.anda = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE;
  }
  u(q, n) { return n in q.u ? q.u[n] : (q.u[n] = this.g.getUniformLocation(q.p, n)); }
  pasa(nom, ent, sal, uni) {
    const g = this.g, q = this.P[nom]; g.bindFramebuffer(g.FRAMEBUFFER, sal ? sal.f : null); const w = sal ? sal.w : this.W, h = sal ? sal.h : this.H; g.viewport(0, 0, w, h); g.useProgram(q.p);
    for (let i = 0; i < ent.length; i++) { const l = this.u(q, 'sIn' + i); if (l) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, ent[i].t || ent[i]); g.uniform1i(l, i); } }
    const r = this.u(q, 'uRes'); if (r) g.uniform4f(r, 1 / w, 1 / h, w, h); if (uni) for (const k in uni) { const l = this.u(q, k); if (l) g.uniform4fv(l, uni[k]); }
    g.drawArrays(g.TRIANGLES, 0, 3); return sal;
  }
  borra(ent, s, m, sal) { this.pasa('blur', [ent], m, { uBlur: [1, 0, s, 0] }); return this.pasa('blur', [m], sal, { uBlur: [0, 1, s, 0] }); }
  // la textura de una mano: donde va cada vertice, para donde mira, y donde cae cada palabra del dorso
  mano(l, [fl, ci, ar]) {
    const im = this.m[l].im, n = 1658, b = 2 * n * 4, ma = this.M[l]; im.fill(0, 0, n * 4); im.fill(0, b, b + 40);
    if (ar) { const a = ar.d, o = ar.o || 0; for (let i = 0; i < n; i++) { const p = o + i * 6, q = i * 4, r = (n + i) * 4; im[q] = a[p]; im[q + 1] = a[p + 1]; im[q + 2] = a[p + 2]; im[q + 3] = 1; im[r] = a[p + 3]; im[r + 1] = a[p + 4]; im[r + 2] = a[p + 5]; } }
    im[b] = fl & 1 ? 1 : 0; im[b + 1] = fl & 2 ? 1 : 0; im[b + 2] = (ci[1] + ci[2] + ci[3] + ci[4]) / 4; for (let k = 0; k < 5; k++) im[b + (1 + k) * 4] = ci[k]; im[b + 39] = ma.corte;
    if (ar) ma.palabras.forEach((gr, g) => { if (!gr) return; const vi = gr[0].d, uv = gr[1].d, a = ar.d, o = ar.o || 0, N = vi.length; let sx = 0, sy = 0, su = 0, sv = 0; for (let i = 0; i < N; i++) { sx += a[o + vi[i] * 6]; sy += a[o + vi[i] * 6 + 1]; su += uv[2 * i]; sv += uv[2 * i + 1]; } sx /= N; sy /= N; su /= N; sv /= N; let xx = 0, xy = 0, yy = 0, xu = 0, yu = 0, xv = 0, yv = 0; for (let i = 0; i < N; i++) { const x = a[o + vi[i] * 6] - sx, y = a[o + vi[i] * 6 + 1] - sy, u = uv[2 * i] - su, v = uv[2 * i + 1] - sv; xx += x * x; xy += x * y; yy += y * y; xu += x * u; yu += y * u; xv += x * v; yv += y * v; } const de = xx * yy - xy * xy; if (de < 1e-12 * xx * yy || !(de > 0)) return; const au = (xu * yy - yu * xy) / de, bu = (yu * xx - xu * xy) / de, av = (xv * yy - yv * xy) / de, bv = (yv * xx - xv * xy) / de, q = b + (6 + 2 * g) * 4; im[q] = au; im[q + 1] = bu; im[q + 2] = su - au * sx - bu * sy; im[q + 3] = 1; im[q + 4] = av; im[q + 5] = bv; im[q + 6] = sv - av * sx - bv * sy; });
    const g = this.g; g.bindTexture(g.TEXTURE_2D, this.m[l].t); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, n, 5, g.RGBA, g.FLOAT, im);
  }
  // manos: {L: [banderas, cierres, vertices], R: ...}; ini: el arranque del video (luz, desenfoque, negro)
  cuadroNuevo({ manos, datos, capa, anch: A, ini = [0, 0, 0] }) {
    const g = this.g, F = this.F, W = this.W, H = this.H; this.cuadro = (this.cuadro + 1) % 100000; g.disable(g.BLEND); g.disable(g.CULL_FACE); g.activeTexture(g.TEXTURE0);
    A = Math.round(A); const nada = [0, [0, 0, 0, 0, 0], null]; for (const l of ['L', 'R']) this.mano(l, manos[l] || nada);
    g.bindTexture(g.TEXTURE_2D, this.td); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, 4, 16, g.RGBA, g.FLOAT, datos.length === 256 ? datos : datos.subarray(0, 256));
    if (capa) { const [ch, cw] = capa.shape; if (!this.capa || this.capaW !== cw) { this.capa = this.tex(cw, ch, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, g.NEAREST); this.capaW = cw; } g.bindTexture(g.TEXTURE_2D, this.capa); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, cw, ch, g.RGBA, g.UNSIGNED_BYTE, capa.d); }
    // las manos
    g.bindFramebuffer(g.FRAMEBUFFER, this.esc); g.viewport(0, 0, W, H); g.enable(g.DEPTH_TEST); g.depthFunc(g.LESS); g.depthMask(true); g.clearColor(0, 0, 0, 0); g.clearDepth(1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const q = this.P.malla; g.useProgram(q.p); g.uniform1i(this.u(q, 'sPos'), 0); const la = this.u(q, 'sAtlas'); if (la) g.uniform1i(la, 1); g.uniform1f(this.u(q, 'uAncho'), (H * 4) / 3 / W); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.at); g.activeTexture(g.TEXTURE0);
    ['L', 'R'].forEach((l, i) => { if (!manos[l] || !manos[l][2]) return; g.uniform4f(this.u(q, 'uMano'), i, 0, 0, 0); g.bindTexture(g.TEXTURE_2D, this.m[l].t); g.bindVertexArray(this.m[l].v); g.drawArrays(g.TRIANGLES, 0, this.m[l].n); });
    g.disable(g.DEPTH_TEST); g.bindVertexArray(this.cua);
    const s = { liso: (A * 0.018) / 2, zonas_b: Math.max(0.5, (A * 0.045) / 4), plieg_b: Math.max(0.6, 0.5 * Math.max(1, A * 0.011) * 1.8), sombra1: Math.max(0.5, (A * 0.01) / 4), sombra2: Math.max(0.5, (A * 0.012) / 4) };
    this.pasa('pre', [F.ren, F.aux], F.pre); this.borra(F.pre, s.liso, F.lis1, F.lis); this.pasa('piel', [F.ren, F.aux, F.lis], F.piel); this.pasa('textura', [F.piel, F.aux], F.tx, { uBlur: [0, 0, Math.max(0.5, A * 0.006), 0] });
    this.pasa('zonas', [F.aux, this.td], F.zo); this.borra(F.zo, s.zonas_b, F.zb1, F.zb); this.pasa('rubor', [F.tx, F.zb, this.td], F.ru); let u = F.ru;
    if (capa) { this.pasa('plieg_mask', [this.capa, F.aux], F.pm); this.borra(F.pm, s.plieg_b, F.pb1, F.pb); u = this.pasa('con_pliegues', [F.ru, F.pb], F.cp); }
    this.pasa('unas', [u, F.aux, this.td], F.un); this.borra(F.un, s.sombra1, F.a1, F.a2); this.pasa('sombra_ancha', [F.a2], F.a3); this.borra(F.a3, s.sombra2, F.a4, F.a5); this.pasa('pared', [F.un, F.a5, this.td], F.pa); this.A = A; this.final(ini);
  }
  // lo ultimo: el arranque del video, el desenfoque y la compresion (con las manos quietas alcanza con esto)
  final(ini) { const F = this.F, uGrano = [this.fijo ?? this.cuadro, ini[0], ini[1], ini[2]]; this.borra(F.pa, Math.max(0.6, (this.A * 0.007) / 2, (ini[1] * this.H) / 1920), F.su1, F.su); this.pasa('blando', [F.pa], F.bh, { uGrano }); this.pasa('acabado', [F.bh, F.su, F.b2], null, { uGrano }); }
  repite(ini) { this.cuadro = (this.cuadro + 1) % 100000; this.g.disable(this.g.DEPTH_TEST); this.g.bindVertexArray(this.cua); this.final(ini); }
}
