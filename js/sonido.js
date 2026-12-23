// sonido.js - el tema y las voces. Tiene la misma forma que el reproductor del juego (Audio, en juego.py), asi el motor no se entera
import { $, PD } from './py.js';
const SR = 44100;
const ruidito = (n, sr, f) => { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = f(i / sr, i); return x; };
const bufer = (ctx, x, pico) => { let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v)); const b = ctx.createBuffer(1, x.length, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < x.length; i++) d[i] = (x[i] / m) * pico; return b; };
const azar = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
// un golpe seco con la altura cayendo, y la maquina que se rompe
export function tropiezo(ctx) { const sr = ctx.sampleRate; let fa = 0; return bufer(ctx, ruidito((0.22 * sr) | 0, sr, (t) => { fa += (420 * Math.exp(-t * 9)) / sr; return Math.sin(2 * Math.PI * fa) * Math.exp(-t * 14) + azar() * Math.exp(-t * 40) * 0.5; }), 0.6); }
export function muerte(ctx) { const sr = ctx.sampleRate; let fa = 0; return bufer(ctx, ruidito((1.4 * sr) | 0, sr, (t) => { fa += (300 * Math.exp(-t * 2.2) + 22) / sr; const s = Math.sin(Math.PI * fa); return (Math.sin(2 * Math.PI * fa) + azar() * Math.exp(-t * 2) * 0.35 + Math.sign(s) * 0.18 * Math.exp(-t * 1.6)) * Math.min(1, t * 60) * Math.exp(-t * 1.1); }), 0.85); }
export class Voz {            // un pedazo de sonido: lo que en Python es el arreglo con las muestras
  constructor(buf, ini, dur, g = 1) { this.sonido = 1; this.buf = buf; this.ini = ini; this.dur = dur; this.g = g; }
  por(k) { return new Voz(this.buf, this.ini, this.dur, this.g * k); }
}
class Comun {
  constructor(ctx) {
    this.ctx = ctx; this.sr = SR; this.ch = 2; this.oneshots = []; this._loop = null; this._gain = 1; this.muestras = new PD();
    this.sal = ctx.createGain(); this.sal.connect(ctx.destination);
    const a = tropiezo(ctx), b = muerte(ctx); this.tropiezo = new Voz(a, 0, a.duration); this.muerte = new Voz(b, 0, b.duration);
  }
  disparar(v) {
    if (!v || !v.buf) return null; const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime; s.buffer = v.buf; g.gain.value = v.g; s.connect(g); g.connect(this.sal); s.start(t, v.ini, v.dur); return { s, g, v: v.g, fin: t + v.dur };
  }
  callar(h, fundido = 0.012) { if (!h || !h.s) return; const t = this.ctx.currentTime; if (t >= h.fin) return; h.g.gain.setValueAtTime(h.v, t); h.g.gain.linearRampToValueAtTime(0, t + fundido); try { h.s.stop(t + fundido + 0.01); } catch (e) { /* ya termino */ } }
}
export class Tema extends Comun {
  static async carga(ctx, carpeta, avisa = () => {}) {          // null si no esta la carpeta audio/
    let j; try { const r = await fetch(carpeta + 'audio.json', { cache: 'no-cache' }); if (!r.ok) return null; j = await r.json(); } catch (e) { return null; }
    const lee = async (f) => { const r = await fetch(carpeta + f + '?v=' + j.v); if (!r.ok) throw new Error('falta ' + f); const n = +r.headers.get('content-length') || 0; if (!r.body || !n) return r.arrayBuffer(); const l = r.body.getReader(), p = []; let k = 0; for (;;) { const { done, value } = await l.read(); if (done) break; p.push(value); k += value.length; avisa(f, Math.min(1, k / n)); } const o = new Uint8Array(k); k = 0; for (const x of p) { o.set(x, k); k += x.length; } return o.buffer; };
    // cuanto corre el sonido este navegador al abrir el MP3: se busca el pulso de la guia
    const abre = async (f) => { const b = await ctx.decodeAudioData(await lee(f)), d = b.getChannelData(0), n = Math.min(d.length, (((j.pulso + 2400) / SR) * b.sampleRate) | 0); let m = 0, q = 0; for (let i = Math.max(0, ((j.pulso - 2400) / SR) * b.sampleRate) | 0; i < n; i++) { const v = Math.abs(d[i]); if (v > m) { m = v; q = i; } } return { b, cero: m > 0.3 ? q / b.sampleRate + (j.guia - j.pulso) / SR : j.guia / SR }; };
    try { const [base, voces, voz] = await Promise.all([abre(j.base), abre(j.voces), j.voz ? abre(j.voz[0]) : null]); return new Tema(ctx, j, base, voces, voz); } catch (e) { console.warn('audio/', e); return null; }
  }
  constructor(ctx, j, base, voces, voz) {
    super(ctx); this.j = j; this.n = j.n; this.dur = j.n / SR; this.base = base; this.voz = voz; this.voz0 = j.voz ? j.voz[1] / SR : 0; this.src = null; this.p0 = 0; this.t0 = 0; this._tramos = []; this.andando = false;
    this.gb = ctx.createGain(); this.gb.connect(this.sal);
    const ve = (a, b) => new Voz(voces.b, voces.cero + a / SR, (b - a) / SR);
    for (const [l, c, d, t, a, b] of j.muestras) this.muestras.set([l, c, $.frozenset(d), t], ve(a, b));
    this.recortes = j.clips.map(([a, b, x, y]) => [a, b, ve(x, y)]);
  }
  clip(c) { const [a, b] = [...$.iter(c)], q = this.recortes.find((r) => Math.abs(r[0] - a) < 1e-6 && Math.abs(r[1] - b) < 1e-6); return q ? q[2] : null; }
  get lat() { return this.ctx.outputLatency || this.ctx.baseLatency || 0; }
  get segundo() {                                                 // por donde va lo que se esta mandando a sonar
    if (!this.andando) return this.p0; let p = this.p0 + Math.max(0, this.ctx.currentTime - this.t0); if (this._loop) { const [a, b] = this._loop; if (this.p0 < b && p >= b) p = a + ((p - b) % (b - a)); } return Math.min(p, this.dur);
  }
  get t() { return this.segundo - this.lat; }
  get pos() { return Math.floor(this.segundo * SR + 0.5); }
  get loop() { return this._loop ? [this._loop[0] * SR, this._loop[1] * SR] : null; }
  set loop(v) { const p = this.segundo; this._loop = v == null ? null : [...$.iter(v)].map((x) => x / SR); if (this.src) { this.p0 = p; this.t0 = this.ctx.currentTime; this._lazo(this.src); } }
  _lazo(s) { if (this._loop) { s.loopStart = this.base.cero + this._loop[0]; s.loopEnd = this.base.cero + this._loop[1]; s.loop = true; } else s.loop = false; }
  get gain() { return this._gain; }
  set gain(v) { this._gain = v; const t = this.ctx.currentTime; this.gb.gain.cancelScheduledValues(t); this.gb.gain.setTargetAtTime(v, t, 0.003); if (v === 0) this.tramos = []; }
  start() { this.andando = true; this.ir_a(this.p0); }
  stop() { this.p0 = this.segundo; this.andando = false; if (this.src) { try { this.src.stop(); } catch (e) { /* nada */ } this.src = null; } this.tramos = []; }
  ir_a(seg) {
    const c = this.ctx, ahora = c.currentTime, T = ahora + 0.008; seg = Math.max(0, Math.min(this.dur - 1 / SR, seg)); this.p0 = seg; this.t0 = ahora; if (!this.andando) return;
    if (this.src) { const v = this.src; v.g.gain.setValueAtTime(1, T); v.g.gain.linearRampToValueAtTime(0, T + 0.006); try { v.stop(T + 0.01); } catch (e) { /* nada */ } }
    const s = c.createBufferSource(); s.g = c.createGain(); s.buffer = this.base.b; s.connect(s.g); s.g.connect(this.gb); s.g.gain.setValueAtTime(0, T); s.g.gain.linearRampToValueAtTime(1, T + 0.004); this._lazo(s); s.start(T, this.base.cero + seg + (T - ahora)); this.src = s; this.tramos = [];
  }
  get tramos() { return this._tramos; }
  set tramos(v) { if (v && v.length) return; for (const s of this._tramos) { try { s.stop(); } catch (e) { /* ya termino */ } } this._tramos = []; }
  abrir(ini, fin) {                                               // se escucha la voz de la cancion de ini a fin; si ya empezo, desde ahora
    const c = this.ctx, p = this.segundo, ahora = c.currentTime, R = 176 / SR; if (!this.voz || fin <= p || this._gain === 0) return false; const a = Math.max(ini, p + 0.0085), b = fin; if (b - a < 4 * R) return false;
    const T = ahora + (a - R - p), F = ahora + (b + R - p), s = c.createBufferSource(), g = c.createGain(); s.buffer = this.voz.b; s.connect(g); g.connect(this.sal); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(1, T + 2 * R); g.gain.setValueAtTime(1, F - 2 * R); g.gain.linearRampToValueAtTime(0, F);
    s.start(T, this.voz.cero + a - R - this.voz0, F - T); this._tramos.push(s); s.onended = () => { this._tramos = this._tramos.filter((x) => x !== s); }; return true;
  }
}
// sin la carpeta audio/: la cancion sale del video original, en una ventanita de YouTube a la vista. Las manos no pueden
// disparar la voz: le suben el volumen (en iPhone YouTube no deja tocar el volumen y suena siempre igual)
export class Video extends Comun {
  static api() { return new Promise((ok, no) => { if (window.YT && window.YT.Player) return ok(window.YT); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => no(new Error('youtube')); window.onYouTubeIframeAPIReady = () => ok(window.YT); document.head.appendChild(s); setTimeout(() => no(new Error('youtube')), 15000); }); }
  static async carga(ctx, donde, id) {
    const YT = await Video.api(); return new Promise((ok, no) => { let v = null; const p = new YT.Player(donde, { videoId: id, width: '100%', height: '100%', playerVars: { autoplay: 0, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, iv_load_policy: 3 }, events: { onReady: () => { v = new Video(ctx, p); ok(v); }, onError: (e) => { if (v) v.roto = e.data; no(new Error('video ' + e.data)); } } }); setTimeout(() => no(new Error('youtube')), 20000); });
  }
  constructor(ctx, p) {
    super(ctx); this.p = p; this.dur = p.getDuration() || 224.42; this.n = Math.floor(this.dur * SR); this.lat = 0; this.ult = 0; this.cuando = 0; this.abierto = 0; this.vol = -1; this.andando = false; this._tramos = []; this.muestras = { get: () => null };
    const algo = new Voz(null, 0, 0.55); algo.sonido = 1; this.algo = algo; const pd = new PD(); for (const [l, c, d, t] of Video.claves) pd.set([l, c, $.frozenset(d), t], algo); this.muestras = pd;
  }
  clip() { return this.algo; }
  get segundo() { const t = performance.now() / 1000, s = this.p.getPlayerState(), v = this.p.getCurrentTime() || 0; if (Math.abs(v - this.ult) > 1e-4 || s !== 1) { if (Math.abs(this.ult + (t - this.cuando) - v) > 0.12 || s !== 1) { this.cuando = t; this.ult = v; } else { const e = v - (this.ult + (t - this.cuando)); this.ult = this.ult + (t - this.cuando) + (e > 0 ? 0.6 : 0.02) * e; this.cuando = t; } } return s === 1 ? this.ult + (t - this.cuando) : v; }
  get t() { return this.segundo; }
  get pos() { return Math.floor(this.segundo * SR); }
  get loop() { return this._loop; }
  set loop(v) { this._loop = v == null ? null : [...$.iter(v)]; }
  get gain() { return this._gain; }
  set gain(v) { this._gain = v; this.pulso(); }
  get tramos() { return this._tramos; }
  set tramos(v) { this.abierto = 0; }
  start() { this.andando = true; this.p.playVideo(); }
  stop() { this.andando = false; this.p.pauseVideo(); }
  ir_a(s) { this.p.seekTo(s, true); this.ult = s; this.cuando = performance.now() / 1000; if (this.andando) this.p.playVideo(); }
  // en cada cuadro: el volumen que toca, y la vuelta al principio mientras espera
  pulso() { const t = performance.now() / 1000, v = Math.round(100 * this._gain * (t < this.abierto ? 1 : 0.35)); if (v !== this.vol) { this.vol = v; this.p.setVolume(v); if (v && this.p.isMuted()) this.p.unMute(); } if (this._loop && this.segundo * SR > this._loop[1]) this.ir_a(this._loop[0] / SR); }
  disparar(v) { if (v === this.algo || (v && !v.buf)) { this.abierto = performance.now() / 1000 + v.dur; this.pulso(); return { algo: 1 }; } return super.disparar(v); }
  callar(h, f) { if (h && h.algo) return; super.callar(h, f); }
  abrir(ini, fin) { this.abierto = Math.max(this.abierto, performance.now() / 1000 + Math.max(0, fin - this.segundo)); this.pulso(); return true; }
}
Video.claves = [['L', 'dorso', [], 'giro'], ['L', 'dorso', ['thumb'], 'baja'], ['L', 'palma', ['index'], 'sube'], ['L', 'palma', ['middle'], 'sube'], ['L', 'palma', ['pinky'], 'sube'], ['L', 'palma', ['ring'], 'sube'], ['L', 'palma', ['middle', 'ring'], 'sube'], ['R', 'dorso', ['index'], 'sube'], ['R', 'dorso', ['index'], 'baja'], ['R', 'dorso', ['thumb'], 'sube'], ['R', 'palma', ['index'], 'sube'], ['R', 'palma', ['middle'], 'sube'], ['R', 'palma', ['pinky'], 'sube'], ['R', 'palma', ['ring'], 'sube'], ['L', 'dorso', ['index'], 'sube']];
