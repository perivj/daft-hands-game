// puente.js - lo que la web le da al motor del juego: los datos, el sonido y las opciones
import { $, PD, ND, $ctypes } from './py.js';
const T = { f8: Float64Array, f4: Float32Array, i4: Int32Array, u1: Uint8Array, i1: Int8Array, b: Uint8Array };
const TAM = { f8: 8, f4: 4, i4: 4, u1: 1, i1: 1, b: 1 };
export function leeDatos(j, bin) {
  const abre = (x) => {
    if (x === null || typeof x !== 'object') return x;
    if (Array.isArray(x)) return x.map(abre);
    if (x.$a) { const [o, g, s, t] = x.$a, n = s.reduce((p, v) => p * v, 1), d = new T[g](bin.slice(o, o + n * TAM[g])); const q = t === 'i8' ? 'i8' : t === 'f8' ? 'f8' : g; return new ND(q === g ? d : Float64Array.from(d), s, q); }
    if (x.$d) return new PD(x.$d.map(([k, v]) => [abre(k), abre(v)]));
    if (x.$f) return $.frozenset(x.$f);
    return x;
  };
  return abre(j);
}
export const $web = { datos: null, sonido: null,
  args: () => ({ camera: 0, model: 'fah-s', desde: null, tol: 0.14, vidas: 3, lector: 'mp', ver_dedos: false, td: false, sin_perder: false, calibrar: false, device: 'auto', webcam: false, camarita: false, escala: 1900.0, offset: 0.0, todos_los_dedos: false, sin_voces: false, sin_modelo: false, sin_malla: false, suavizar: true, espiar: false, cam: 0, ancho: 960, objetivo: 30.0, calidad: null, hilo: true, blur: 0.0015, grano: 4.0, pixel: 0.15, invertir: false, sosten: 0.0, tolera_ruido: false, pov: true }),
  audio: () => $web.sonido, muestras: () => $web.sonido.muestras, recorte: (c) => $web.sonido.clip(c), tropiezo: () => $web.sonido.tropiezo, muerte: () => $web.sonido.muerte,
  placa: () => ({ shape: [720, 960] }),
  modelo: () => $.get($web.datos, 'modelo'), dobles: () => $.get($web.datos, 'dobles') };
export function preparaDatos(mods, j, bin, textos) { $web.datos = leeDatos(j, bin); for (const k of Object.keys(textos)) $.archivos[k] = textos[k]; $.archivos['td_ref_poses.npz'] = $.get($web.datos, 'refs'); for (const [m, d] of $.items($.get($web.datos, 'globales'))) for (const [k, v] of $.items(d)) mods[m][k] = v; }
// las capas de las lineas de la mano, en la memoria de la parte en C (despues de cargarla), y el tamano al que dibuja la placa
let cajas = null;
export function preparaCapas(mods, alto = 960) {
  const r = mods.rapido, k = mods.look_td, an = Math.round((alto * 4) / 3); if (!cajas) cajas = [0, 1, 2].map(() => $ctypes.enC([480, 640, 4], 'u1'));
  k.ANCHO = an; k.ALTO = alto; r.ANCHO = an; r.ALTO = alto; r._CFG = null; r._CAPAS = cajas.map((c) => { const v = new ND(c.d.subarray(0, alto * an), [alto / 2, an / 2, 4], 'u1'); v.c = c.c; return v; });
}
export class Mudo { constructor() { this.t = 0; this.sr = 44100; this.ch = 2; this.n = 44100 * 224; this.pos = 0; this.gain = 1; this.lat = 0; this.loop = null; this.tramos = []; this.oneshots = []; this.muestras = new PD(); this.tropiezo = {}; this.muerte = {}; } clip() { return {}; } start() {} stop() {} ir_a() {} disparar() { return {}; } callar() {} abrir() { return true; } }
