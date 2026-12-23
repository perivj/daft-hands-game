// juego.js - la pagina: carga todo, prende la camara y va dibujando. El juego en si es motor.js: el mismo codigo de TouchDesigner
import { $, $ctypes } from './py.js';
import { $web, preparaDatos, preparaCapas, leeDatos, Mudo } from './puente.js';
import * as motor from './motor.js';
import { Dibujo } from './dibujo.js';
import { Letras } from './letras.js';
import { Tema, Video } from './sonido.js';
import { Camara, Lector } from './camara.js';
const TUBO = false;          // (true: si no esta la carpeta audio, la cancion sale del video original de YouTube)
const VIDEO = 'K2cYWfq--Nw', D = 'datos/', E = (x) => document.getElementById(x), dt = motor.daft_td, ALTOS = [960, 768, 576, 480, 384];
const P = window.PRUEBA || {}, seg = () => performance.now() / 1000, dedo = matchMedia('(pointer: coarse)').matches, espera = (ms) => new Promise((r) => setTimeout(r, ms));
const ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* nada */ }
let dib, letras, son, lector, cam, g = null, nivel = 0, escena = null, estado = null; const teclas = [], pasos = {};
export const diag = { ctx, get dib() { return dib; }, get son() { return son; }, get lector() { return lector; }, get estado() { return estado; }, get nivel() { return nivel; }, letras: () => letras, js: [], dt: [], lecturas: 0, tiros: [] };
function avanza(n, k) { pasos[n] = k; const v = Object.values(pasos), t = v.reduce((a, b) => a + b, 0) / 6; E('barra').style.transform = `scaleX(${Math.min(1, t)})`; }
const baja = async (f, t) => { const r = await fetch(D + f); if (!r.ok) throw new Error('no baja ' + f); return r[t](); };
// los numeros van comprimidos (bajan tres veces mas rapido); si el navegador es viejo, el archivo entero
const bajaZ = async (f) => { if (typeof DecompressionStream !== 'undefined') try { const r = await fetch(D + f + '.z'); if (r.ok) return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } catch (e) { /* va el otro */ } return baja(f + '.bin', 'arrayBuffer'); };
const imagen = async (f) => { const i = new Image(); i.src = D + f; await i.decode(); return i; };
async function cargaJuego() {
  avanza('datos', 0.05); const [mj, mb, tx, w, aj, ab, sh, ta, pl, ca] = await Promise.all([baja('modelo.json', 'json'), bajaZ('modelo'), baja('textos.json', 'json'), fetch('js/rapido.wasm').then((r) => r.arrayBuffer()), baja('malla.json', 'json'), bajaZ('malla'), baja('shaders.json', 'json'), imagen('tatuajes.png'), imagen('placa.png'), baja('calienta.json', 'json')]);
  avanza('datos', 0.8); await espera(0); preparaDatos(motor, mj, mb, tx); recuerda(); await $ctypes.cargar(w); preparaCapas(motor); avanza('datos', 1);
  const M = leeDatos(aj, ab), malla = {}; for (const l of 'LR') { const q = $.get(M, l); malla[l] = { m: $.get(q, 'm'), fijo: $.get(q, 'fijo'), corte: $.get(q, 'corte'), palabras: $.get(q, 'palabras') }; }
  const tonos = Float32Array.from($.get($.get($web.datos, 'dobles'), 'tonos').sec());
  dib = new Dibujo(E('c'), { shaders: sh, malla, tatuajes: ta, tonos }); await dib.listo((k) => avanza('placa', k)); E('c').addEventListener('webglcontextlost', () => { g = null; ctx.suspend(); document.body.classList.remove('jugando'); avisa('nada'); }); letras = new Letras(E('t'), pl); letras.dedo = dedo; mide(); await calienta(ca); avanza('motor', 1);
}
// cuanto tardan esta camara y esta mano: el juego lo mide solo en WORK, y la proxima vez arranca con eso
function recuerda() { const K = 'daft-hands-tiempo'; try { const z = localStorage.getItem(K); if (z) $.archivos['tiempo.json'] = z; } catch (e) { /* sin memoria */ } $.guarda = (n, x) => { if (n !== 'tiempo.json') return; $.archivos[n] = x; try { localStorage.setItem(K, x); } catch (e) { /* sin memoria */ } }; }
const lee = (l) => l.map(([r, p, w]) => ({ r, lm: Array.from({ length: 21 }, (_, i) => ({ x: p[2 * i], y: p[2 * i + 1] })), wl: Array.from({ length: 21 }, (_, i) => ({ x: w[3 * i], y: w[3 * i + 1], z: w[3 * i + 2] })) }));
function saca(c) { const m = {}; for (const [k, v] of $.items($.get(c, 'manos'))) m[k] = [v[0], [...$.iter(v[1])], v[2]]; return { manos: m, datos: $.get(c, 'datos').sec(), capa: $.get(c, 'pliegues'), anch: $.get(c, 'anch') }; }
// unas lecturas grabadas, con el telon bajo: el navegador prepara todo y se ve a que tamano puede dibujar esta placa
async function calienta(L) {
  $web.sonido = new Mudo(); const q = dt.motor([]); q.next(); let t = 1000, c = null; const px = new Uint8Array(4), G = dib.g, fin = () => G.readPixels(0, 0, 1, 1, G.RGBA, G.UNSIGNED_BYTE, px);
  for (let i = 0; i < L.length; i++) { const h = lee(L[i]); q.next([dt.manos_mediapipe({ gestureResults: { landmarks: h.map((x) => x.lm), worldLandmarks: h.map((x) => x.wl), handednesses: h.map((x) => [{ categoryName: x.r ? 'Right' : 'Left', score: 1 }]) }, resolution: { width: 640, height: 480 } }), t, []]); for (let k = 0; k < 2; k++) { c = dt.CUADRO(t) || c; t += 1 / 60; } if (i % 6 === 5) { avanza('motor', (0.6 * i) / L.length); await espera(0); } }
  cuanto = async (n, rato) => {
    tamano(n); t += 1 / 60; c = dt.CUADRO(t) || c; const s = { ...saca(c), ini: [0, 0, 0] }, tira = (k) => { const a = performance.now(); for (let i = 0; i < k; i++) dib.cuadroNuevo(s); fin(); return performance.now() - a; };
    let uno = tira(1); const h = performance.now() + rato; do { await espera(0); uno = Math.min(uno, tira(1)); } while (performance.now() < h && uno < 400); if (uno > 70) return uno;
    const a = []; for (let i = 0; i < 5; i++) { const u = tira(1), v = tira(4); a.push(Math.max((v - u) / 3, 0.1 * v)); await espera(0); } return a.sort((x, y) => x - y)[1];
  };
  await elige(1200);
}
// a que tamano puede dibujar esta placa: cuanto tarda un cuadro entero con las dos manos. La placa termina de preparar los programas mientras
// dibuja los primeros, asi que antes de medir dibuja un rato; y mide la diferencia entre cuatro cuadros y uno, para no contar la espera de la lectura
let cuanto = null;
async function elige(rato) {
  if (P.alto) { tamano(ALTOS.indexOf(P.alto)); return; } let n = ALTOS.length - 1, ms = (await cuanto(n, rato)) * (960 / ALTOS[n]) ** 2; if (ms < 90) ms = await cuanto(0, rato / 3);
  diag.placa = ms; const tope = dedo ? 12 : 10; n = ALTOS.findIndex((h) => ms * (h / 960) ** 2 < tope); tamano(n < 0 ? ALTOS.length - 1 : dedo ? Math.max(n, 1) : n);
}
function tamano(n) { nivel = n; const h = ALTOS[n]; dib.alto = h; dib.medida(h * 1.5); if (h !== motor.look_td.ALTO) preparaCapas(motor, h); escena = null; }
function mide() { const w = Math.min(innerWidth, innerHeight * 1.5), h = w / 1.5, k = Math.min(2, devicePixelRatio || 1), p = E('cuadro').style; p.width = w + 'px'; p.height = h + 'px'; if (letras) letras.medida(w * k, h * k); }
async function cargaSonido() { avanza('tema', 0.05); const f = {}; son = P.sonido ? await P.sonido() : await Tema.carga(ctx, 'audio/', (n, k) => { f[n] = k; avanza('tema', 0.9 * (Object.values(f).reduce((a, b) => a + b, 0) / 3)); }); if (!son && TUBO) { document.body.classList.add('tubo'); son = await Video.carga(ctx, 'video', VIDEO); } if (!son) throw Object.assign(new Error('falta la carpeta audio'), { cual: 'tema' }); avanza('tema', 1); }
async function cargaManos() { avanza('manos', 0.05); lector = await (P.lector ? P.lector() : Lector.abre(P.mp, P.modelo)); avanza('manos', 1); }
function lectura(d) {
  if (!g) return; const a = performance.now(); diag.lecturas++;
  const m = d.hs || dt.manos_mediapipe({ gestureResults: { landmarks: d.landmarks, worldLandmarks: d.worldLandmarks, handednesses: d.handedness }, resolution: { width: d.w, height: d.h } }, espejo || !!d.espejo, espejo || !!d.espejo);          // (la camara da la imagen derecha y ahi cada mano viene con su nombre; espejada, todo al reves)
  estado = g.next([m, seg(), teclas.splice(0)]).value; diag.leer = performance.now() - a;
}
let espejo = false, ant = 0, cuenta = 0, quieto = 0, probe = null, toca = 0;
function cuadro() {
  if (!g) return; requestAnimationFrame(cuadro); const a = performance.now(), ahora = a / 1000;
  if (a < toca - 1.5) return; toca = Math.max(toca + 1000 / 60, a - 1000 / 60);          // (60 por segundo, como en TouchDesigner, aunque la pantalla vaya a 144)
  if (son.pulso) son.pulso();
  const c = dt.CUADRO(ahora), t = dt.TEXTO(ahora), i = [...$.iter(dt.INICIO(ahora))]; if (t) letras.pinta(Object.fromEntries($.items(t))); if (c) escena = saca(c);
  if (c || !escena) dib.cuadroNuevo({ ...(escena || { manos: {}, datos: new Float32Array(256), capa: null, anch: 0 }), ini: i }); else dib.repite(i);
  const js = performance.now() - a; if (ant) { diag.dt.push(a - ant); diag.js.push(js); if (diag.dt.length > 90) { diag.dt.shift(); diag.js.shift(); } } ant = a; if (++cuenta % 90 === 0) ritmo();
}
// si no llega, dibuja mas chico (nunca al reves: que no este cambiando)
const medio = (x) => [...x].sort((p, q) => p - q)[x.length >> 1];
function ritmo() { if (P.alto || document.hidden || diag.dt.length < 90) return; const d = medio(diag.dt), j = medio(diag.js); if (quieto > cuenta) return; if (probe) { const mejor = d < probe.d * 0.93; if (!mejor) { tamano(probe.n); quieto = 1e9; probe = null; return; } probe = null; } if (d > 20 && j < 0.7 * d && nivel < ALTOS.length - 1) { probe = { d, n: nivel }; tamano(nivel + 1); quieto = cuenta + 60; } }
const avisos = {
  NotAllowedError: ['The game needs your camera', 'Allow the camera for this page (the camera icon in the address bar) and try again.'],
  NotFoundError: ['No camera found', 'Plug in a webcam and try again.'], NotReadableError: ['Your camera is busy', 'Another app is using it. Close it and try again.'],
  NoSePuede: ['Open it in your browser', 'This app doesn\u2019t share the camera. Open its menu (\u2022\u2022\u2022) and choose the option to open in your browser.'], tema: ['The song is missing', 'The audio folder has to be next to this page.'], nada: ['Something went wrong', 'Reload the page and try again.'], placa: ['This device can\u2019t draw it', 'Try on a computer with an updated Chrome, Edge, Firefox or Safari.'],
};
// (adentro de Instagram y parecidos: un boton que abre el navegador del telefono)
const afuera = () => { const u = location.href.replace(/^https?:\/\//, ''); return /Android/i.test(navigator.userAgent) ? [`intent://${u}#Intent;scheme=https;package=com.android.chrome;end`, 'Open in Chrome'] : /iPhone|iPad/i.test(navigator.userAgent) ? ['x-safari-https://' + u, 'Open in Safari'] : null; };
function avisa(cual) { const [a, b] = avisos[cual] || avisos.nada, f = cual === 'NoSePuede' ? afuera() : null; E('aviso').innerHTML = `<b>${a}</b><br>${b}` + (f ? `<br><a class="boton" href="${f[0]}">${f[1]}</a>` : ''); document.body.classList.add('aviso'); document.body.classList.remove('cargando'); }
let todo = null; const arma = () => (todo = Promise.all([cargaJuego().catch((e) => { e.cual = /webgl|precision|placa/i.test(e.message) ? 'placa' : 'nada'; throw e; }), cargaSonido(), cargaManos()])); arma().catch((e) => console.error(e));
async function empieza() {
  if (dib && dib.g.isContextLost()) { location.reload(); return; }
  document.body.classList.remove('aviso'); document.body.classList.add('cargando'); ctx.resume();
  try { cam = cam || (await (P.camara ? P.camara() : Camara.abre())); } catch (e) { console.warn(e); avisa(document.body.classList.contains('app') ? 'NoSePuede' : e.name); return; }
  try { await todo; if (nivel && !P.alto) await elige(300); } catch (e) { avisa(e.cual || 'nada'); return; }
  if (son.roto) { avisa('tema'); return; }
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); } catch (e) { /* nada */ }
  await ctx.resume(); document.body.classList.remove('cargando'); document.body.classList.add('jugando'); $web.sonido = son; escena = null; letras.pinta(null); g = dt.motor([]); g.next(); lector.da = lectura; cam.cada((v, t) => lector.lee(v, t)); cuadro();
}
E('play').onclick = empieza; addEventListener('resize', mide); mide(); if (dedo) document.body.classList.add('dedo');
const llena = () => { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else (e.requestFullscreen || e.webkitRequestFullscreen || (() => {})).call(e); }; E('llena').onclick = llena; if (!document.documentElement.requestFullscreen && !document.documentElement.webkitRequestFullscreen) E('llena').remove();
const tecla = (k) => { if (g && 'rilwh'.includes(k)) teclas.push(k.charCodeAt(0)); }; addEventListener('keydown', (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === 'f') llena(); else if (k === 'm') espejo = !espejo; else if (!g && (k === 'enter' || k === ' ')) { e.preventDefault(); if (!document.body.classList.contains('cargando')) empieza(); } else tecla(k); });
E('cuadro').addEventListener('click', (e) => { if (!g) return; const r = E('cuadro').getBoundingClientRect(), x = (e.clientX - r.left) / r.height, y = (e.clientY - r.top) / r.height, q = letras.toca(x, y); if (q === 'WORK') tecla('w'); else if (q === 'HARDER') tecla('h'); else if (estado === 'TOCANDO' && (/reset/.test(q || '') || (dedo && x < 0.4 && y < 0.2))) tecla('r'); });
document.addEventListener('visibilitychange', () => { if (!g) return; ant = 0; diag.dt.length = diag.js.length = 0; if (document.hidden) { ctx.suspend(); if (son.p && son.p.pauseVideo) son.p.pauseVideo(); } else { ctx.resume(); if (son.p && son.p.playVideo) son.p.playVideo(); } });
