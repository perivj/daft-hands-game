// Hecho por py2js.py a partir de los .py del juego: no se edita a mano.
import { $web } from './puente.js';
import { $, $np, $math, $cv2, $json, $os, $sys, $time, $argparse, $copy, $ctypes, $sf, $collections, $platform, $glob, $threading, $sd, $types } from './py.js';
// ---- poses_live
const $M_poses_live = {};
$M_poses_live.FINGERS = ["thumb", "index", "middle", "ring", "pinky"];
$M_poses_live.INICIAL = $.D([["thumb", "T"], ["index", "I"], ["middle", "M"], ["ring", "R"], ["pinky", "P"]]);
$M_poses_live.PARTES = $.D([["thumb", [2, 3, 4]], ["index", [5, 6, 7]], ["middle", [8, 9, 10]], ["ring", [11, 12, 13]], ["pinky", [14, 15, 16]]]);
$M_poses_live.FINGER_J = (() => { const $r = $.D(); for (const [i, f] of $.iter($.enumerate($M_poses_live.FINGERS))) { $r.set(f, [$.add(1, $.mul(4, i)), $.add(2, $.mul(4, i)), $.add(3, $.mul(4, i)), $.add(4, $.mul(4, i))]);} return $r; })();
$M_poses_live.CALIB = "calib_poses.json";
$M_poses_live.largo = $.f(function largo$(v) {
  return $math.sqrt($.float(v.$dot(v)));
}, ["v"]);
$M_poses_live.cruz = $.f(function cruz$(a, b) {
  let a0, a1, a2, b0, b1, b2, $t1, $t2;
  $t1 = $.arr(a.$tolist(), 3); a0 = $t1[0]; a1 = $t1[1]; a2 = $t1[2];
  $t2 = $.arr(b.$tolist(), 3); b0 = $t2[0]; b1 = $t2[1]; b2 = $t2[2];
  return $np.array([$.sub($.mul(a1, b2), $.mul(a2, b1)), $.sub($.mul(a2, b0), $.mul(a0, b2)), $.sub($.mul(a0, b1), $.mul(a1, b0))]);
}, ["a", "b"]);
$M_poses_live._dedos = $.f(function _dedos$(J) {
  return ($.b($.eq(J.shape, [21, 3])) ? $.get(J, $.sl(1, 21, null)).$reshape(5, 4, 3) : null);
}, ["J"]);
$M_poses_live.extension = $.f(function extension$(J) {
  let P, arco, cu, d, e, f, idx, out, p, $t3, $t5;
  J = $np.asarray(J, $np.float64);
  P = $M_poses_live._dedos(J);
  if ((P != null)) {
    $t3 = $.arr([$.sub($.get(P, $.ix($.sl(null, null, null), $.sl(1, null, null))), $.get(P, $.ix($.sl(null, null, null), $.sl(null, (-1), null)))), $.sub($.get(P, $.ix($.sl(null, null, null), 3)), $.get(P, $.ix($.sl(null, null, null), 0)))], 2); d = $t3[0]; e = $t3[1];
    arco = $np.sqrt($.mul(d, d).$sum(2)).$sum(1).$tolist();
    cu = $np.sqrt($.mul(e, e).$sum(1)).$tolist();
    return (() => { const $r = $.D(); for (const [i, f] of $.iter($.enumerate($M_poses_live.FINGERS))) { $r.set(f, ($.b($.gt($.get(arco, i), 1e-09)) ? $.div($.get(cu, i), $.get(arco, i)) : null));} return $r; })();
  }
  out = $.D([]);
  for (const $t4 of $.iter($M_poses_live.FINGER_J.$items())) {
    $t5 = $.arr($t4, 2); f = $t5[0]; idx = $t5[1];
    if ($.b($.ge($.max(idx), $.len(J)))) {
      $.set_(out, f, null);
      continue;
    }
    p = $.get(J, idx);
    arco = $.float($np.linalg.norm($np.diff(p, new $.KW({"axis": 0})), new $.KW({"axis": 1})).$sum());
    $.set_(out, f, ($.b($.gt(arco, 1e-09)) ? $.float($.div($np.linalg.norm($.sub($.get(p, (-1)), $.get(p, 0))), arco)) : null));
  }
  return out;
}, ["J"]);
$M_poses_live.alcance = $.f(function alcance$(J) {
  let P, e, esc, f, idx, out, $t7;
  J = $np.asarray(J, $np.float64);
  out = $.D([]);
  esc = (($.len(J) > 9) ? $M_poses_live.largo($.sub($.get(J, 9), $.get(J, 0))) : 0.0);
  P = $M_poses_live._dedos(J);
  if (((P != null) && $.b($.gt(esc, 1e-09)))) {
    e = $.sub($.get(P, $.ix($.sl(null, null, null), 3)), $.get(J, 0));
    return $.dict($.zip($M_poses_live.FINGERS, $.div($np.sqrt($.mul(e, e).$sum(1)), esc).$tolist()));
  }
  for (const $t6 of $.iter($M_poses_live.FINGER_J.$items())) {
    $t7 = $.arr($t6, 2); f = $t7[0]; idx = $t7[1];
    if (($.b($.ge($.max(idx), $.len(J))) || $.b($.le(esc, 1e-09)))) {
      $.set_(out, f, null);
      continue;
    }
    $.set_(out, f, $.float($.div($np.linalg.norm($.sub($.get(J, $.get(idx, (-1))), $.get(J, 0))), esc)));
  }
  return out;
}, ["J"]);
$M_poses_live.alineacion = $.f(function alineacion$(J) {
  let P, c, eje, f, idx, ne, nv, out, v, $t8, $t10;
  J = $np.asarray(J, $np.float64);
  out = $.D([]);
  eje = $.sub($.get(J, [5, 9, 13, 17]).$mean(0), $.get(J, 0));
  ne = $M_poses_live.largo(eje);
  P = $M_poses_live._dedos(J);
  if (((P != null) && $.b($.gt(ne, 1e-09)))) {
    v = $.sub($.get(P, $.ix($.sl(null, null, null), 3)), $.get(P, $.ix($.sl(null, null, null), 0)));
    $t8 = $.arr([$np.sqrt($.mul(v, v).$sum(1)).$tolist(), $.matmul(v, $.div(eje, ne)).$tolist()], 2); nv = $t8[0]; c = $t8[1];
    return (() => { const $r = $.D(); for (const [i, f] of $.iter($.enumerate($M_poses_live.FINGERS))) { $r.set(f, ($.b($.le($.get(nv, i), 1e-09)) ? null : $.div($.get(c, i), $.get(nv, i))));} return $r; })();
  }
  for (const $t9 of $.iter($M_poses_live.FINGER_J.$items())) {
    $t10 = $.arr($t9, 2); f = $t10[0]; idx = $t10[1];
    if (($.b($.ge($.max(idx), $.len(J))) || $.b($.le(ne, 1e-09)))) {
      $.set_(out, f, null);
      continue;
    }
    v = $.sub($.get(J, $.get(idx, (-1))), $.get(J, $.get(idx, 0)));
    nv = $np.linalg.norm(v);
    $.set_(out, f, ($.b($.le(nv, 1e-09)) ? null : $.float($np.dot($.div(v, nv), $.div(eje, ne)))));
  }
  return out;
}, ["J"]);
$M_poses_live.al_centro = $.f(function al_centro$(J) {
  let P, c, e, esc, f, idx, out, $t12;
  J = $np.asarray(J, $np.float64);
  out = $.D([]);
  c = $.get(J, [0, 5, 9, 13, 17]).$mean(0);
  esc = (($.len(J) > 9) ? $M_poses_live.largo($.sub($.get(J, 9), $.get(J, 0))) : 0.0);
  P = $M_poses_live._dedos(J);
  if (((P != null) && $.b($.gt(esc, 1e-09)))) {
    e = $.sub($.get(P, $.ix($.sl(null, null, null), 3)), c);
    return $.dict($.zip($M_poses_live.FINGERS, $.div($np.sqrt($.mul(e, e).$sum(1)), esc).$tolist()));
  }
  for (const $t11 of $.iter($M_poses_live.FINGER_J.$items())) {
    $t12 = $.arr($t11, 2); f = $t12[0]; idx = $t12[1];
    if (($.b($.ge($.max(idx), $.len(J))) || $.b($.le(esc, 1e-09)))) {
      $.set_(out, f, null);
      continue;
    }
    $.set_(out, f, $.float($.div($np.linalg.norm($.sub($.get(J, $.get(idx, (-1))), c)), esc)));
  }
  return out;
}, ["J"]);
$M_poses_live.visibles = $.f(function visibles$(h) {
  let c, lab, pr, tot;
  pr = h.$get("parts_roi");
  if ((pr == null)) {
    return null;
  }
  lab = $.get(pr, 2);
  if ($.isinstance(lab, [$.nodef("bytes"), $.nodef("bytearray")])) {
    lab = $cv2.imdecode($np.frombuffer(lab, $np.uint8), $cv2.IMREAD_UNCHANGED);
  }
  if ((lab == null)) {
    return null;
  }
  if ($.b($.eq(lab.ndim, 3))) {
    lab = $.get(lab, $.ix($.ELLIPSIS, 0));
  }
  c = $.get($np.bincount($np.asarray(lab).$reshape((-1)), new $.KW({"minlength": 17})), $.sl(null, 17, null));
  tot = $.int($.get(c, $.sl(1, null, null)).$sum());
  if ($.b($.eq(tot, 0))) {
    return null;
  }
  return (() => { const $r = $.D(); for (const f of $.iter($M_poses_live.FINGERS)) { $r.set(f, $.div($.float($.sum((function* () { for (const p of $.iter($.get($M_poses_live.PARTES, f))) { yield $.get(c, p);} })())), tot));} return $r; })();
}, ["h"]);
$M_poses_live.palm_to_cam = $.f(function palm_to_cam$(J, is_right) {
  let k, n;
  J = $np.asarray(J, $np.float64);
  if (($.b($.ne(J.ndim, 2)) || $.b($.lt($.get(J.shape, 0), 18)))) {
    return 0.0;
  }
  n = $M_poses_live.cruz($.sub($.get(J, 5), $.get(J, 0)), $.sub($.get(J, 17), $.get(J, 0)));
  k = $M_poses_live.largo(n);
  return ($.b($.lt(k, 1e-09)) ? 0.0 : $.mul($.div($.float($.get(n, 2)), k), ($.b(is_right) ? 1.0 : (-1.0))));
}, ["J", "is_right"]);
$M_poses_live.medir = $.f(function medir$(h) {
  let J, alc, ali, cen, ext, vis;
  J = h.$get("joints3d");
  if ((J == null)) {
    return null;
  }
  ext = $M_poses_live.extension(J);
  if ($.any((function* () { for (const f of $.iter($M_poses_live.FINGERS)) { yield (ext.$get(f) == null);} })())) {
    return null;
  }
  alc = $M_poses_live.alcance(J);
  ali = $M_poses_live.alineacion(J);
  cen = $M_poses_live.al_centro(J);
  vis = $M_poses_live.visibles(h);
  return [(() => { const $r = $.D(); for (const f of $.iter($M_poses_live.FINGERS)) { $r.set(f, $.D([["ext", $.get(ext, f)], ["alc", $.get(alc, f)], ["eje", $.get(ali, f)], ["cen", $.get(cen, f)], ["vis", ((vis == null) ? null : $.get(vis, f))]]));} return $r; })(), $M_poses_live.palm_to_cam(J, $.bool(h.$get("is_right", true)))];
}, ["h"]);

// ---- dedos_mp
const $M_dedos_mp = {};
$M_dedos_mp.CADENAS = $.D([["index", [5, 6, 7, 8]], ["middle", [9, 10, 11, 12]], ["ring", [13, 14, 15, 16]], ["pinky", [17, 18, 19, 20]]]);
$M_dedos_mp._largo = $.f(function _largo$(v) {
  return $math.sqrt($.float(v.$dot(v)));
}, ["v"]);
$M_dedos_mp.recto = $.f(function recto$(P, cadena) {
  let a, b, c, d, v, $t13;
  $t13 = $.arr((function* () { for (const i of $.iter(cadena)) { yield $.get(P, i);} })(), 4); a = $t13[0]; b = $t13[1]; c = $t13[2]; d = $t13[3];
  v = [$.sub(b, a), $.sub(c, b), $.sub(d, c)];
  v = (() => { const $r = []; for (const x of $.iter(v)) { $r.push($.div(x, $.max($M_dedos_mp._largo(x), 1e-09)));} return $r; })();
  return (0.5 * ($.float($.matmul($.get(v, 0), $.get(v, 1))) + $.float($.matmul($.get(v, 1), $.get(v, 2)))));
}, ["P", "cadena"]);
$M_dedos_mp.alcance = $.f(function alcance$(P, cadena) {
  let a, d, $t14;
  $t14 = $.arr([$.get(P, $.get(cadena, 0)), $.get(P, $.get(cadena, 3))], 2); a = $t14[0]; d = $t14[1];
  return $.div($M_dedos_mp._largo($.sub(d, $.get(P, 0))), $.max($M_dedos_mp._largo($.sub(a, $.get(P, 0))), 1e-09));
}, ["P", "cadena"]);
$M_dedos_mp.punta = $.f(function punta$(P, cadena) {
  let b, d, $t15;
  $t15 = $.arr([$.get(P, $.get(cadena, 1)), $.get(P, $.get(cadena, 3))], 2); b = $t15[0]; d = $t15[1];
  return $.div($M_dedos_mp._largo($.sub(d, $.get(P, 0))), $.max($M_dedos_mp._largo($.sub(b, $.get(P, 0))), 1e-09));
}, ["P", "cadena"]);

// ---- juego
const $M_juego = {};
$M_juego.palm_to_cam = $M_poses_live.palm_to_cam; $M_juego.cruz = $M_poses_live.cruz; $M_juego.largo_ = $M_poses_live.largo;
$M_juego.JUNTOS = 0.35;
$M_juego.UMBRALES_MP = "dedos_mp.json";
$M_juego.MEDIDAS_MP = $.D([["recto", 0], ["alcance", 1], ["punta", 2]]);
$M_juego.UMBRAL_MP_DEF = [1.05, 0.92, "punta"];
$M_juego.RANGO_MP = $.D([["recto", [(-0.5), 1.0]], ["alcance", [0.7, 2.3]], ["punta", [0.4, 1.6]]]);
$M_juego.FRENTE_FUERZA = 0.6;
$M_juego.FRENTE = true;
$M_juego.ACOPLE = 0.6;
$M_juego.SACUDIDA_VENTANA = 1.2;
$M_juego.SACUDIDA_VUELTAS = 2;
$M_juego.SACUDIDA_RECORRIDO = 0.9;
$M_juego.sacudida = $.f(function sacudida$(d, ahora) {
  let dif, p, paso, sig;
  p = (() => { const $r = []; for (const [t, y] of $.iter(d)) { if (!$.b($.le($.sub(ahora, t), $M_juego.SACUDIDA_VENTANA))) continue; $r.push(y);} return $r; })();
  if (($.len(p) < 6)) {
    return false;
  }
  dif = $np.diff($np.array(p, $.float));
  paso = $.float($np.abs(dif).$sum());
  if ($.b($.lt(paso, $M_juego.SACUDIDA_RECORRIDO))) {
    return false;
  }
  sig = (() => { const $r = []; for (const v of $.iter(dif)) { if (!$.b($.gt($.abs(v), 0.015))) continue; $r.push($np.sign(v));} return $r; })();
  return $.ge($.sum((function* () { for (const i of $.iter($.range(1, $.len(sig)))) { if (!$.b($.ne($.get(sig, i), $.get(sig, $.sub(i, 1))))) continue; yield 1;} })()), $M_juego.SACUDIDA_VUELTAS);
}, ["d", "ahora"]);
$M_juego.CENTRO_RETENER = 2.0;
$M_juego.CENTRO_TAU = 0.8;
$M_juego.CONFIRMA_DIBUJO = 2;
$M_juego.MANO_RETENER = 0.5;
$M_juego.CONFIRMA_PULGAR = 4;
$M_juego.PULGAR_AFUERA = 0.62;
$M_juego.REARME = $.D([["R", 0.25], ["L", 0.1]]);
$M_juego.REFRACTARIO = $.D([["R", 0.55], ["L", 0.22]]);
$M_juego.GIRO_CALMA = 0.45;
$M_juego.GIRO_FIRME = 0.3;
$M_juego.BAJA_FIRME = 0.3;
$M_juego.MANOS_LIBRES = ["L"];
$M_juego.SEPARACION_MINIMA = 0.18;
$M_juego.VENTANA = 3;
$M_juego.PARADA = (() => { const $r = $.D(); for (const s_ of $.iter([1.0, (-1.0)])) { $r.set(s_, $np.diag([s_, (-1.0), $.neg(s_)]));} return $r; })();
$M_juego.frontal_cara = $.f(function frontal_cara$(J, lado, dorso, signo_lado = 1.0) {
  let _, actual, giro, giro_k, nx, ny, o, out, parada, rv, s_, x, y, $t17, $t18;
  J = $np.asarray(J, $np.float64);
  o = $.get(J, 0);
  y = $.sub($.get(J, [5, 9, 13, 17]).$mean(0), o);
  ny = $M_juego.largo_(y);
  if ($.b($.lt(ny, 1e-09))) {
    return J;
  }
  y = $.div(y, ny);
  x = $.sub($.get(J, 17), $.get(J, 5));
  x = $.sub(x, $.mul(y, $np.dot(x, y)));
  nx = $M_juego.largo_(x);
  if ($.b($.lt(nx, 1e-09))) {
    return J;
  }
  x = $.div(x, nx);
  actual = $np.array([x, y, $M_juego.cruz(x, y)]).T;
  for (const $t16 of $.iter([1.0, (-1.0)])) {
    s_ = $t16;
    parada = $.get($M_juego.PARADA, s_);
    giro = $.matmul(parada, actual.T);
    $t17 = $.arr($cv2.Rodrigues(giro), 2); rv = $t17[0]; _ = $t17[1];
    $t18 = $.arr($cv2.Rodrigues($.mul(rv, $M_juego.FRENTE_FUERZA)), 2); giro_k = $t18[0]; _ = $t18[1];
    out = $.add(o, $.matmul($.sub(J, o), giro_k.T));
    if ($.b($.eq($.ge($.mul($M_juego.palm_to_cam(out, $.eq(lado, "R")), signo_lado), 0), $.bool(dorso)))) {
      return out;
    }
  }
  return out;
}, ["J", "lado", "dorso", "signo_lado"]);
$M_juego.clave = $.f(function clave$(dedos, cara, invertir = true) {
  let p;
  p = $.eq(cara, "palma");
  if ($.b(invertir)) {
    p = !$.b(p);
  }
  return $.mod("%s|%s", [dedos, ($.b(p) ? "p" : "d")]);
}, ["dedos", "cara", "invertir"]);
$M_juego.Euro = $.clase(class Euro$ extends $.base($.Objeto) {
  __init__(corte = 5.0, beta = 6.0, corte_d = 1.0) {
    const self = this;
    let $t19, $t20;
    $t19 = $.arr([corte, beta, corte_d], 3); self.corte = $t19[0]; self.beta = $t19[1]; self.corte_d = $t19[2];
    $t20 = null; self.x = $t20; self.dx = $t20;
    self.t = null;
  }
  static _alfa(corte, dt) {
    let tau;
    tau = $.div(1.0, $.mul($.mul(2.0, $np.pi), corte));
    return $.div(1.0, $.add(1.0, $.div(tau, $.max(dt, 1e-06))));
  }
  __call__(x, t) {
    const self = this;
    let a, corte, d, dt, rapido, $t21, $t22, $t23;
    x = $np.asarray(x, $np.float64);
    if (((self.x == null) || (self.t == null) || $.b($.le(t, self.t)))) {
      $t21 = $.arr([x.$copy(), $np.zeros_like(x), t], 3); self.x = $t21[0]; self.dx = $t21[1]; self.t = $t21[2];
      return self.x;
    }
    dt = $.sub(t, self.t);
    self.t = t;
    d = $.div($.sub(x, self.x), dt);
    $t22 = self; $t22.dx = $.iadd($t22.dx, $.mul(self._alfa(self.corte_d, dt), $.sub(d, self.dx)));
    rapido = $np.sqrt($.mul(self.dx, self.dx).$sum((-1), new $.KW({"keepdims": true})));
    corte = $.add(self.corte, $.mul(self.beta, rapido));
    a = $.div(1.0, $.add(1.0, $.div($.div(1.0, $.mul($.mul(2.0, $np.pi), $np.maximum(corte, 1e-06))), $.max(dt, 1e-06))));
    $t23 = self; $t23.x = $.iadd($t23.x, $.mul(a, $.sub(x, self.x)));
    return self.x;
  }
}, {"__init__": ["corte", "beta", "corte_d"], "_alfa": ["corte", "dt"], "__call__": ["x", "t"]}, {});
$M_juego.coincide = $.f(function coincide$(pide, toco, mascara = null) {
  if ($.b($.ne($.get(pide, (-1)), $.get(toco, (-1))))) {
    return false;
  }
  if ((mascara == null)) {
    return $.eq($.get(pide, $.sl(null, 5, null)), $.get(toco, $.sl(null, 5, null)));
  }
  return $.all((function* () { for (const i of $.iter($.range(5))) { if (!$.b($.get(mascara, i))) continue; yield $.eq($.get(pide, i), $.get(toco, i));} })());
}, ["pide", "toco", "mascara"]);

// ---- manos3d
const $M_manos3d = {};
let $t81;
$M_manos3d.FINGERS = ["thumb", "index", "middle", "ring", "pinky"];
$M_manos3d.marco_mano = $.f(function marco_mano$(J) {
  let ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, k, n, nx, o, ox, oy, oz, xx, xy, xz, yx, yy, yz, $t24, $t25, $t26, $t27, $t28, $t29, $t30, $t31, $t32, $t33, $t34;
  J = $np.asarray(J, $np.float64);
  o = $.get(J, 0);
  $t24 = $.arr(o.$tolist(), 3); ox = $t24[0]; oy = $t24[1]; oz = $t24[2];
  $t25 = $.arr([$.get(J, 5).$tolist(), $.get(J, 9).$tolist(), $.get(J, 13).$tolist(), $.get(J, 17).$tolist()], 4); $t26 = $.arr($t25[0], 3); ax = $t26[0]; ay = $t26[1]; az = $t26[2]; $t27 = $.arr($t25[1], 3); bx = $t27[0]; by = $t27[1]; bz = $t27[2]; $t28 = $.arr($t25[2], 3); cx = $t28[0]; cy = $t28[1]; cz = $t28[2]; $t29 = $.arr($t25[3], 3); dx = $t29[0]; dy = $t29[1]; dz = $t29[2];
  $t30 = $.arr([$.sub($.div($.add($.add($.add(ax, bx), cx), dx), 4.0), ox), $.sub($.div($.add($.add($.add(ay, by), cy), dy), 4.0), oy), $.sub($.div($.add($.add($.add(az, bz), cz), dz), 4.0), oz)], 3); yx = $t30[0]; yy = $t30[1]; yz = $t30[2];
  n = $math.sqrt($.add($.add($.mul(yx, yx), $.mul(yy, yy)), $.mul(yz, yz)));
  if (!$.b($.ge(n, 1e-09))) {
    return null;
  }
  $t31 = $.arr([$.div(yx, n), $.div(yy, n), $.div(yz, n)], 3); yx = $t31[0]; yy = $t31[1]; yz = $t31[2];
  $t32 = $.arr([$.sub(dx, ax), $.sub(dy, ay), $.sub(dz, az)], 3); xx = $t32[0]; xy = $t32[1]; xz = $t32[2];
  k = $.add($.add($.mul(xx, yx), $.mul(xy, yy)), $.mul(xz, yz));
  $t33 = $.arr([$.sub(xx, $.mul(yx, k)), $.sub(xy, $.mul(yy, k)), $.sub(xz, $.mul(yz, k))], 3); xx = $t33[0]; xy = $t33[1]; xz = $t33[2];
  nx = $math.sqrt($.add($.add($.mul(xx, xx), $.mul(xy, xy)), $.mul(xz, xz)));
  if (!$.b($.ge(nx, 1e-09))) {
    return null;
  }
  $t34 = $.arr([$.div(xx, nx), $.div(xy, nx), $.div(xz, nx)], 3); xx = $t34[0]; xy = $t34[1]; xz = $t34[2];
  return [o, $np.array([[xx, yx, $.sub($.mul(xy, yz), $.mul(xz, yy))], [xy, yy, $.sub($.mul(xz, yx), $.mul(xx, yz))], [xz, yz, $.sub($.mul(xx, yy), $.mul(xy, yx))]]), n];
}, ["J"]);
$M_manos3d.DEDOS_JUNTOS_MANO = $.D([["R", 1.0], ["L", 1.0]]);
$M_manos3d.DEDOS_QUIETOS = true;
$M_manos3d.PALMA_Z = $.D([["R", (-1.0)], ["L", 1.0]]);
$M_manos3d.UNA_CENTRAR = 0.7;
$M_manos3d.UNA_ANCHO = 0.7;
$M_manos3d.UNA_VISIBLE = 0.75;
$M_manos3d.UNA_FRENTE = 0.4;
$M_manos3d.UNA_BORDE = 0.55;
$M_manos3d.PLIEGUE_ANCHO = 1.1;
$M_manos3d.PLIEGUE_GANANCIA = 0.8;
$M_manos3d.MUESTRAS_TRAZO = 30;
$M_manos3d._curvas = $.f(function _curvas$(Ps, n) {
  let E, f, i, m, p0, p1, p2, p3, s_, t, t2, t3, $t35, $t36;
  m = $.get(Ps.shape, 1);
  if ($.b($.lt(m, 3))) {
    f = $.get($np.linspace(0, 1, n), $.ix(null, $.sl(null, null, null), null));
    return $.add($.mul($.get(Ps, $.ix($.sl(null, null, null), $.sl(null, 1, null))), $.sub(1, f)), $.mul($.get(Ps, $.ix($.sl(null, null, null), $.sl((-1), null, null))), f));
  }
  E = $np.concatenate([$.sub($.mul(2, $.get(Ps, $.ix($.sl(null, null, null), $.sl(null, 1, null)))), $.get(Ps, $.ix($.sl(null, null, null), $.sl(1, 2, null)))), Ps, $.sub($.mul(2, $.get(Ps, $.ix($.sl(null, null, null), $.sl((-1), null, null)))), $.get(Ps, $.ix($.sl(null, null, null), $.sl((-2), (-1), null))))], 1);
  s_ = $np.linspace(0, $.sub(m, 1), n);
  i = $np.minimum(s_.$astype($.int), $.sub(m, 2));
  t = $.get($.sub(s_, i), $.ix(null, $.sl(null, null, null), null));
  $t35 = $.arr([$.get(E, $.ix($.sl(null, null, null), i)), $.get(E, $.ix($.sl(null, null, null), $.add(i, 1))), $.get(E, $.ix($.sl(null, null, null), $.add(i, 2))), $.get(E, $.ix($.sl(null, null, null), $.add(i, 3)))], 4); p0 = $t35[0]; p1 = $t35[1]; p2 = $t35[2]; p3 = $t35[3];
  $t36 = $.arr([$.mul(t, t), $.mul($.mul(t, t), t)], 2); t2 = $t36[0]; t3 = $t36[1];
  return $.mul(0.5, $.add($.add($.add($.mul(2, p1), $.mul($.add($.neg(p0), p2), t)), $.mul($.sub($.add($.sub($.mul(2, p0), $.mul(5, p1)), $.mul(4, p2)), p3), t2)), $.mul($.add($.sub($.add($.neg(p0), $.mul(3, p1)), $.mul(3, p2)), p3), t3)));
}, ["Ps", "n"]);
$M_manos3d.ANILLO_VUELTAS = [1298, 40, 9];
$M_manos3d.ANILLO_PIEDRA_V = [3, 25];
$M_manos3d.ESPEJAR_DERECHA = true;
$M_manos3d.ESPEJO = $np.array([1.0, 1.0, (-1.0)]);
$M_manos3d._solo_izquierda = $.f(function _solo_izquierda$(modelo) {
  let AL, AR, e, $t37;
  e = modelo.$get("_solo_izq");
  if ((e == null)) {
    $t37 = $.arr([$.get($.get(modelo, "L"), 0), $.get($.get(modelo, "R"), 0)], 2); AL = $t37[0]; AR = $t37[1];
    e = $.gt($np.linalg.norm($.sub(AL, $.mul(AR, $M_manos3d.ESPEJO)), new $.KW({"axis": 1})), 0.5);
    $.set_(modelo, "_solo_izq", e);
  }
  return e;
}, ["modelo"]);
$M_manos3d.PULGAR_LIKE_GROSOR = 1.0;
$M_manos3d.PULGAR_LIKE_SUELTA = 1.0;
$M_manos3d.PULGAR_LIKE_SUELTA_ANCHO = 0.25;
$M_manos3d.PULGAR_LIKE_SUELTA_HASTA = 0.9;
$M_manos3d.PULGAR_LIKE_PUNTA = 1.15;
$M_manos3d.PULGAR_LIKE_ROLL = 0.0;
$M_manos3d._pulgar_like_forma = $.f(function _pulgar_like_forma$(V, SW, like) {
  let P, R, X, Y, Yp, _, ax, c, extra, g, nucleo, perp, rampa, resto, sel, sm, t, t0, t1, tc, tn, vt, w, w2, ww, $t38, $t39, $t40;
  w = $np.clip($.get(SW, $.ix($.sl(null, null, null), $.sl(0, 3, null))).$sum(1), 0.0, 1.0);
  w2 = $np.clip($.get(SW, $.ix($.sl(null, null, null), $.sl(1, 3, null))).$sum(1), 0.0, 1.0);
  nucleo = $.gt(w2, 0.9);
  if ($.b($.lt(nucleo.$sum(), 10))) {
    return V;
  }
  P = $.get(V, nucleo);
  c = P.$mean(0);
  $t38 = $.arr($np.linalg.svd($.sub(P, c), new $.KW({"full_matrices": false})), 3); _ = $t38[0]; _ = $t38[1]; vt = $t38[2];
  ax = $.get(vt, 0);
  sel = $.gt(w, 0.0001);
  X = $.sub($.get(V, sel), c);
  t = $.matmul(X, ax);
  perp = $.sub(X, $.mul($.get(t, $.ix($.sl(null, null, null), null)), ax));
  g = $.add(1.0, $.mul($.sub($M_manos3d.PULGAR_LIKE_GROSOR, 1.0), like));
  R = $.get($cv2.Rodrigues($.mul($.mul(ax, $np.radians($M_manos3d.PULGAR_LIKE_ROLL)), like)), 0);
  Y = $.add($.add(c, $.mul($.get(t, $.ix($.sl(null, null, null), null)), ax)), $.matmul($.mul(perp, g), R.T));
  V = V.$copy();
  tc = $.sub($.matmul(P, ax), $.matmul(c, ax));
  $t39 = $.arr([$.float(tc.$min()), $.float(tc.$max())], 2); t0 = $t39[0]; t1 = $t39[1];
  resto = ($.b($.lt(w, 0.001).$any()) ? $.get(V, $.lt(w, 0.001)).$mean(0) : c);
  if ($.b($.gt($.matmul($.sub(resto, c), ax), 0))) {
    $t40 = $.arr([$.neg(t), $.neg(t1), $.neg(t0)], 3); t = $t40[0]; t0 = $t40[1]; t1 = $t40[2];
  }
  rampa = $np.clip($.div($.sub(t, $.sub(t0, $.mul(0.35, $.sub(t1, t0)))), $.add($.mul(0.6, $.sub(t1, t0)), 1e-09)), 0.0, 1.0);
  if ($.b($.ne($M_manos3d.PULGAR_LIKE_PUNTA, 1.0))) {
    tn = $np.clip($.div($.sub(t, t0), $.add($.sub(t1, t0), 1e-09)), 0.0, 1.0);
    sm = $.mul($.mul(tn, tn), $.sub(3.0, $.mul(2.0, tn)));
    extra = $.add(1.0, $.mul($.mul($.sub($M_manos3d.PULGAR_LIKE_PUNTA, 1.0), like), $np.clip($.div($.sub(sm, 0.45), 0.55), 0.0, 1.0)));
    Yp = $.sub($.sub(Y, c), $.mul($.get($.matmul($.sub(Y, c), ax), $.ix($.sl(null, null, null), null)), ax));
    Y = $.add(Y, $.mul(Yp, $.get($.sub(extra, 1.0), $.ix($.sl(null, null, null), null))));
  }
  ww = $.get($.mul($.get(w, sel), rampa), $.ix($.sl(null, null, null), null));
  $.set_(V, sel, $.add($.get(V, sel), $.mul(ww, $.sub(Y, $.get(V, sel)))));
  return V;
}, ["V", "SW", "like"]);
$M_manos3d.ANILLO_PUNO = 0.2;
$M_manos3d.ANILLO_PUNO_SOLO = [0.0, 0.0];
$M_manos3d.ANILLO_PUNO_FUERA = 0.06;
$M_manos3d.ANILLO_PUNO_JUNTA = [0.0, 0.65, 60.0, 0.15];
$M_manos3d._ANILLO_EJE = [];
$M_manos3d.DEDOS_PUNO_GRUESOS = 1.0;
$M_manos3d.PUNO_MAS = 0.08;
$M_manos3d.PUNO_MAS_DEDO = [1.0, 1.0, 1.0, 0.0];
$M_manos3d.PUNO_EXTRA = 0.15;
$M_manos3d._anillo_puno = $.f(function _anillo_puno$(modelo, lado, A, f, solo) {
  let ax, c, d, e2, fuera, k0, k1, np_, nv, piedra, q, qn, ra, s0, s1, t0, t1, th, tn, v0, $t41, $t42, $t43, $t44, $t45, $t46, $t47, $t48, $t49;
  $t41 = $.arr($M_manos3d.ANILLO_VUELTAS, 3); v0 = $t41[0]; nv = $t41[1]; np_ = $t41[2];
  if ((!$.b($M_manos3d._ANILLO_EJE) || $.b($.ne(lado, "L")) || $.b($.lt($.len(A), $.add(v0, $.mul(nv, np_)))))) {
    return A;
  }
  $t42 = $.arr($M_manos3d._ANILLO_EJE, 2); c = $t42[0]; ax = $t42[1];
  A = A.$copy();
  d = $.sub($.get(A, $.sl(v0, $.add(v0, $.mul(nv, np_)), null)), c);
  q = $.sub(d, $np.outer($.matmul(d, ax), ax));
  fuera = $.sub($np.array([1.0, 0.0, 0.0]), $.mul($.get(ax, 0), ax));
  fuera = $.idiv(fuera, $np.linalg.norm(fuera));
  e2 = $np.cross(ax, fuera);
  th = $np.arctan2($.matmul(q, e2), $.matmul(q, fuera));
  $t43 = $.arr($M_manos3d.ANILLO_PIEDRA_V, 2); s0 = $t43[0]; s1 = $t43[1];
  piedra = $np.zeros($.len(q), $.bool);
  $.set_(piedra, $.sl($.mul(s0, np_), $.mul($.add(s1, 1), np_), null), true);
  $t44 = $.arr($M_manos3d.ANILLO_PUNO_JUNTA, 4); t0 = $t44[0]; k0 = $t44[1]; t1 = $t44[2]; k1 = $t44[3];
  $t45 = $.arr([$np.radians(t0), $np.radians(t1)], 2); t0 = $t45[0]; t1 = $t45[1];
  tn = $np.where($.lt(th, t0), $.add(t0, $.mul($.sub(th, t0), $.sub(1.0, $.mul(k0, f)))), $np.where($.gt(th, t1), $.add(t1, $.mul($.sub(th, t1), $.sub(1.0, $.mul(k1, f)))), th));
  ra = $np.linalg.norm(q, new $.KW({"axis": 1}));
  qn = $.mul($.get(ra, $.ix($.sl(null, null, null), null)), $.add($.mul($.get($np.cos(tn), $.ix($.sl(null, null, null), null)), fuera), $.mul($.get($np.sin(tn), $.ix($.sl(null, null, null), null)), e2)));
  $t46 = A; $t47 = $.sl(v0, $.add(v0, $.mul(nv, np_)), null); $.set_($t46, $t47, $.iadd($.get($t46, $t47), $np.where($.get(piedra, $.ix($.sl(null, null, null), null)), $.sub(qn, q), 0.0)));
  q = $np.where($.get(piedra, $.ix($.sl(null, null, null), null)), qn, q);
  $t48 = A; $t49 = $.sl(v0, $.add(v0, $.mul(nv, np_)), null); $.set_($t48, $t49, $.iadd($.get($t48, $t49), $.add($.mul(q, $.mul($.add($M_manos3d.ANILLO_PUNO, $.mul($.get($M_manos3d.ANILLO_PUNO_SOLO, 0), solo)), f)), $.mul(fuera, $.mul($.add($M_manos3d.ANILLO_PUNO_FUERA, $.mul($.get($M_manos3d.ANILLO_PUNO_SOLO, 1), solo)), f)))));
  return A;
}, ["modelo", "lado", "A", "f", "solo"]);
$M_manos3d.PUNO_JUNTA = 0.15;
$M_manos3d.PUNO_GIRO = 0.0;
$M_manos3d._girar_dedos_puno = $.f(function _girar_dedos_puno$(V, SW, PIV, c) {
  let X, Y, a, ca, i, p, sa, sel, todos, w, $t51;
  todos = $.float($np.clip($.div($.sub($np.min($.get(c, $.sl(1, 5, null))), 0.6), 0.3), 0.0, 1.0));
  if ($.b($.le(todos, 0))) {
    return V;
  }
  V = V.$copy();
  for (const $t50 of $.iter($.range(1, 5))) {
    i = $t50;
    w = $np.clip($.get(SW, $.ix($.sl(null, null, null), $.sl($.mul(3, i), $.add($.mul(3, i), 3), null))).$sum(1), 0.0, 1.0);
    sel = $.gt(w, 0.001);
    p = $.get(PIV, $.mul(3, i));
    a = $.mul($np.radians($M_manos3d.PUNO_GIRO), todos);
    $t51 = $.arr([$np.cos(a), $np.sin(a)], 2); ca = $t51[0]; sa = $t51[1];
    X = $.sub($.get(V, sel), p);
    Y = X.$copy();
    $.set_(Y, $.ix($.sl(null, null, null), 0), $.sub($.mul(ca, $.get(X, $.ix($.sl(null, null, null), 0))), $.mul(sa, $.get(X, $.ix($.sl(null, null, null), 1)))));
    $.set_(Y, $.ix($.sl(null, null, null), 1), $.add($.mul(sa, $.get(X, $.ix($.sl(null, null, null), 0))), $.mul(ca, $.get(X, $.ix($.sl(null, null, null), 1)))));
    $.set_(V, sel, $.add($.get(V, sel), $.mul($.get($.get(w, sel), $.ix($.sl(null, null, null), null)), $.sub(Y, X))));
  }
  return V;
}, ["V", "SW", "PIV", "c"]);
$M_manos3d.PUNO_DIAGONAL = 0.0;
$M_manos3d._diagonal_puno = $.f(function _diagonal_puno$(V, SW, PIV, c) {
  let baj, i, lado_m, sel, todos, w, y0, $t53, $t54;
  todos = $.float($np.clip($.div($.sub($np.min($.get(c, $.sl(1, 5, null))), 0.6), 0.3), 0.0, 1.0));
  if ($.b($.le(todos, 0))) {
    return V;
  }
  V = V.$copy();
  lado_m = $.or($np.sign($.sub($.get($.get(PIV, 12), 0), $.get($.get(PIV, 3), 0))), () => 1.0);
  for (const $t52 of $.iter($.range(1, 5))) {
    i = $t52;
    w = $np.clip($.get(SW, $.ix($.sl(null, null, null), $.sl($.mul(3, i), $.add($.mul(3, i), 3), null))).$sum(1), 0.0, 1.0);
    sel = $.gt(w, 0.001);
    y0 = $.get($.get(PIV, $.mul(3, i)), 1);
    baj = $np.clip($.sub(y0, $.get(V, $.ix(sel, 1))), 0.0, null);
    $t53 = V; $t54 = $.ix(sel, 0); $.set_($t53, $t54, $.iadd($.get($t53, $t54), $.mul($.mul($.mul($.mul(lado_m, $M_manos3d.PUNO_DIAGONAL), todos), baj), $.get(w, sel))));
  }
  return V;
}, ["V", "SW", "PIV", "c"]);
$M_manos3d.PUNO_MENIQUE_METE = $.D([["L", [0.12, 0.18, 0.09]]]);
$M_manos3d._LADO_REAL = null;
$M_manos3d._meter_menique = $.f(function _meter_menique$(V, SW, PIV, c, m_, palma_z) {
  let d, ha, r, sel, todos, w, $t55, $t56;
  if (!$.b(m_)) {
    return V;
  }
  todos = $.float($np.clip($.div($.sub($np.min($.get(c, $.sl(1, 5, null))), 0.6), 0.3), 0.0, 1.0));
  if ($.b($.le(todos, 0))) {
    return V;
  }
  w = $np.clip($.get(SW, $.ix($.sl(null, null, null), $.sl(12, 15, null))).$sum(1), 0.0, 1.0);
  sel = $.gt(w, 0.001);
  if (!$.b(sel.$any())) {
    return V;
  }
  V = V.$copy();
  ha = $np.asarray($.sub($.get(PIV, 9), $.get(PIV, 12)), $np.float64).$copy();
  $.set_(ha, 2, 0.0);
  ha = $.idiv(ha, $.add($np.linalg.norm(ha), 1e-09));
  r = $.div($.add($.add($.mul(0.2, $.get(SW, $.ix(sel, 12))), $.mul(0.65, $.get(SW, $.ix(sel, 13)))), $.mul(1.0, $.get(SW, $.ix(sel, 14)))), $np.maximum($.get(w, sel), 1e-06));
  d = $.add($.mul(ha, $.get(m_, 0)), $np.array([0.0, $.neg((($.len(m_) > 2) ? $.get(m_, 2) : 0.0)), $.mul($.neg(palma_z), $.get(m_, 1))]));
  $t55 = V; $t56 = sel; $.set_($t55, $t56, $.iadd($.get($t55, $t56), $.mul($.get($.mul($.mul(todos, $.get(w, sel)), r), $.ix($.sl(null, null, null), null)), $.get(d, $.ix(null, $.sl(null, null, null))))));
  if (($M_manos3d.PUNO_MENIQUE_CORTE != null)) {
    $M_manos3d._cortar_menique(V, SW, w, todos);
  }
  return V;
}, ["V", "SW", "PIV", "c", "m_", "palma_z"]);
$M_manos3d.PUNTAS_ARCO = $.D([["L", $.D([[2, [1.15, 0.0, 0.05, 0.0]], [3, [1.2, 0.13, 0.05, 0.0]]])], ["R", $.D([[2, [1.15, 0.0, 0.05, 0.46]], [3, [1.2, 0.0, 0.05, 0.0]]])]]);
$M_manos3d._puntas_en_arco = $.f(function _puntas_en_arco$(V, SW, c, lado) {
  let alto, b, borde, corta, costado, d, ds, fin, hi, hw, i, ip, lo, p, pasa, q, queda, r, s, sc, sube, t, todos, tope, w0, wm, wp, x, z, $t58, $t59, $t60, $t61, $t62, $t63, $t64, $t65, $t66, $t67, $t68;
  todos = $.float($np.clip($.div($.sub($np.min($.get(c, $.sl(1, 5, null))), 0.6), 0.3), 0.0, 1.0));
  if ((!$.b($M_manos3d.PUNTAS_ARCO) || !$.b($M_manos3d.PUNTAS_ARCO.$get(lado)) || $.b($.le(todos, 0.0)))) {
    return V;
  }
  V = V.$copy();
  for (const $t57 of $.iter($.get($M_manos3d.PUNTAS_ARCO, lado).$items())) {
    $t58 = $.arr($t57, 2); i = $t58[0]; $t59 = $.arr($t58[1], 4); alto = $t59[0]; corta = $t59[1]; queda = $t59[2]; costado = $t59[3];
    $t60 = $.arr([$.get(SW, $.ix($.sl(null, 778, null), $.add($.mul(3, i), 1))), $.get(SW, $.ix($.sl(null, 778, null), $.add($.mul(3, i), 2)))], 2); wm = $t60[0]; wp = $t60[1];
    ip = $.get($np.nonzero($.gt(wp, 0.5)), 0);
    b = $.get(V, ip).$mean(0);
    d = $.sub(b, $.get($.get(V, $.sl(null, 778, null)), $.gt(wm, 0.6)).$mean(0));
    $.set_(d, 2, 0.0);
    d = $.idiv(d, $.add($np.linalg.norm(d), 1e-09));
    p = $np.array([$.neg($.get(d, 1)), $.get(d, 0), 0.0]);
    q = $.sub($.get(V, ip), b);
    $t61 = $.arr([$.matmul(q, d), $.matmul(q, p)], 2); t = $t61[0]; s = $t61[1];
    $t62 = $.arr([$.float(t.$max()), $.float($np.ptp(s))], 2); fin = $t62[0]; w0 = $t62[1];
    z = $.and_($.gt(t, $.sub(fin, $.mul(1.3, w0))), $.lt(t, $.sub(fin, $.mul(0.35, w0))));
    if ($.b($.lt(z.$sum(), 5))) {
      continue;
    }
    $t63 = $.arr([$.float($.get(s, z).$min()), $.float($.get(s, z).$max())], 2); lo = $t63[0]; hi = $t63[1];
    if ($.b($.gt(costado, 0.0))) {
      borde = $.add(lo, $.mul($.mul(costado, 0.5), $.sub(hi, lo)));
      sube = $np.clip($.div($.sub(t, $.sub(fin, $.mul(1.5, w0))), $.mul(0.6, w0)), 0.0, 1.0);
      ds = $.mul($.mul($.mul($np.maximum($.sub(borde, s), 0.0), $.sub(1.0, queda)), sube), $np.minimum($.mul($.get(wp, ip), 1.2), 1.0));
      $t64 = V; $t65 = ip; $.set_($t64, $t65, $.iadd($.get($t64, $t65), $.mul($.get($.mul(todos, ds), $.ix($.sl(null, null, null), null)), $.get(p, $.ix(null, $.sl(null, null, null))))));
      s = $.add(s, ds);
      lo = borde;
    }
    $t66 = $.arr([$.mul(0.5, $.add(lo, hi)), $.mul($.mul(0.5, $.sub(hi, lo)), 1.02)], 2); sc = $t66[0]; hw = $t66[1];
    r = $.mul(alto, hw);
    x = $np.clip($.div($.sub(s, sc), hw), (-1.0), 1.0);
    tope = $.add($.sub($.sub(fin, $.mul(corta, hw)), r), $.mul(r, $np.sqrt($np.maximum($.sub(1.0, $.mul(x, x)), 0.0))));
    pasa = $.mul($np.maximum($.sub(t, tope), 0.0), $np.minimum($.mul($.get(wp, ip), 1.2), 1.0));
    $t67 = V; $t68 = ip; $.set_($t67, $t68, $.isub($.get($t67, $t68), $.mul($.get($.mul($.mul(todos, $.sub(1.0, queda)), pasa), $.ix($.sl(null, null, null), null)), $.get(d, $.ix(null, $.sl(null, null, null))))));
  }
  return V;
}, ["V", "SW", "c", "lado"]);
$M_manos3d.MENIQUE_FRENTE = [25.0, (-5.0), 0.06, 0.25];
$M_manos3d._menique_al_frente = $.f(function _menique_al_frente$(V, SW, PIV, c, palma_z) {
  let P, a, arriba, b, base, eje, giro, k, m, q, recto, sa, sale, sel, w, x, y, z, $t69, $t70;
  if (($M_manos3d.MENIQUE_FRENTE == null)) {
    return V;
  }
  q = ($.float($np.clip($.div($.sub($.get(c, 4), 0.6), 0.3), 0.0, 1.0)) * (1.0 - $.float($np.clip($.div($.sub($np.min($.get(c, $.sl(1, 5, null))), 0.6), 0.3), 0.0, 1.0))));
  if ($.b($.le(q, 0.0))) {
    return V;
  }
  $t69 = $.arr($M_manos3d.MENIQUE_FRENTE, 4); giro = $t69[0]; recto = $t69[1]; sale = $t69[2]; base = $t69[3];
  w = $.get(SW, $.ix($.sl(null, null, null), $.sl(12, 15, null))).$sum(1);
  sel = $.get($np.nonzero($.gt(w, 0.001)), 0);
  if (!$.b($.len(sel))) {
    return V;
  }
  V = V.$copy();
  k = $.mul(q, $.matmul($.get(SW, $.ix(sel, $.sl(12, 15, null))), $np.array([base, 1.0, 1.0])));
  m = $.gt($.get(SW, $.ix($.sl(null, 778, null), 13)), 0.6);
  eje = $.get($.get(V, $.sl(null, 778, null)), m).$mean(0);
  sa = ($.b($.gt($.get($.get(PIV, 12), 0), $.get($.get(PIV, 3), 0))) ? 1.0 : (-1.0));
  P = $.sub($.get(V, sel), eje);
  a = $.mul($.mul($.mul($np.radians(giro), k), palma_z), sa);
  $t70 = $.arr([$.add($.mul($.get(P, $.ix($.sl(null, null, null), 0)), $np.cos(a)), $.mul($.get(P, $.ix($.sl(null, null, null), 2)), $np.sin(a))), $.add($.mul($.neg($.get(P, $.ix($.sl(null, null, null), 0))), $np.sin(a)), $.mul($.get(P, $.ix($.sl(null, null, null), 2)), $np.cos(a)))], 2); x = $t70[0]; z = $t70[1];
  b = $.mul($.mul($np.radians(recto), k), sa);
  arriba = $np.array([0.0, (($.float($.sub($.get($.get(PIV, 13), 1), $.get($.get(PIV, 12), 1))) * 0.0) + 0.09)]);
  y = $.sub($.get(P, $.ix($.sl(null, null, null), 1)), $.get(arriba, 1));
  $.set_(V, $.ix(sel, 0), $.sub($.add($.get(eje, 0), $.mul(x, $np.cos(b))), $.mul(y, $np.sin(b))));
  $.set_(V, $.ix(sel, 1), $.add($.add($.add($.get(eje, 1), $.get(arriba, 1)), $.mul(x, $np.sin(b))), $.mul(y, $np.cos(b))));
  $.set_(V, $.ix(sel, 2), $.add($.add($.get(eje, 2), z), $.mul($.mul(palma_z, sale), k)));
  return V;
}, ["V", "SW", "PIV", "c", "palma_z"]);
$M_manos3d.PUNO_MENIQUE_CORTE = [0.042, 5.0, (-0.01), 1.5, 0.1, 0.5];
$M_manos3d.PUNO_MENIQUE_TRAMO = [[669, 682, 640, 684], [666, 666, 683, 687, 685]];
$M_manos3d._cortar_menique = $.f(function _cortar_menique$(V, SW, w, todos) {
  let a, b, cu, cz, d, ii, largo, mete, p, pasa, q, queda, s, sc, t, z, $t71, $t72, $t73, $t74, $t75;
  $t71 = $.arr($M_manos3d.PUNO_MENIQUE_CORTE, 6); largo = $t71[0]; cu = $t71[1]; sc = $t71[2]; cz = $t71[3]; queda = $t71[4]; mete = $t71[5];
  $t72 = $.arr([$.get(V, $.list($.get($M_manos3d.PUNO_MENIQUE_TRAMO, 0))).$mean(0), $.get(V, $.list($.get($M_manos3d.PUNO_MENIQUE_TRAMO, 1))).$mean(0)], 2); a = $t72[0]; b = $t72[1];
  d = $.sub(b, a);
  $.set_(d, 2, 0.0);
  d = $.idiv(d, $.add($np.linalg.norm(d), 1e-09));
  p = $np.array([$.neg($.get(d, 1)), $.get(d, 0), 0.0]);
  ii = $.get($np.nonzero($.and_($.gt(w, 0.5), $.gt($.get(SW, $.ix($.sl(null, null, null), $.sl(13, 15, null))).$sum(1), 0.5))), 0);
  q = $.sub($.get(V, ii), b);
  $t73 = $.arr([$.matmul(q, d), $.matmul(q, p), $.get(q, $.ix($.sl(null, null, null), 2))], 3); t = $t73[0]; s = $t73[1]; z = $t73[2];
  pasa = $np.maximum($.sub(t, $.sub($.sub(largo, $.mul(cu, $.pow($.sub(s, sc), 2))), $.mul(cz, $.pow(z, 2)))), 0.0);
  $t74 = V; $t75 = ii; $.set_($t74, $t75, $.iadd($.get($t74, $t75), $.mul($.get($.mul(todos, pasa), $.ix($.sl(null, null, null), null)), $.add($.mul($.neg($.sub(1.0, queda)), $.get(d, $.ix(null, $.sl(null, null, null)))), $.mul($.get($.mul(mete, $np.clip($.div($.sub(0.04, z), 0.1), 0.0, 1.0)), $.ix($.sl(null, null, null), null)), $np.array([0.0, 0.0, 1.0]))))));
}, ["V", "SW", "w", "todos"]);
$M_manos3d._juntar_dedos = $.f(function _juntar_dedos$(V, SW, c) {
  let cerr, cs, dx, g, i, medio, nuc, w, ws, $t76, $t79, $t80;
  g = (() => { const $r = []; for (const i of $.iter($.range(5))) { $r.push($.float($np.clip($.div($.sub($.get(c, i), 0.6), 0.3), 0.0, 1.0)));} return $r; })();
  if ($.b($.le($.max($.get(g, $.sl(1, 5, null))), 0))) {
    return V;
  }
  V = V.$copy();
  $t76 = $.arr([[], []], 2); cs = $t76[0]; ws = $t76[1];
  for (const $t77 of $.iter($.range(1, 5))) {
    i = $t77;
    w = $np.clip($.get(SW, $.ix($.sl(null, null, null), $.sl($.mul(3, i), $.add($.mul(3, i), 3), null))).$sum(1), 0.0, 1.0);
    nuc = $.gt(w, 0.85);
    cs.$append(($.b(nuc.$any()) ? $.get(V, $.ix(nuc, 0)).$mean() : 0.0));
    ws.$append(w);
  }
  cerr = (() => { const $r = []; for (const i of $.iter($.range(4))) { if (!$.b($.gt($.get(g, $.add(i, 1)), 0))) continue; $r.push(i);} return $r; })();
  if (($.len(cerr) < 2)) {
    return V;
  }
  medio = $.float($np.mean((() => { const $r = []; for (const i of $.iter(cerr)) { $r.push($.get(cs, i));} return $r; })()));
  for (const $t78 of $.iter(cerr)) {
    i = $t78;
    dx = $.mul($.mul($.sub(medio, $.get(cs, i)), $M_manos3d.PUNO_JUNTA), $.get(g, $.add(i, 1)));
    $t79 = V; $t80 = $.ix($.sl(null, null, null), 0); $.set_($t79, $t80, $.iadd($.get($t79, $t80), $.mul($.get(ws, i), dx)));
  }
  return V;
}, ["V", "SW", "c"]);
$M_manos3d.LIKE_COSTADO = true;
$t81 = $.arr([$np.array([(-0.91), (-0.32), 0.26]), $np.array([0.29, (-0.03), 0.96]), $np.array([(-0.3), 0.95, 0.12])], 3); $M_manos3d.LIKE_CAM = $t81[0]; $M_manos3d.LIKE_DER = $t81[1]; $M_manos3d.LIKE_ARR = $t81[2];
$M_manos3d.LIKE_ALISA = [14, 0.6, (-0.62)];
$M_manos3d.LIKE_ALISA_FIN = 5;
$M_manos3d.LIKE_PANZA = [0.09, 0.05, (-0.24), 0.4, 0.3, 0.32];
$M_manos3d.LIKE_LINEAS = $.D([["justa", $np.array([[0.0004, (-0.16)], [(-0.0048), (-0.13)], [0.0051, (-0.1)], [0.0363, (-0.07)], [0.0559, (-0.04)], [0.0617, (-0.01)], [0.0652, 0.02], [0.0688, 0.05], [0.0746, 0.08], [0.0817, 0.11], [0.0919, 0.14], [0.1198, 0.17], [0.1541, 0.2], [0.1635, 0.23], [0.1466, 0.26], [0.1218, 0.29], [0.1128, 0.32], [0.1152, 0.35], [0.1149, 0.38], [0.1063, 0.41], [0.0951, 0.44], [0.094, 0.47], [0.0907, 0.5], [0.0979, 0.53], [0.1313, 0.56], [0.1534, 0.59], [0.1363, 0.62], [0.094, 0.65], [0.0465, 0.68], [0.0107, 0.71], [(-0.0034), 0.74], [(-0.0139), 0.77], [(-0.028), 0.8]])], ["inflada", $np.array([[0.0055, (-0.16)], [(-0.0023), (-0.13)], [0.0064, (-0.1)], [0.0397, (-0.07)], [0.0613, (-0.04)], [0.07, (-0.01)], [0.0778, 0.02], [0.086, 0.05], [0.0955, 0.08], [0.1053, 0.11], [0.1196, 0.14], [0.15, 0.17], [0.1827, 0.2], [0.191, 0.23], [0.1754, 0.26], [0.1519, 0.29], [0.1457, 0.32], [0.1505, 0.35], [0.151, 0.38], [0.1413, 0.41], [0.1281, 0.44], [0.127, 0.47], [0.1221, 0.5], [0.1276, 0.53], [0.1641, 0.56], [0.1915, 0.59], [0.1736, 0.62], [0.1191, 0.65], [0.0561, 0.68], [0.012, 0.71], [(-0.0014), 0.74], [(-0.012), 0.77], [(-0.0269), 0.8]])]]);
$M_manos3d.LIKE_LINEA = $.get($M_manos3d.LIKE_LINEAS, "inflada");
$M_manos3d.LIKE_ADELANTE = [0.05, 0.22];
$M_manos3d.LIKE_LINEA_DESDE = 0.25;
$M_manos3d.LIKE_PUNTA = 0.55;
$M_manos3d._LIKE_PIEL = 906;
$M_manos3d._sua = $.f(function _sua$(a, b, x) {
  let t;
  t = $np.clip($.div($.sub(x, a), $.sub(b, a)), 0.0, 1.0);
  return $.mul($.mul(t, t), $.sub(3.0, $.mul(2.0, t)));
}, ["a", "b", "x"]);
$M_manos3d._like_datos = $.f(function _like_datos$(modelo, SW) {
  let A, E, Ef, Em, F, Ff, Fm, Fp, L, Q, Q2, S, W, a, b, d, frente, i_, ii, k, lam, mu, n, pasadas, w, $t83, $t84, $t85, $t88;
  d = modelo.$get("_like_datos");
  if ((d != null)) {
    return d;
  }
  n = $M_manos3d._LIKE_PIEL;
  F = $np.asarray($.get(modelo, "caras"));
  F = $.get(F, $.lt(F, n).$all(1));
  S = $np.zeros([n, n]);
  for (const $t82 of $.iter([[0, 1], [1, 2], [2, 0]])) {
    $t83 = $.arr($t82, 2); a = $t83[0]; b = $t83[1];
    $.set_(S, $.ix($.get(F, $.ix($.sl(null, null, null), a)), $.get(F, $.ix($.sl(null, null, null), b))), 1.0);
    $.set_(S, $.ix($.get(F, $.ix($.sl(null, null, null), b)), $.get(F, $.ix($.sl(null, null, null), a))), 1.0);
  }
  S = $.idiv(S, $.get($np.maximum(S.$sum(1), 1.0), $.ix($.sl(null, null, null), null)));
  A = $.get($np.asarray($.get($.get(modelo, "L"), 0), $np.float64), $.sl(null, n, null));
  W = $.get($np.asarray(SW, $np.float64), $.sl(null, n, null));
  w = $.mul($.mul($.mul($.mul($.sub(1.0, $M_manos3d._sua(0.1, 0.45, $.get(W, $.ix($.sl(null, null, null), $.sl(3, null, null))).$sum(1))), $.sub(1.0, $M_manos3d._sua(0.25, 0.75, $.get(W, $.ix($.sl(null, null, null), $.sl(1, 3, null))).$sum(1)))), $.sub(1.0, $M_manos3d._sua(0.72, 0.95, $.get(A, $.ix($.sl(null, null, null), 1))))), $M_manos3d._sua((-1.3), (-0.9), $.get(A, $.ix($.sl(null, null, null), 1)))), $np.maximum($M_manos3d._sua((-0.36), (-0.2), $.get(A, $.ix($.sl(null, null, null), 2))), $.sub(1.0, $M_manos3d._sua((-0.05), 0.1, $.get(A, $.ix($.sl(null, null, null), 1))))));
  $t84 = $.arr($M_manos3d.LIKE_ALISA, 3); pasadas = $t84[0]; lam = $t84[1]; mu = $t84[2];
  $t85 = $.arr([$np.eye(n), $.sub(S, $np.eye(n))], 2); Q = $t85[0]; L = $t85[1];
  Q2 = null;
  for (const $t86 of $.iter($.range(pasadas))) {
    i_ = $t86;
    if ($.b($.eq(i_, $M_manos3d.LIKE_ALISA_FIN))) {
      Q2 = Q.$copy();
    }
    for (const $t87 of $.iter([lam, mu])) {
      k = $t87;
      Q = $.add(Q, $.mul($.get($.mul(k, w), $.ix($.sl(null, null, null), null)), $.matmul(L, Q)));
    }
  }
  ii = $.get($np.nonzero($.gt(w, 1e-06)), 0);
  Fp = $.get(F, $.gt($.get(W, $.ix(F, $.sl(1, 3, null))).$sum(2), 0.5).$all(1));
  E = $np.concatenate([$.get(Fp, $.ix($.sl(null, null, null), [0, 1])), $.get(Fp, $.ix($.sl(null, null, null), [1, 2])), $.get(Fp, $.ix($.sl(null, null, null), [2, 0]))]);
  Fm = $.get(F, $.lt($.get(W, $.ix(F, $.sl(3, null, null))).$sum(2), 0.5).$all(1));
  Em = $np.concatenate([$.get(Fm, $.ix($.sl(null, null, null), [0, 1])), $.get(Fm, $.ix($.sl(null, null, null), [1, 2])), $.get(Fm, $.ix($.sl(null, null, null), [2, 0]))]);
  Ff = $.get(Fm, $.lt($.get(A, $.ix(Fm, 0)).$max(1), $.get($M_manos3d.LIKE_ADELANTE, 0)));
  Ef = $np.concatenate([$.get(Ff, $.ix($.sl(null, null, null), [0, 1])), $.get(Ff, $.ix($.sl(null, null, null), [1, 2])), $.get(Ff, $.ix($.sl(null, null, null), [2, 0]))]);
  frente = $.mul(w, $.sub(1.0, $M_manos3d._sua($.get($M_manos3d.LIKE_ADELANTE, 0), $.get($M_manos3d.LIKE_ADELANTE, 1), $.get(A, $.ix($.sl(null, null, null), 0)))));
  $t88 = $.dict(new $.KW({"ii": ii, "Q": $.get(Q, ii), "Q2": $.get(Q2, ii), "panza": $.mul(w, $M_manos3d._sua((-0.26), (-0.02), $.get(A, $.ix($.sl(null, null, null), 2)))), "E": E, "Em": Em, "mano": w, "Ef": Ef, "frente": frente, "pul": $.get(W, $.ix($.sl(null, null, null), $.sl(1, 3, null))).$sum(1), "yema": $.get(W, $.ix($.sl(null, null, null), 2))})); d = $t88; $.set_(modelo, "_like_datos", $t88);
  return d;
}, ["modelo", "SW"]);
$M_manos3d._al_contorno = $.f(function _al_contorno$(X, E, peso, linea, recorta) {
  let U, a, b, der, dr, dt, f, falta, hs, iz, izq, medio, ok, s, v, $t89, $t90, $t91;
  U = $np.stack([$.matmul(X, $M_manos3d.LIKE_DER), $.matmul(X, $M_manos3d.LIKE_ARR)], 1);
  hs = $np.linspace((-0.34), 0.8, 39);
  $t89 = $.arr([$.get(U, $.get(E, $.ix($.sl(null, null, null), 0))), $.get(U, $.get(E, $.ix($.sl(null, null, null), 1)))], 2); a = $t89[0]; b = $t89[1];
  dt = $.sub($.get(b, $.ix($.sl(null, null, null), 1)), $.get(a, $.ix($.sl(null, null, null), 1)));
  f = $.div($.sub($.get(hs, $.ix($.sl(null, null, null), null)), $.get(a, $.ix(null, $.sl(null, null, null), 1))), $np.where($.lt($np.abs(dt), 1e-09), 1e-09, dt));
  ok = $.and_($.ge(f, 0.0), $.le(f, 1.0));
  s = $.add($.get(a, $.ix(null, $.sl(null, null, null), 0)), $.mul(f, $.get($.sub($.get(b, $.ix($.sl(null, null, null), 0)), $.get(a, $.ix($.sl(null, null, null), 0))), $.ix(null, $.sl(null, null, null)))));
  $t90 = $.arr([$np.where(ok, s, (-9.0)).$max(1), $np.where(ok, s, 9.0).$min(1)], 2); der = $t90[0]; izq = $t90[1];
  falta = $.sub($np.interp(hs, $.get(linea, $.ix($.sl(null, null, null), 1)), $.get(linea, $.ix($.sl(null, null, null), 0))), der);
  if ($.b(recorta)) {
    falta = $.mul($np.minimum(falta, 0.0), $M_manos3d._sua((-0.34), (-0.14), hs));
  } else {
    falta = $.mul($np.where($.gt(der, (-8.0)), falta, 0.0), $M_manos3d._sua((-0.02), 0.18, hs));
  }
  falta = $.mul(falta, $.sub(1.0, $M_manos3d._sua(0.7, 0.8, hs)));
  falta = $np.convolve($np.pad(falta, 2, new $.KW({"mode": "edge"})), $.div($np.array([1.0, 2.0, 3.0, 2.0, 1.0]), 9.0), new $.KW({"mode": "valid"}));
  v = $.get(U, $.ix($.sl(null, null, null), 1));
  $t91 = $.arr([$np.interp(v, hs, $np.maximum(der, (-1.0))), $np.interp(v, hs, $np.minimum(izq, 1.0))], 2); dr = $t91[0]; iz = $t91[1];
  medio = $.add(iz, $.mul($M_manos3d.LIKE_LINEA_DESDE, $.sub(dr, iz)));
  return $.add(X, $.mul($.get($.mul($.mul($np.interp(v, hs, falta), $M_manos3d._sua(0.0, 1.0, $.div($.sub($.get(U, $.ix($.sl(null, null, null), 0)), medio), $np.maximum($.sub(dr, medio), 0.001)))), peso), $.ix($.sl(null, null, null), null)), $M_manos3d.LIKE_DER));
}, ["X", "E", "peso", "linea", "recorta"]);
$M_manos3d._like_costado = $.f(function _like_costado$(modelo, SW, V, like) {
  let E, T, U, X, a, arco, b, c, cam, cx, cy, d, dt, ej, f, fin, g, hc, hi, hw, k, lado, lo, m, n, nu, ok, pe, r, recta, rx, ry, s, s2, sc, t, t2, ts, u, vt, w, x, z, $t92, $t93, $t94, $t95, $t96, $t97, $t98, $t99, $t100, $t101, $t102;
  $t92 = $.arr([$M_manos3d._like_datos(modelo, SW), $M_manos3d._LIKE_PIEL], 2); d = $t92[0]; n = $t92[1];
  X = $.get(V, $.sl(null, n, null)).$copy();
  $t93 = $.arr($M_manos3d.LIKE_PANZA, 6); lado = $t93[0]; cam = $t93[1]; cx = $t93[2]; cy = $t93[3]; rx = $t93[4]; ry = $t93[5];
  g = $.mul($np.exp($.sub($.neg($.pow($.div($.sub($.get(X, $.ix($.sl(null, null, null), 0)), cx), rx), 2)), $.pow($.div($.sub($.get(X, $.ix($.sl(null, null, null), 1)), cy), ry), 2))), $.get(d, "panza"));
  X = $.iadd(X, $.mul($.get(g, $.ix($.sl(null, null, null), null)), $.add($.mul(lado, $M_manos3d.LIKE_DER), $.mul(cam, $M_manos3d.LIKE_CAM))));
  $.set_(X, $.get(d, "ii"), $.matmul($.get(d, "Q"), X));
  X = $M_manos3d._al_contorno(X, $.get(d, "Em"), $.get(d, "mano"), $M_manos3d.LIKE_LINEA, true);
  X = $M_manos3d._al_contorno(X, $.get(d, "Ef"), $.get(d, "frente"), $M_manos3d.LIKE_LINEA, false);
  $.set_(X, $.get(d, "ii"), $.matmul($.get(d, "Q2"), X));
  $t94 = $.arr([$.get(d, "pul"), $.get(d, "E")], 2); w = $t94[0]; E = $t94[1];
  nu = $.get($np.nonzero($.gt(w, 0.9)), 0);
  U = $np.stack([$.matmul(X, $M_manos3d.LIKE_DER), $.matmul(X, $M_manos3d.LIKE_ARR)], 1);
  c = $.get(U, $.gt($.get(d, "yema"), 0.6)).$mean(0);
  vt = $.get($.get($np.linalg.svd($.sub($.get(U, nu), $.get(U, nu).$mean(0)), new $.KW({"full_matrices": false})), 2), 0);
  ej = $.mul(vt, $np.sign($.get(vt, 1)));
  pe = $np.array([$.get(ej, 1), $.neg($.get(ej, 0))]);
  T = $np.stack([$.matmul($.sub(U, c), ej), $.matmul($.sub(U, c), pe)], 1);
  fin = $.float($.get(T, $.ix(nu, 0)).$max());
  ts = $np.linspace($.sub(fin, 0.42), $.sub(fin, 0.001), 40);
  $t95 = $.arr([$.get(T, $.get(E, $.ix($.sl(null, null, null), 0))), $.get(T, $.get(E, $.ix($.sl(null, null, null), 1)))], 2); a = $t95[0]; b = $t95[1];
  dt = $.sub($.get(b, $.ix($.sl(null, null, null), 0)), $.get(a, $.ix($.sl(null, null, null), 0)));
  f = $.div($.sub($.get(ts, $.ix($.sl(null, null, null), null)), $.get(a, $.ix(null, $.sl(null, null, null), 0))), $np.where($.lt($np.abs(dt), 1e-09), 1e-09, dt));
  ok = $.and_($.ge(f, 0.0), $.le(f, 1.0));
  s = $.add($.get(a, $.ix(null, $.sl(null, null, null), 1)), $.mul(f, $.get($.sub($.get(b, $.ix($.sl(null, null, null), 1)), $.get(a, $.ix($.sl(null, null, null), 1))), $.ix(null, $.sl(null, null, null)))));
  $t96 = $.arr([$np.where(ok, s, 9.0).$min(1), $np.where(ok, s, (-9.0)).$max(1)], 2); lo = $t96[0]; hi = $t96[1];
  $t97 = $.arr([$.mul(0.5, $.add(lo, hi)), $.mul(0.5, $.sub(hi, lo))], 2); sc = $t97[0]; hw = $t97[1];
  z = $.lt(ts, $.sub(fin, 0.22));
  recta = $np.polyfit($.get(ts, z), $.get(sc, z), 1);
  r = $.float($.get(hw, z).$mean());
  x = $.get($np.nonzero($.gt(w, 0.5)), 0);
  $t98 = $.arr([$.get(T, $.ix(x, 0)), $.get(T, $.ix(x, 1))], 2); t = $t98[0]; s = $t98[1];
  hc = $np.interp(t, ts, hw);
  u = $np.clip($.div($.sub(s, $np.interp(t, ts, sc)), $np.maximum(hc, 0.012)), (-1.0), 1.0);
  arco = $.mul(r, $np.sqrt($.sub(1.0, $.pow($np.clip($.div($.sub(t, $.sub(fin, r)), r), 0.0, 1.0), 2))));
  s2 = $.mul(u, $.add(hc, $.mul($M_manos3d.LIKE_PUNTA, $np.maximum($.sub(arco, hc), 0.0))));
  t2 = $np.minimum(t, $.add($.sub(fin, r), $.mul(r, $np.sqrt($.sub(1.0, $.pow($np.clip($.div(s2, $.mul(r, 1.03)), (-1.0), 1.0), 2))))));
  k = $.get($.mul($M_manos3d._sua($.sub(fin, 0.4), $.sub(fin, 0.18), t), $np.clip($.div($.sub($.get(w, x), 0.5), 0.4), 0.0, 1.0)), $.ix($.sl(null, null, null), null));
  m = $.mul(k, $.add($.mul($.get($.sub(t2, t), $.ix($.sl(null, null, null), null)), ej), $.mul($.get($.sub($.add(s2, $np.polyval(recta, t)), s), $.ix($.sl(null, null, null), null)), pe)));
  $t99 = X; $t100 = x; $.set_($t99, $t100, $.iadd($.get($t99, $t100), $.add($.mul($.get(m, $.ix($.sl(null, null, null), $.sl(null, 1, null))), $M_manos3d.LIKE_DER), $.mul($.get(m, $.ix($.sl(null, null, null), $.sl(1, null, null))), $M_manos3d.LIKE_ARR))));
  V = V.$copy();
  $t101 = V; $t102 = $.sl(null, n, null); $.set_($t101, $t102, $.iadd($.get($t101, $t102), $.mul(like, $.sub(X, $.get(V, $.sl(null, n, null))))));
  return V;
}, ["modelo", "SW", "V", "like"]);
$M_manos3d._posar_modelo = $.f(function _posar_modelo$(modelo, lado, cierre) {
  let A, Ae, Ag, C, Dp, SWe, SWf, V, W, abierto, baja_i, bl, c, f_, g_, garra, hu, i, k, ks, like, o, t_, todos_, tw, $t103, $t107, $t108, $t109;
  $t103 = $.arr($.get(modelo, lado), 3); A = $t103[0]; C = $t103[1]; W = $t103[2];
  c = $np.asarray((() => { const $r = []; for (const f of $.iter($M_manos3d.FINGERS)) { $r.push(cierre.$get(f, 0.0));} return $r; })(), $np.float64);
  garra = $.float(cierre.$get("_garra", 0.0));
  like = $.float(cierre.$get("_like", 0.0));
  if (($.b($.gt(like, 0)) && $.b($.eq(lado, "L")) && (modelo.$get("like_d") != null))) {
    A = $.add(A, $.mul(like, $.get(modelo, "like_d")));
  }
  if ($.b($.gt($M_manos3d.PUNO_EXTRA, 0))) {
    abierto = ($.float($np.clip($.div($.sub($np.max($.sub(1.0, $.get(c, $.sl(1, 5, null)))), 0.5), 0.4), 0.0, 1.0)) * $.float(cierre.$get("_dorso", 0.0)));
    if ($.b($.gt(abierto, 0))) {
      c = c.$copy();
      for (const $t104 of $.iter($.range(1, 5))) {
        i = $t104;
        $.set_(c, i, $.mul($.get(c, i), $.add(1.0, $.mul($.mul($M_manos3d.PUNO_EXTRA, abierto), $.float($np.clip($.div($.sub($.get(c, i), 0.8), 0.2), 0.0, 1.0))))));
      }
    }
  }
  if ($.b($.gt($M_manos3d.PUNO_MAS, 0))) {
    t_ = $.float($np.clip($.div($.sub($np.min($.get(c, $.sl(1, 5, null))), 0.6), 0.3), 0.0, 1.0));
    if ($.b($.gt(t_, 0))) {
      c = c.$copy();
      $.set_(c, $.sl(1, 5, null), $.mul($.get(c, $.sl(1, 5, null)), $.add(1.0, $.mul($.mul($np.asarray($M_manos3d.PUNO_MAS_DEDO), $M_manos3d.PUNO_MAS), t_))));
    }
  }
  hu = modelo.$get($.add("huesos_", lado));
  Dp = modelo.$get($.add("paralelos_", lado));
  if (((hu != null) && (Dp != null))) {
    o = $.add([0.0], (() => { const $r = []; for (const i of $.iter($.range(1, 5))) { $r.push((1.0 - $.float($np.clip($.div($.get(c, i), 0.5), 0.0, 1.0))));} return $r; })());
    k = $.mul($.mul($.mul($.mul($.float(cierre.$get("_junta", 1.0)), $.get(o, 1)), $.get(o, 2)), $.get(o, 3)), $.get(o, 4));
    ks = (() => { const $r = []; for (const i of $.iter($.range(5))) { $r.push(($.b($M_manos3d.DEDOS_QUIETOS) ? $.mul($.float(cierre.$get("_junta", 1.0)), $.get(o, i)) : k));} return $r; })();
    for (const $t105 of $.iter($.range(1, 5))) {
      i = $t105;
      if ($.b($.gt($.get(ks, i), 0.0001))) {
        A = $.add(A, $.mul($.get(Dp, i), $.get(ks, i)));
      }
    }
    if (($.in_("borde", Dp) && $.b($.gt($.get(ks, 4), 0.0001)))) {
      A = $.add(A, $.mul($.get(Dp, "borde"), $.get(ks, 4)));
    }
  }
  Ag = modelo.$get($.add("grueso_", lado));
  if (((hu != null) && (Ag != null) && $.b($.gt($M_manos3d.DEDOS_PUNO_GRUESOS, 0)))) {
    SWf = $.get(hu, 0);
    bl = $np.zeros($.len(A));
    todos_ = $.float($np.clip($.div($.sub($np.min($.get(c, $.sl(1, 5, null))), 0.6), 0.3), 0.0, 1.0));
    for (const $t106 of $.iter($.range(1, 5))) {
      i = $t106;
      g_ = $.mul($.float($np.clip($.div($.sub($.get(c, i), 0.5), 0.4), 0.0, 1.0)), todos_);
      if ($.b($.gt(g_, 0))) {
        bl = $.iadd(bl, $.mul($np.clip($.get(SWf, $.ix($.sl(null, null, null), $.sl($.mul(3, i), $.add($.mul(3, i), 3), null))).$sum(1), 0.0, 1.0), g_));
      }
    }
    if ($.b(bl.$any())) {
      A = $.add(A, $.mul($.sub(Ag, A), $.get($.mul($M_manos3d.DEDOS_PUNO_GRUESOS, $np.clip(bl, 0.0, 1.0)), $.ix($.sl(null, null, null), null))));
    }
  }
  if (((hu != null) && $.b($.gt($M_manos3d.ANILLO_PUNO, 0)) && $.b($.gt($.get(c, 4), 0.6)))) {
    A = $M_manos3d._anillo_puno(modelo, lado, A, $.float($np.clip($.div($.sub($.get(c, 4), 0.6), 0.3), 0.0, 1.0)), $.float($np.clip($.div($.sub(0.6, $.min($.get(c, $.sl(1, 4, null)))), 0.4), 0.0, 1.0)));
  }
  if ((hu != null)) {
    $t107 = $.arr($M_manos3d._piel_vecina(modelo, lado, A, $.get(hu, 0), $.get(hu, 1), c, garra), 2); SWe = $t107[0]; Ae = $t107[1];
    if (($.b($.gt(like, 0)) && $.b($.gt($M_manos3d.PULGAR_LIKE_SUELTA, 0)))) {
      SWe = SWe.$copy();
      tw = $.get(SWe, $.ix($.sl(null, null, null), $.sl(0, 3, null))).$sum(1);
      f_ = $.mul($.mul($np.clip($.div($.sub($M_manos3d.PULGAR_LIKE_SUELTA_HASTA, tw), $M_manos3d.PULGAR_LIKE_SUELTA_ANCHO), 0.0, 1.0), $M_manos3d.PULGAR_LIKE_SUELTA), like);
      $t108 = SWe; $t109 = $.ix($.sl(null, null, null), 0); $.set_($t108, $t109, $.imul($.get($t108, $t109), $.sub(1.0, f_)));
    }
    baja_i = $.mul($.mul($.mul($M_manos3d.INDICE_BAJA_CRUZA, $.float($np.clip($.div($.sub($.get(c, 0), 0.5), 0.4), 0.0, 1.0))), $.float($.get(c, 1))), $.float($.max($.sub(1.0, $.get(c, 2)), $.sub(1.0, $.get(c, 3)))));
    V = $.ckw($M_manos3d._posar_huesos, [Ae, SWe, $.get(hu, 1), $.get(hu, 2), c, $.get(hu, 3), $.get(hu, 4)], {"baja": $M_manos3d.PUNO_BAJA.$get(lado, 0.0), "baja_indice": baja_i, "adentro": modelo.$get($.add("pulgar_adentro_", lado)), "giro": $M_manos3d.PULGAR_GIRO_MANO.$get(lado, $M_manos3d.PULGAR_GIRO), "garra": garra, "palma_z": $M_manos3d.PALMA_Z.$get(lado, 1.0), "apretar": $M_manos3d.GARRA_APRETAR_MANO.$get(lado), "like": like, "punta": $M_manos3d.PUNO_PUNTA_DEDO.$get($.or($M_manos3d._LADO_REAL, () => lado))});
    if (($.b($.gt(garra, 0)) && $.b($.gt($M_manos3d.PIEL_VECINA_PLANO, 0)))) {
      V = $M_manos3d._cerrar_hueco(modelo, lado, A, $.get(hu, 0), $.get(hu, 1), c, garra, V);
    }
    if ($.b($.gt($M_manos3d.PULGAR_SOSTIENE, 0))) {
      V = $M_manos3d._pulgar_sostiene(modelo, lado, A, $.get(hu, 0), $.get(hu, 1), c, garra, V);
    }
    if (($.b($.gt(like, 0)) && ($.b($.ne($M_manos3d.PULGAR_LIKE_GROSOR, 1.0)) || $.b($.ne($M_manos3d.PULGAR_LIKE_ROLL, 0.0))))) {
      V = $M_manos3d._pulgar_like_forma(V, SWe, like);
    }
    if ($.b($.gt($M_manos3d.PUNO_JUNTA, 0))) {
      V = $M_manos3d._juntar_dedos(V, SWe, c);
    }
    if ($.b($.ne($M_manos3d.PUNO_GIRO, 0))) {
      V = $M_manos3d._girar_dedos_puno(V, SWe, $.get(hu, 1), c);
    }
    if ($.b($.ne($M_manos3d.PUNO_DIAGONAL, 0))) {
      V = $M_manos3d._diagonal_puno(V, SWe, $.get(hu, 1), c);
    }
    if ($.b($M_manos3d.PUNO_MENIQUE_METE.$get($.or($M_manos3d._LADO_REAL, () => lado)))) {
      V = $M_manos3d._meter_menique(V, SWe, $.get(hu, 1), c, $M_manos3d.PUNO_MENIQUE_METE.$get($.or($M_manos3d._LADO_REAL, () => lado)), $M_manos3d.PALMA_Z.$get(lado, 1.0));
    }
    V = $M_manos3d._puntas_en_arco(V, SWe, c, $.or($M_manos3d._LADO_REAL, () => lado));
    V = $M_manos3d._menique_al_frente(V, SWe, $.get(hu, 1), c, $M_manos3d.PALMA_Z.$get(lado, 1.0));
    if (($.b($.gt(like, 0)) && $.b($M_manos3d.LIKE_COSTADO) && $.b($.eq(lado, "L")))) {
      V = $M_manos3d._like_costado(modelo, $.get(hu, 0), V, like);
    }
  } else {
    k = $.get($.matmul(W, c), $.ix($.sl(null, null, null), null));
    V = $.add(A, $.mul(k, $.sub(C, A)));
  }
  return V;
}, ["modelo", "lado", "cierre"]);
$M_manos3d.PIEL_VECINA = 0.0;
$M_manos3d.PIEL_VECINA_PARES = [[1, 2], [2, 3], [3, 4]];
$M_manos3d.PIEL_VECINA_MARGEN = 0.03;
$M_manos3d.PIEL_VECINA_DESDE = [0.0, 0.2];
$M_manos3d.PIEL_VECINA_MEMBRANA = 0.0;
$M_manos3d._dist_eje = $.f(function _dist_eje$(X, PIV, i) {
  let P, a, ab, b, d, p, t, $t111;
  X = $.get(X, $.ix($.sl(null, null, null), $.sl(null, 2, null)));
  p = $.get(PIV, $.ix($.sl($.mul(3, i), $.add($.mul(3, i), 3), null), $.sl(null, 2, null)));
  P = $np.vstack([p, $.add($.get(p, 2), $.sub($.get(p, 2), $.get(p, 1)))]);
  d = $np.full($.len(X), $np.inf);
  for (const $t110 of $.iter($.zip($.get(P, $.sl(null, (-1), null)), $.get(P, $.sl(1, null, null))))) {
    $t111 = $.arr($t110, 2); a = $t111[0]; b = $t111[1];
    ab = $.sub(b, a);
    t = $np.clip($.div($.matmul($.sub(X, a), ab), $.add($.matmul(ab, ab), 1e-12)), 0.0, 1.0);
    d = $np.minimum(d, $np.linalg.norm($.sub(X, $.add(a, $.mul($.get(t, $.ix($.sl(null, null, null), null)), ab))), new $.KW({"axis": 1})));
  }
  return d;
}, ["X", "PIV", "i"]);
$M_manos3d._radio_dedo = $.f(function _radio_dedo$(A, SW, PIV, i) {
  let pr, w;
  w = $.get(SW, $.ix($.sl(null, null, null), $.sl($.mul(3, i), $.add($.mul(3, i), 3), null))).$sum(1);
  pr = $.and_($.and_($.gt(w, 0.95), $.gt($.get(A, $.ix($.sl(null, null, null), 1)), $.get(PIV, $.ix($.mul(3, i), 1)))), $.lt($.get(A, $.ix($.sl(null, null, null), 1)), $.get(PIV, $.ix($.add($.mul(3, i), 2), 1))));
  return ($.b(pr.$any()) ? $.float($M_manos3d._dist_eje($.get(A, pr), PIV, i).$max()) : 0.08);
}, ["A", "SW", "PIV", "i"]);
$M_manos3d._piel_vecina_pre = $.f(function _piel_vecina_pre$(A, SW, PIV) {
  let Lb, X, a, b, c4, corr, da, db, f, fr, fr1, fr2, fr3, fr4, g, h4, ha, hb, i4, idx, idx3, lim, mov, n, p0, pre, propio, ra, rampa, rb, sl, t, t0, t1, tw, u, w4, wa, wb, $t113, $t115, $t116, $t117, $t118;
  pre = [];
  for (const $t112 of $.iter($M_manos3d.PIEL_VECINA_PARES)) {
    $t113 = $.arr($t112, 2); f = $t113[0]; g = $t113[1];
    for (const $t114 of $.iter([[f, g], [g, f]])) {
      $t115 = $.arr($t114, 2); a = $t115[0]; b = $t115[1];
      wa = $.get(SW, $.ix($.sl(null, null, null), $.sl($.mul(3, a), $.add($.mul(3, a), 3), null))).$sum(1);
      wb = $.get(SW, $.ix($.sl(null, null, null), $.sl($.mul(3, b), $.add($.mul(3, b), 3), null))).$sum(1);
      $t116 = $.arr([$M_manos3d._radio_dedo(A, SW, PIV, a), $M_manos3d._radio_dedo(A, SW, PIV, b)], 2); ra = $t116[0]; rb = $t116[1];
      da = $M_manos3d._dist_eje(A, PIV, a);
      db = $M_manos3d._dist_eje(A, PIV, b);
      fr1 = $np.clip($.add($.div($.sub(da, db), $.add($.mul(0.25, $.add(da, db)), 1e-09)), 0.5), 0.0, 1.0);
      fr1 = $.imul(fr1, $.and_($.gt(da, $.add(ra, $M_manos3d.PIEL_VECINA_MARGEN)), $.gt(wa, 0.0001)));
      p0 = $.get(PIV, $.ix($.mul(3, b), $.sl(null, 2, null)));
      u = $.sub($.get(PIV, $.ix($.add($.mul(3, b), 2), $.sl(null, 2, null))), p0);
      u = $.idiv(u, $np.linalg.norm(u));
      n = $np.array([$.neg($.get(u, 1)), $.get(u, 0)]);
      if ($.b($.lt($.matmul($.sub($.get(PIV, $.ix($.mul(3, a), $.sl(null, 2, null))), p0), n), 0))) {
        n = $.neg(n);
      }
      X = $.sub($.get(A, $.ix($.sl(null, null, null), $.sl(null, 2, null))), p0);
      $t117 = $.arr([$.matmul(X, u), $.matmul(X, n)], 2); t = $t117[0]; sl = $t117[1];
      Lb = $.float($np.linalg.norm($.sub($.get(PIV, $.ix($.add($.mul(3, b), 2), $.sl(null, 2, null))), p0)));
      propio = $.and_($.and_($.gt(wb, 0.9), $.gt(t, $.mul(0.55, Lb))), $.lt(t, Lb));
      lim = ($.b(propio.$any()) ? $.float($.get(sl, propio).$max()) : rb);
      $t118 = $.arr($M_manos3d.PIEL_VECINA_DESDE, 2); t0 = $t118[0]; t1 = $t118[1];
      rampa = $.mul($np.clip($.div($.sub($.div(t, Lb), t0), $.sub(t1, t0)), 0.0, 1.0), $.lt(t, Lb));
      fr2 = $.mul($.mul($.mul(rampa, $.gt(sl, lim)), $.gt(da, $.add(ra, $M_manos3d.PIEL_VECINA_MARGEN))), $.lt(db, da));
      corr = $np.zeros_like(A);
      $.set_(corr, $.ix($.sl(null, null, null), $.sl(null, 2, null)), $.mul($.neg($.get($.mul($.sub(sl, lim), fr2), $.ix($.sl(null, null, null), null))), $.get(n, $.ix(null, $.sl(null, null, null)))));
      fr = $np.maximum(fr1, $.gt(fr2, 0).$astype($.float));
      idx = $.get($np.where($.and_($.gt(fr, 0.001), $.gt(wa, 0.0001))), 0);
      hb = $np.argmin($np.stack((() => { const $r = []; for (const k of $.iter($.range(3))) { $r.push($np.linalg.norm($.sub($.get(A, idx), $.get(PIV, $.add($.mul(3, b), k))), new $.KW({"axis": 1})));} return $r; })(), 1), 1);
      mov = $.get($np.where($.gt($np.abs(corr).$sum(1), 1e-06)), 0);
      pre.$append([a, b, a, b, idx, $.get(fr, idx), hb, mov, $.get(corr, mov), false]);
      tw = $.mul($M_manos3d.PIEL_VECINA_MEMBRANA, Lb);
      fr4 = $.and_($.and_($.and_($.and_($.gt(sl, lim), $.gt(da, $.add(ra, $M_manos3d.PIEL_VECINA_MARGEN))), $.ge(db, da)), $.gt(t, tw)), $.lt(t, Lb));
      fr4 = $.iand_(fr4, $.lt(sl, $.float($.matmul($.sub($.get(PIV, $.ix($.mul(3, a), $.sl(null, 2, null))), p0), n))));
      if (($.b($.gt($M_manos3d.PIEL_VECINA_MEMBRANA, 0)) && $.b(fr4.$any()))) {
        i4 = $.get($np.where(fr4), 0);
        c4 = $np.zeros([$.len(i4), 3]);
        $.set_(c4, $.ix($.sl(null, null, null), $.sl(null, 2, null)), $.sub($.mul($.neg($.get($.sub($.get(sl, i4), lim), $.ix($.sl(null, null, null), null))), $.get(n, $.ix(null, $.sl(null, null, null)))), $.mul($.get($.sub($.get(t, i4), tw), $.ix($.sl(null, null, null), null)), $.get(u, $.ix(null, $.sl(null, null, null))))));
        w4 = $.get($np.where($.gt($.get(wa, i4), 0.0001)), 0);
        h4 = $np.argmin($np.stack((() => { const $r = []; for (const k of $.iter($.range(3))) { $r.push($np.linalg.norm($.sub($.get(A, $.get(i4, w4)), $.get(PIV, $.add($.mul(3, b), k))), new $.KW({"axis": 1})));} return $r; })(), 1), 1);
        pre.$append([a, b, a, b, $.get(i4, w4), $np.ones($.len(w4)), h4, i4, c4, true]);
      } else {
        $.set_(fr4, $.sl(null, null, null), false);
      }
      fr3 = $.and_($.and_($.and_($.and_($.le(da, db), $.gt(db, $.add(rb, $M_manos3d.PIEL_VECINA_MARGEN))), $.gt(wb, 0.0001)), $.eq(fr2, 0)), $.inv(fr4));
      idx3 = $.get($np.where(fr3), 0);
      ha = $np.argmin($np.stack((() => { const $r = []; for (const k of $.iter($.range(3))) { $r.push($np.linalg.norm($.sub($.get(A, idx3), $.get(PIV, $.add($.mul(3, a), k))), new $.KW({"axis": 1})));} return $r; })(), 1), 1);
      pre.$append([b, a, a, b, idx3, $np.ones($.len(idx3)), ha, $np.zeros(0, $.int), $np.zeros([0, 3]), false]);
    }
  }
  return pre;
}, ["A", "SW", "PIV"]);
$M_manos3d._piel_vecina = $.f(function _piel_vecina$(modelo, lado, A, SW, PIV, c, garra = 0.0) {
  let Ae, SWe, a, b, clave, corr, fr, hb, idx, k, ka, kb, mov, mv, pre, solo_garra, $t119, $t120, $t122, $t123, $t124, $t125, $t126, $t127;
  clave = $.add("piel_vecina_", lado);
  pre = modelo.$get(clave);
  if ((pre == null)) {
    $t119 = $M_manos3d._piel_vecina_pre(A, SW, PIV); pre = $t119; $.set_(modelo, clave, $t119);
  }
  $t120 = $.arr([SW, A], 2); SWe = $t120[0]; Ae = $t120[1];
  for (const $t121 of $.iter(pre)) {
    $t122 = $.arr($t121, 10); a = $t122[0]; b = $t122[1]; ka = $t122[2]; kb = $t122[3]; idx = $t122[4]; fr = $t122[5]; hb = $t122[6]; mov = $t122[7]; corr = $t122[8]; solo_garra = $t122[9];
    k = $.mul($M_manos3d.PIEL_VECINA, $.max(0.0, ($.float($.get(c, ka)) - $.float($.get(c, kb)))));
    if ($.b(solo_garra)) {
      k = $.imul(k, garra);
    }
    if ($.b($.le(k, 0.0))) {
      continue;
    }
    if ((SWe === SW)) {
      $t123 = $.arr([SW.$copy(), A.$copy()], 2); SWe = $t123[0]; Ae = $t123[1];
    }
    mv = $.mul($.get(SW, $.ix(idx, $.sl($.mul(3, a), $.add($.mul(3, a), 3), null))), $.get($.mul(fr, k), $.ix($.sl(null, null, null), null)));
    $t124 = SWe; $t125 = $.ix(idx, $.sl($.mul(3, a), $.add($.mul(3, a), 3), null)); $.set_($t124, $t125, $.isub($.get($t124, $t125), mv));
    $np.add.at(SWe, [idx, $.add($.mul(3, b), hb)], mv.$sum(1));
    $t126 = Ae; $t127 = mov; $.set_($t126, $t127, $.iadd($.get($t126, $t127), $.mul(k, corr)));
  }
  if ((SWe !== SW)) {
    $np.clip(SWe, 0.0, null, new $.KW({"out": SWe}));
  }
  return [SWe, Ae];
}, ["modelo", "lado", "A", "SW", "PIV", "c", "garra"]);
$M_manos3d.PIEL_VECINA_PLANO = 0.0;
$M_manos3d.PIEL_VECINA_HUECO = 0.8;
$M_manos3d._cerrar_hueco = $.f(function _cerrar_hueco$(modelo, lado, A, SW, PIV, c, garra, V) {
  let Lb, X, a, b, clave, d, f, g, idx, k, lim, n, p0, pre, propio, ra, sa, sl, t, u, wa, wb, $t129, $t131, $t132, $t134, $t135, $t136;
  clave = $.add("hueco_", lado);
  pre = modelo.$get(clave);
  if ((pre == null)) {
    pre = [];
    for (const $t128 of $.iter($M_manos3d.PIEL_VECINA_PARES)) {
      $t129 = $.arr($t128, 2); f = $t129[0]; g = $t129[1];
      for (const $t130 of $.iter([[f, g], [g, f]])) {
        $t131 = $.arr($t130, 2); a = $t131[0]; b = $t131[1];
        wa = $.get(SW, $.ix($.sl(null, null, null), $.sl($.mul(3, a), $.add($.mul(3, a), 3), null))).$sum(1);
        wb = $.get(SW, $.ix($.sl(null, null, null), $.sl($.mul(3, b), $.add($.mul(3, b), 3), null))).$sum(1);
        ra = $M_manos3d._radio_dedo(A, SW, PIV, a);
        p0 = $.get(PIV, $.ix($.mul(3, b), $.sl(null, 2, null)));
        u = $.sub($.get(PIV, $.ix($.add($.mul(3, b), 2), $.sl(null, 2, null))), p0);
        Lb = $.float($np.linalg.norm(u));
        u = $.div(u, Lb);
        n = $np.array([$.neg($.get(u, 1)), $.get(u, 0)]);
        if ($.b($.lt($.matmul($.sub($.get(PIV, $.ix($.mul(3, a), $.sl(null, 2, null))), p0), n), 0))) {
          n = $.neg(n);
        }
        X = $.sub($.get(A, $.ix($.sl(null, null, null), $.sl(null, 2, null))), p0);
        $t132 = $.arr([$.matmul(X, u), $.matmul(X, n)], 2); t = $t132[0]; sl = $t132[1];
        propio = $.and_($.and_($.gt(wb, 0.9), $.gt(t, $.mul(0.55, Lb))), $.lt(t, Lb));
        lim = ($.b(propio.$any()) ? $.float($.get(sl, propio).$max()) : 0.08);
        sa = $.float($.matmul($.sub($.get(PIV, $.ix($.mul(3, a), $.sl(null, 2, null))), p0), n));
        idx = $.get($np.where($.and_($.and_($.and_($.and_($.gt(sl, lim), $.lt(sl, $.sub(sa, $.mul($M_manos3d.PIEL_VECINA_HUECO, ra)))), $.gt(t, $.mul(0.05, Lb))), $.lt(t, Lb)), $.or_($.gt(wa, 0.0001), $.gt(wb, 0.0001)))), 0);
        pre.$append([a, b, p0, n, lim, idx]);
      }
    }
    $.set_(modelo, clave, pre);
  }
  V = V.$copy();
  for (const $t133 of $.iter(pre)) {
    $t134 = $.arr($t133, 6); a = $t134[0]; b = $t134[1]; p0 = $t134[2]; n = $t134[3]; lim = $t134[4]; idx = $t134[5];
    k = $.mul($.mul($M_manos3d.PIEL_VECINA_PLANO, garra), $.max(0.0, ($.float($.get(c, a)) - $.float($.get(c, b)))));
    if (($.b($.le(k, 0.0)) || !$.b($.len(idx)))) {
      continue;
    }
    sl = $.matmul($.sub($.get(V, $.ix(idx, $.sl(null, 2, null))), p0), n);
    d = $.mul($np.maximum($.sub(sl, lim), 0.0), k);
    $t135 = V; $t136 = $.ix(idx, $.sl(null, 2, null)); $.set_($t135, $t136, $.isub($.get($t135, $t136), $.mul($.get(d, $.ix($.sl(null, null, null), null)), $.get(n, $.ix(null, $.sl(null, null, null))))));
  }
  return V;
}, ["modelo", "lado", "A", "SW", "PIV", "c", "garra", "V"]);
$M_manos3d.PULGAR_SOSTIENE = 1.0;
$M_manos3d.PULGAR_SOBRE = 0.1;
$M_manos3d.PULGAR_CRUZA_PUNTA = [(-0.14), 1.11];
$M_manos3d.PULGAR_CRUZA_NUDILLO = [(-0.47), 0.88];
$M_manos3d.PULGAR_CRUZA_DELANTE = 0.07;
$M_manos3d.INDICE_BAJA_CRUZA = 0.08;
$M_manos3d.PULGAR_CRUZA_CODO = 2;
$M_manos3d.PULGAR_INDICE_OBJ = [(-0.03), (-0.18), 0.2];
$M_manos3d._puntas = $.f(function _puntas$(modelo, lado, A, SW, PIV) {
  let clave, d, i, p, sel, w;
  clave = $.add("puntas_", lado);
  p = modelo.$get(clave);
  if ((p == null)) {
    p = [];
    for (const $t137 of $.iter($.range(5))) {
      i = $t137;
      w = $.get(SW, $.ix($.sl(null, null, null), $.add($.mul(3, i), 2)));
      sel = $.get($np.where($.gt(w, 0.8)), 0);
      if (!$.b($.len(sel))) {
        sel = $.get($np.argsort($.neg(w)), $.sl(null, 5, null));
      }
      d = $np.linalg.norm($.sub($.get(A, sel), $.get(PIV, $.add($.mul(3, i), 1))), new $.KW({"axis": 1}));
      p.$append($.get(sel, $.get($np.argsort($.neg(d)), $.sl(null, 6, null))));
    }
    $.set_(modelo, clave, p);
  }
  return p;
}, ["modelo", "lado", "A", "SW", "PIV"]);
$M_manos3d._kabsch_hueso = $.f(function _kabsch_hueso$(A, V, sel) {
  let Dm, H, P, Q, R, U, Vt, _, mp, mq, $t138, $t139, $t140;
  $t138 = $.arr([$.get(A, sel), $.get(V, sel)], 2); P = $t138[0]; Q = $t138[1];
  $t139 = $.arr([P.$mean(0), Q.$mean(0)], 2); mp = $t139[0]; mq = $t139[1];
  H = $.matmul($.sub(P, mp).T, $.sub(Q, mq));
  $t140 = $.arr($np.linalg.svd(H), 3); U = $t140[0]; _ = $t140[1]; Vt = $t140[2];
  Dm = $np.eye(3);
  $.set_(Dm, $.ix(2, 2), $np.sign($np.linalg.det($.matmul(Vt.T, U.T))));
  R = $.matmul($.matmul(Vt.T, Dm), U.T);
  return [R, $.sub(mq, $.matmul(R, mp))];
}, ["A", "V", "sel"]);
$M_manos3d._girar = $.f(function _girar$(V, w, piv, a, b, k) {
  let Rx, X, eje, na, nb, se, sel, $t141, $t142;
  $t141 = $.arr([$np.linalg.norm(a), $np.linalg.norm(b)], 2); na = $t141[0]; nb = $t141[1];
  if (($.b($.lt(na, 1e-09)) || $.b($.lt(nb, 1e-09)))) {
    return V;
  }
  $t142 = $.arr([$.div(a, na), $.div(b, nb)], 2); a = $t142[0]; b = $t142[1];
  eje = $np.cross(a, b);
  se = $np.linalg.norm(eje);
  if ($.b($.lt(se, 1e-09))) {
    return V;
  }
  Rx = $.get($cv2.Rodrigues($.mul($.mul($.div(eje, se), $np.arctan2(se, $.matmul(a, b))), k)), 0);
  sel = $.gt(w, 0.0001);
  X = $.add($.matmul($.sub($.get(V, sel), piv), Rx.T), piv);
  V = V.$copy();
  $.set_(V, sel, $.add($.get(V, sel), $.mul($.get(w, $.ix(sel, null)), $.sub(X, $.get(V, sel)))));
  return V;
}, ["V", "w", "piv", "a", "b", "k"]);
$M_manos3d._pulgar_cruza_indice = $.f(function _pulgar_cruza_indice$(modelo, lado, A, SW, PIV, V, k, pz) {
  let E, G, R1, T, a_, b_, base, ca, d_, dn, jc, nuc1, nudo, pt, punta, t1, u, v, wf, wt, zf, $t143, $t144;
  pt = $M_manos3d._puntas(modelo, lado, A, SW, PIV);
  jc = $M_manos3d.PULGAR_CRUZA_CODO;
  nuc1 = $.gt($.get(SW, $.ix($.sl(null, null, null), jc)), 0.85);
  if (($.b($.lt(nuc1.$sum(), 4)) || $.b($.lt($.get(SW, $.ix($.sl(null, null, null), 4)).$max(), 0.5)))) {
    return V;
  }
  $t143 = $.arr($M_manos3d._kabsch_hueso(A, V, nuc1), 2); R1 = $t143[0]; t1 = $t143[1];
  nudo = $.add($.matmul(R1, $.get(PIV, jc)), t1);
  punta = $.get(V, $.get(pt, 0)).$mean(0);
  base = $.get(PIV, 0);
  zf = ($.b($.gt($.get(pz, 2), 0)) ? $.float($.get($.get(V, $.gt($.get(SW, $.ix($.sl(null, null, null), 4)), 0.5)), $.ix($.sl(null, null, null), 2)).$max()) : $.float($.get($.get(V, $.gt($.get(SW, $.ix($.sl(null, null, null), 4)), 0.5)), $.ix($.sl(null, null, null), 2)).$min()));
  zf = $.add(zf, $.mul($.get(pz, 2), $M_manos3d.PULGAR_CRUZA_DELANTE));
  T = $np.array([$.get($M_manos3d.PULGAR_CRUZA_PUNTA, 0), $.get($M_manos3d.PULGAR_CRUZA_PUNTA, 1), zf]);
  G = $np.array([$.get($M_manos3d.PULGAR_CRUZA_NUDILLO, 0), $.get($M_manos3d.PULGAR_CRUZA_NUDILLO, 1), zf]);
  a_ = $.float($np.linalg.norm($.sub(nudo, base)));
  b_ = $.float($np.linalg.norm($.sub(punta, nudo)));
  d_ = $.sub(T, base);
  dn = $.float($np.linalg.norm(d_));
  if ($.b($.lt(dn, 1e-06))) {
    return V;
  }
  u = $.div(d_, dn);
  v = $.sub($.sub(G, base), $.mul($.matmul($.sub(G, base), u), u));
  v = $.div(v, $.max($np.linalg.norm(v), 1e-09));
  ca = $np.clip($.div($.sub($.add($.mul(a_, a_), $.mul(dn, dn)), $.mul(b_, b_)), $.mul($.mul(2, a_), dn)), (-1.0), 1.0);
  E = $.add(base, $.mul(a_, $.add($.mul(ca, u), $.mul($np.sqrt($.sub(1.0, $.mul(ca, ca))), v))));
  wt = $.get(SW, $.ix($.sl(null, null, null), $.sl(0, 3, null))).$sum(1);
  V = $M_manos3d._girar(V, wt, base, $.sub(nudo, base), $.sub(E, base), k);
  $t144 = $.arr($M_manos3d._kabsch_hueso(A, V, nuc1), 2); R1 = $t144[0]; t1 = $t144[1];
  nudo = $.add($.matmul(R1, $.get(PIV, jc)), t1);
  punta = $.get(V, $.get(pt, 0)).$mean(0);
  wf = $.get(SW, $.ix($.sl(null, null, null), $.sl(jc, 3, null))).$sum(1);
  return $M_manos3d._girar(V, wf, nudo, $.sub(punta, nudo), $.sub(T, nudo), k);
}, ["modelo", "lado", "A", "SW", "PIV", "V", "k", "pz"]);
$M_manos3d._pulgar_sostiene = $.f(function _pulgar_sostiene$(modelo, lado, A, SW, PIV, c, garra, V) {
  let Rx, X, a, abiertos, ang, b, cer, eje, fm, k, na, nb, obj, p0, pt, pz, se, sel, tip, w, $t145, $t146;
  cer = (() => { const $r = []; for (const i of $.iter([1, 2, 3, 4])) { if (!$.b($.gt($.get(c, i), 0.5))) continue; $r.push(i);} return $r; })();
  abiertos = (() => { const $r = []; for (const i of $.iter([1, 2, 3])) { if (!$.b($.lt($.get(c, i), 0.5))) continue; $r.push(i);} return $r; })();
  if ((!$.b(abiertos) || !($.b(cer) || $.b($.lt($.get(c, 1), 0.5))))) {
    return V;
  }
  k = $.mul($M_manos3d.PULGAR_SOSTIENE, $.float($np.clip($.div($.sub($.get(c, 0), 0.5), 0.4), 0.0, 1.0)));
  if ($.b($.le(k, 0))) {
    return V;
  }
  pt = $M_manos3d._puntas(modelo, lado, A, SW, PIV);
  pz = $np.array([0.0, 0.0, $M_manos3d.PALMA_Z.$get(lado, 1.0)]);
  if (($.b($.gt(garra, 0.5)) || $.b($.lt($.get(c, 1), 0.5)))) {
    obj = $.add($.add($.get(PIV, 3), $np.array($.add($.get($M_manos3d.PULGAR_INDICE_OBJ, $.sl(null, 2, null)), [0.0]))), $.mul(pz, $.get($M_manos3d.PULGAR_INDICE_OBJ, 2)));
    k = $.imul(k, $.float($.max($np.clip($.mul($.sub(garra, 0.5), 2.0), 0.0, 1.0), $np.clip($.sub(1.0, $.mul(2.0, $.get(c, 1))), 0.0, 1.0))));
  } else {
    if ($.b($.eq($.get(cer, 0), 1))) {
      return $M_manos3d._pulgar_cruza_indice(modelo, lado, A, SW, PIV, V, k, pz);
    }
    fm = $.gt($.get(SW, $.ix($.sl(null, null, null), $.add($.mul(3, $.get(cer, 0)), 1))), 0.8);
    obj = ($.b(fm.$any()) ? $.get(V, fm).$mean(0) : $.get(V, $.get(pt, $.get(cer, 0))).$mean(0));
    obj = $.add(obj, $.mul(pz, $M_manos3d.PULGAR_SOBRE));
  }
  p0 = $.get(PIV, 0);
  tip = $.get(V, $.get(pt, 0)).$mean(0);
  a = $.sub(tip, p0);
  b = $.sub(obj, p0);
  $t145 = $.arr([$np.linalg.norm(a), $np.linalg.norm(b)], 2); na = $t145[0]; nb = $t145[1];
  if (($.b($.lt(na, 1e-06)) || $.b($.lt(nb, 1e-06)))) {
    return V;
  }
  $t146 = $.arr([$.div(a, na), $.div(b, nb)], 2); a = $t146[0]; b = $t146[1];
  eje = $np.cross(a, b);
  se = $np.linalg.norm(eje);
  if ($.b($.lt(se, 1e-06))) {
    return V;
  }
  ang = $.mul($np.arctan2(se, $.matmul(a, b)), k);
  Rx = $.get($cv2.Rodrigues($.mul($.div(eje, se), ang)), 0);
  w = $.get(SW, $.ix($.sl(null, null, null), $.sl(0, 3, null))).$sum(1);
  sel = $.gt(w, 0.0001);
  X = $.add($.matmul($.sub($.get(V, sel), p0), Rx.T), p0);
  V = V.$copy();
  $.set_(V, sel, $.add($.get(V, sel), $.mul($.get(w, $.ix(sel, null)), $.sub(X, $.get(V, sel)))));
  return V;
}, ["modelo", "lado", "A", "SW", "PIV", "c", "garra", "V"]);
$M_manos3d.PUNO_BAJA = $.D([["L", 1.0], ["R", 1.0]]);
$M_manos3d.PUNO_BAJA_DEDO = [0.082, 0.11, 0.135, 0.26];
$M_manos3d.PUNO_BAJA_RAMPA = 0.6;
$M_manos3d.PUNO_BAJA_SOLO_PUNO = true;
$M_manos3d.PULGAR_GIRO_MANO = $.D([["R", [0.25, 0.0, 1.0]]]);
$M_manos3d.PULGAR_PESO = [0.3, 0.8, 1.0];
$M_manos3d.PULGAR_GIRO = [0.0, 1.5, 1.5];
$M_manos3d.PUNO_PUNTA = 0.0;
$M_manos3d.PUNO_PUNTA_DEDO = $.D([["L", [0.0, 0.0, 0.0, 0.0]], ["R", [0.0, 0.0, 0.0, 0.0]]]);
$M_manos3d.GARRA_GRADOS = $.D([[0, 0.0], [1, 100.0], [2, 55.0]]);
$M_manos3d.GARRA_DOBLES = false;
$M_manos3d.GARRA_SIN_D = 0.0;
$M_manos3d.GARRA_ALZAR = 0.0;
$M_manos3d.GARRA_NUDILLO = 1.0;
$M_manos3d.GARRA_DOBLAR = [1.0, 1.0];
$M_manos3d.GARRA_INDICE = 0.0;
$M_manos3d.GARRA_APRETAR = $.D([[2, 0.02], [3, 0.0], [4, (-0.015)]]);
$M_manos3d.GARRA_APRETAR_MANO = $.D([]);
$M_manos3d.ABRIR_V = $.D([[2, (-7.0)], [3, 7.0]]);
$M_manos3d.GARRA_PARALELO = 0.0;
$M_manos3d._giro_garra = $.f(function _giro_garra$(PIV, j, k, palma_z) {
  let a, eje, n, prueba, rv;
  a = ($.b($.lt(k, 2)) ? $.sub($.get(PIV, $.add(j, 1)), $.get(PIV, j)) : $.sub($.get(PIV, j), $.get(PIV, $.sub(j, 1))));
  a = $.div(a, $.add($np.linalg.norm(a), 1e-09));
  n = $np.array([0.0, 0.0, palma_z]);
  eje = $np.cross(a, n);
  eje = $.idiv(eje, $.add($np.linalg.norm(eje), 1e-09));
  prueba = $.matmul($.get($cv2.Rodrigues($.mul(eje, 0.2)), 0), a);
  if ($.b($.lt($.matmul($.sub(prueba, a), n), 0))) {
    eje = $.neg(eje);
  }
  rv = $.mul(eje, $np.radians($.get($M_manos3d.GARRA_GRADOS, k)));
  return rv;
}, ["PIV", "j", "k", "palma_z"]);
$M_manos3d.PULGAR_LIKE_T = [(-0.05), (-0.05), (-0.01)];
$M_manos3d.PULGAR_LIKE_R = [[(-1.6288), 1.229, (-0.489)], [0.5114, 0.3849, 0.6016], [0.0, 0.0, 0.0]];
$M_manos3d._posar_huesos = $.f(function _posar_huesos$(A, SW, PIV, ROT, cierre, D, R1, baja = 0.0, adentro = null, giro = null, garra = 0.0, palma_z = 1.0, apretar = null, baja_indice = 0.0, like = 0.0, punta = null) {
  let Pk, Pp, Rn, Rp, V, X, a_, ad_, ang, c, eje_, f_, i, j, k, l_, n_, otros, otros_, rampa, rv, s_, sel, t_, th_, todos, v_, w, $t149, $t150, $t151, $t152, $t153, $t154, $t155;
  V = $.mul(A, $.sub(1.0, SW.$sum(1, new $.KW({"keepdims": true}))));
  for (const $t147 of $.iter($.range(5))) {
    i = $t147;
    c = $.float($.get(cierre, i));
    Rp = $np.eye(3);
    Pp = null;
    for (const $t148 of $.iter($.range(3))) {
      k = $t148;
      j = $.add($.mul(3, i), k);
      ang = (($.b($.gt(i, 0)) && $.b($.eq(k, 2))) ? $.mul(c, $.add(1.0, $.mul($.mul($M_manos3d.PUNO_PUNTA, c), c))) : c);
      if (($.b($.gt(i, 0)) && $.b($.eq(k, 2)) && (punta != null) && $.b($.lt(garra, 0.5)))) {
        ang = $.mul(ang, $.add(1.0, $.mul($.mul($.mul($.get(punta, $.sub(i, 1)), $.pow($.float($np.min($.get(cierre, $.sl(1, 5, null)))), 2)), c), c)));
      }
      if ($.b($.eq(i, 0))) {
        otros_ = $.float($np.mean($.get(cierre, $.sl(1, 5, null))));
        ang = $.mul(c, $.add(1.0, $.mul($.mul($.mul($.mul($.get($.or(giro, () => $M_manos3d.PULGAR_GIRO), k), c), c), otros_), otros_)));
      }
      rv = $.mul($.get(ROT, j), ang);
      if (($.b($.gt(i, 1)) && $.b($.gt(garra, 0)))) {
        f_ = $.add([$M_manos3d.GARRA_NUDILLO], $.tuple($M_manos3d.GARRA_DOBLAR));
        rv = $.mul(rv, $.add($.sub(1.0, garra), $.mul(garra, $.get(f_, k))));
      }
      if (($.b($.gt(i, 1)) && $.b($.gt(garra, 0)) && $.b($M_manos3d.GARRA_DOBLES))) {
        rv = $.add($.mul(rv, $.sub(1.0, garra)), $.mul($M_manos3d._giro_garra(PIV, j, k, palma_z), $.mul(garra, c)));
      }
      if (($.b($.eq(i, 1)) && $.b($.eq(k, 0)) && $.b($.gt(garra, 0)) && $.b($M_manos3d.GARRA_INDICE))) {
        a_ = $.sub($.get(PIV, $.add(j, 1)), $.get(PIV, j));
        a_ = $.idiv(a_, $.add($np.linalg.norm(a_), 1e-09));
        n_ = $np.array([0.0, 0.0, palma_z]);
        s_ = ($.b($.gt($.get($.sub($.matmul($.get($cv2.Rodrigues($.mul(n_, 0.2)), 0), a_), a_), 0), 0)) ? 1.0 : (-1.0));
        rv = $.add(rv, $.mul($.mul($.mul(n_, s_), $np.radians($M_manos3d.GARRA_INDICE)), garra));
      }
      Rn = $.matmul(Rp, $.get($cv2.Rodrigues(rv), 0));
      if (($.b($.eq(i, 0)) && $.b($.gt(like, 0)))) {
        Rn = $.matmul($.matmul(Rp, $.get($cv2.Rodrigues($.mul($np.asarray($.get($M_manos3d.PULGAR_LIKE_R, k), $np.float64), like)), 0)), $.get($cv2.Rodrigues(rv), 0));
      }
      if (($.b($.gt(i, 1)) && $.b($.eq(k, 0)) && $.b($.gt(garra, 0)) && $.b($M_manos3d.GARRA_PARALELO))) {
        n_ = $np.array([0.0, 0.0, 1.0]);
        a_ = $.sub($.get(PIV, $.add(j, 1)), $.get(PIV, j));
        t_ = $.sub($.get(PIV, 4), $.get(PIV, 3));
        a_ = $.sub(a_, $.mul($.matmul(a_, n_), n_));
        t_ = $.sub(t_, $.mul($.matmul(t_, n_), n_));
        th_ = $.mul($.mul($np.arctan2($.matmul($np.cross(a_, t_), n_), $.matmul(a_, t_)), $M_manos3d.GARRA_PARALELO), garra);
        Rn = $.matmul($.matmul(Rp, $.get($cv2.Rodrigues($.mul(n_, th_)), 0)), $.get($cv2.Rodrigues(rv), 0));
      }
      if (($.b($.eq(k, 0)) && $.in_(i, $M_manos3d.ABRIR_V))) {
        v_ = $.float($.mul($.mul($.mul($.get(cierre, 1), $.sub(1.0, $.get(cierre, 2))), $.sub(1.0, $.get(cierre, 3))), $.get(cierre, 4)));
        if ($.b($.gt(v_, 0))) {
          th_ = $.mul($.neg($np.radians($.get($M_manos3d.ABRIR_V, i))), v_);
          Rn = $.matmul($.matmul(Rp, $.get($cv2.Rodrigues($np.array([0.0, 0.0, th_])), 0)), $.get($cv2.Rodrigues(rv), 0));
        }
      }
      Pk = ($.b($.eq(k, 0)) ? $.get(PIV, j) : $.add(Pp, $.matmul(Rp, $.sub($.get(PIV, j), $.get(PIV, $.sub(j, 1))))));
      if (($.b($.eq(i, 0)) && $.b($.eq(k, 0)) && $.b($.gt(like, 0)))) {
        Pk = $.add(Pk, $.mul($np.asarray($M_manos3d.PULGAR_LIKE_T, $np.float64), like));
      }
      if (($.b($.eq(k, 0)) && $.b($.gt(i, 1)) && $.b($.gt(garra, 0)))) {
        Pk = $.add(Pk, $.mul($.mul($np.array([(-1.0), 0.0, 0.0]), $.or(apretar, () => $M_manos3d.GARRA_APRETAR).$get(i, 0.0)), garra));
        Pk = $.add(Pk, $.mul($.mul($np.array([0.0, 1.0, 0.0]), $M_manos3d.GARRA_ALZAR), garra));
      }
      w = $.get(SW, $.ix($.sl(null, null, null), j));
      sel = $.gt(w, 1e-06);
      X = $.add($.matmul($.sub($.get(A, sel), $.get(PIV, j)), Rn.T), Pk);
      if ($.b($.gt(c, 0))) {
        X = $.iadd(X, $.mul($.mul(c, $.sub(1.0, $.mul($.mul($M_manos3d.GARRA_SIN_D, garra), $.gt(i, 1)))), $.matmul($.get(D, sel), $.matmul(Rn, $.get(R1, j).T).T)));
        if (($.b($.eq(i, 0)) && (adentro != null))) {
          otros = $.float($np.mean($.get(cierre, $.sl(1, 5, null))));
          ad_ = $np.asarray(adentro);
          X = $.iadd(X, $.mul($.mul($.mul($.mul(c, c), otros), otros), ($.b($.eq(ad_.ndim, 2)) ? $.get(ad_, k) : $.mul($.get($M_manos3d.PULGAR_PESO, k), ad_))));
        }
        if (($.b($.gt(i, 0)) && $.b($.gt(k, 0)) && $.b($.gt(baja, 0)) && $.b($.lt(garra, 0.5)))) {
          todos = ($.b($M_manos3d.PUNO_BAJA_SOLO_PUNO) ? $.pow($.float($np.min($.get(cierre, $.sl(1, 5, null)))), 2) : 1.0);
          rampa = 1.0;
          if (($.b($.eq(k, 1)) && $.b($.lt($.add(j, 1), $.len(PIV))) && $.b($.gt($M_manos3d.PUNO_BAJA_RAMPA, 0)))) {
            eje_ = $.sub($.get(PIV, $.add(j, 1)), $.get(PIV, j));
            l_ = ($.float($np.linalg.norm(eje_)) + 1e-09);
            t_ = $.div($.matmul($.sub($.get(A, sel), $.get(PIV, j)), $.div(eje_, l_)), l_);
            rampa = $np.clip($.div(t_, $M_manos3d.PUNO_BAJA_RAMPA), 0.0, 1.0);
          }
          $t149 = X; $t150 = $.ix($.sl(null, null, null), 1); $.set_($t149, $t150, $.isub($.get($t149, $t150), $.mul($.mul($.mul($.mul(baja, $.get($M_manos3d.PUNO_BAJA_DEDO, $.sub(i, 1))), $.pow(c, 3)), todos), rampa)));
        }
        if (($.b($.eq(i, 1)) && $.b($.gt(k, 0)) && $.b($.gt(baja_indice, 0)))) {
          $t151 = X; $t152 = $.ix($.sl(null, null, null), 1); $.set_($t151, $t152, $.isub($.get($t151, $t152), $.mul(baja_indice, $.pow(c, 3))));
        }
      }
      $t153 = V; $t154 = sel; $.set_($t153, $t154, $.iadd($.get($t153, $t154), $.mul($.get(w, $.ix(sel, null)), X)));
      $t155 = $.arr([Rn, Pk], 2); Rp = $t155[0]; Pp = $t155[1];
    }
  }
  return V;
}, ["A", "SW", "PIV", "ROT", "cierre", "D", "R1", "baja", "adentro", "giro", "garra", "palma_z", "apretar", "baja_indice", "like", "punta"]);

// ---- look_td
const $M_look_td = {};
let $t156;
$M_look_td.FINGERS = $M_manos3d.FINGERS; $M_look_td.UNA_VISIBLE = $M_manos3d.UNA_VISIBLE; $M_look_td.UNA_FRENTE = $M_manos3d.UNA_FRENTE; $M_look_td.UNA_ANCHO = $M_manos3d.UNA_ANCHO; $M_look_td.UNA_CENTRAR = $M_manos3d.UNA_CENTRAR;
$t156 = $.arr([1280, 960], 2); $M_look_td.ANCHO = $t156[0]; $M_look_td.ALTO = $t156[1];
$M_look_td.FILAS_DATOS = 16;
$M_look_td.CODIGO = $.D([["L", 0], ["R", 1]]);
$M_look_td.UNA_SE_APAGA = [0.45, 0.25];
$M_look_td.PULGAR_FRENTE = [0.6, 0.45];
$M_look_td.UNA_LARGO = 0.8;
$M_look_td.UNA_ANCLA_PUNTA = 0.7;
$M_look_td.PALMA_PUNO_APAGA = 0.9;
$M_look_td.ARRUGA_PUNO = 0.4;
$M_look_td.ARRUGA_DIP_PUNO = 0.6;
$M_look_td.UNA_PUNO = 1.0;
$M_look_td.UNA_PULGAR_LIKE = 0.55;
$M_look_td.UNA_PUNO_VISIBLE = [0.3, 0.1];
$M_look_td.PLIEGUE_BORROSO_PICO = 0.3;
$M_look_td.AJUSTE_UNA_PUNO = $.D([[["L", "index"], [0.3, 1.08, 0.08]], [["L", "middle"], [0.12, 1.26, 0.03]], [["R", "middle"], [0.2, 1.0, 0.0]], [["L", "pinky"], [0.22, 0.85, 0.0]]]);
$M_look_td.AJUSTE_UNA = $.D([[["R", "ring"], [0.05, 1.0, 0.0]], [["R", "pinky"], [0.45, 1.0, 0.0]], [["R", "middle"], [0.0, 1.0, 0.2]], [["L", "index"], [0.45, 1.0, 0.0]], [["L", "middle"], [0.3, 0.85, 0.0]], [["L", "pinky"], [0.4, 1.0, 0.0]]]);
$M_look_td.NUDILLO = [2, 5, 9, 13, 17];
$M_look_td.GIRO_UNA = $.D([["L", 12.0], ["R", 0.0]]);
$M_look_td.GIRO_UNA_DEDO = $.D([[["L", "middle"], 4.0]]);
$M_look_td.MENIQUE_ARRIBA = [669, 682, 640, 684];
$M_look_td.MENIQUE_PUNTA = [666, 666, 683, 687, 685];
$M_look_td.MENIQUE_UNA = [0.064, 0.08, 0.78, 0.0, 0.046];
$M_look_td.LINEA_MEDIO = [[[381, 474, 384], [0.614, 0.365, 0.021]], [[469, 404, 468], [0.327, 0.442, 0.231]], [[413, 551, 412], [0.274, 0.451, 0.275]], [[543, 547, 550], [0.364, 0.318, 0.318]]];
$M_look_td.LINEA_INDICE = [[[273, 272, 297], [0.758, 0.24, 0.002]], [[59, 134, 133], [0.334, 0.304, 0.362]]];
$M_look_td.LINEA_MONTE = [[[733, 736, 732], [0.092, 0.435, 0.473]], [[252, 251, 248], [0.112, 0.508, 0.38]]];
$M_look_td.linea_medio = $.f(function linea_medio$(datos, m, cen, k) {
  let B, L, P, V, b1, b2, h1, h2, n, pa, pb, q, s1, s2, tope, u, $t157, $t158, $t159, $t160, $t161;
  if ((($.len(m) <= 6) || ($.get(m, 4) == null) || !$.b($.get(m, 6)))) {
    return null;
  }
  q = $.min($.max($.div($.sub($.min((function* () { for (const f of $.iter($.get($M_look_td.FINGERS, $.sl(1, null, null)))) { yield $.float($.get(m, 6).$get(f, 0.0));} })()), 0.6), 0.3), 0.0), 1.0);
  q = $.imul(q, $M_look_td.frente_palma($np.asarray($.get(m, 1)), $.get(m, 0)));
  if ($.b($.le(q, 0.0))) {
    return null;
  }
  V = $np.asarray($.get(m, 4), $np.float64);
  P = $np.array((() => { const $r = []; for (const [i, w] of $.iter($M_look_td.LINEA_MEDIO)) { $r.push($.matmul($np.asarray(w), $M_look_td._px($.get(V, $.list(i)), cen, k)));} return $r; })());
  u = $.sub($.get(P, 3), $.get(P, 0));
  L = $.float($np.hypot($.get(u, 0), $.get(u, 1)));
  if ($.b($.lt(L, 20.0))) {
    return null;
  }
  u = $.idiv(u, L);
  n = $np.array([$.neg($.get(u, 1)), $.get(u, 0)]);
  $t157 = $.arr([$.min($.max($.div($.float($.matmul($.sub($.get(P, 1), $.get(P, 0)), u)), L), 0.15), 0.5), $.min($.max($.div($.float($.matmul($.sub($.get(P, 2), $.get(P, 0)), u)), L), 0.5), 0.85)], 2); s1 = $t157[0]; s2 = $t157[1];
  $t158 = $.arr([$.float($.matmul($.sub($.get(P, 1), $.get(P, 0)), n)), $.float($.matmul($.sub($.get(P, 2), $.get(P, 0)), n))], 2); h1 = $t158[0]; h2 = $t158[1];
  $t159 = $.arr([$.div(h1, $.mul(s1, $.sub(1.0, s1))), $.div(h2, $.mul(s2, $.sub(1.0, s2)))], 2); b1 = $t159[0]; b2 = $t159[1];
  B = $.div($.sub(b2, b1), $.max(0.1, $.sub(s2, s1)));
  tope = $.mul(0.45, L);
  $.set_(datos, $.ix($.add(12, $.get($M_look_td.CODIGO, $.get(m, 0))), 0), [$.get(P, $.ix(0, 0)), $.get(P, $.ix(0, 1)), $.get(P, $.ix(3, 0)), $.get(P, $.ix(3, 1))]);
  $t160 = $.arr((() => { const $r = []; for (const [i, w] of $.iter($M_look_td.LINEA_INDICE)) { $r.push($.matmul($np.asarray(w), $M_look_td._px($.get(V, $.list(i)), cen, k)));} return $r; })(), 2); pa = $t160[0]; pb = $t160[1];
  $.set_(datos, $.ix($.add(12, $.get($M_look_td.CODIGO, $.get(m, 0))), 3), [$.get(pa, 0), $.get(pa, 1), $.get(pb, 0), $.get(pb, 1)]);
  $t161 = $.arr((() => { const $r = []; for (const [i, w] of $.iter($M_look_td.LINEA_MONTE)) { $r.push($.matmul($np.asarray(w), $M_look_td._px($.get(V, $.list(i)), cen, k)));} return $r; })(), 2); pa = $t161[0]; pb = $t161[1];
  $.set_(datos, $.ix($.add(12, $.get($M_look_td.CODIGO, $.get(m, 0))), 2), [$.get(pa, 0), $.get(pa, 1), $.get(pb, 0), $.get(pb, 1)]);
  $.set_(datos, $.ix($.add(12, $.get($M_look_td.CODIGO, $.get(m, 0))), 1, $.sl(null, 3, null)), [$.min($.max($.sub(b1, $.mul(B, s1)), $.neg(tope)), tope), $.min($.max(B, $.neg(tope)), tope), q]);
}, ["datos", "m", "cen", "k"]);
$M_look_td.UNA_CERRADA = $.D([[1, [0.6, 1.1]], [2, [0.62, 1.0]], [3, [0.62, 1.0]], [4, [0.62, 1.05]]]);
$M_look_td.UNA_CERRADA_HUECO = 0.027;
$M_look_td.UNA_CERRADA_GIRA = 0.45;
$M_look_td._TRAMOS = $.D([]);
$M_look_td.unas_cerradas = $.f(function unas_cerradas$(datos, manos, cen, k, anch, modelo) {
  let J, V, W, ab, ancho, c, d, e, e2, filas, frente, g, h, i, lado_x, largo, m, n, pb, puno, q, r, $t165, $t166;
  if (((modelo == null) || (modelo.$get("huesos_L") == null))) {
    return null;
  }
  if (!$.b($M_look_td._TRAMOS)) {
    W = $.get($np.asarray($.get($.get(modelo, "huesos_L"), 0)), $.sl(null, 778, null));
    for (const $t162 of $.iter($.range(1, 5))) {
      i = $t162;
      $.set_($M_look_td._TRAMOS, i, [$.get($np.nonzero($.gt($.get(W, $.ix($.sl(null, null, null), $.add($.mul(3, i), 1))), 0.6)), 0), $.get($np.nonzero($.gt($.get(W, $.ix($.sl(null, null, null), $.add($.mul(3, i), 2))), 0.6)), 0)]);
    }
  }
  for (const $t163 of $.iter(manos)) {
    m = $t163;
    h = $.get($M_look_td.CODIGO, $.get(m, 0));
    J = $np.asarray($.get(m, 1), $np.float64);
    ab = $M_look_td._px($.get(J, [9, 0]), cen, k);
    ab = $.sub($.get(ab, 1), $.get(ab, 0));
    $.set_(datos, $.ix(h, 3, $.sl(1, 3, null)), $.div(ab, $.max(1e-06, $.float($np.hypot($.get(ab, 0), $.get(ab, 1))))));
    $M_look_td.linea_medio(datos, m, cen, k);
    if ((($.len(m) <= 6) || ($.get(m, 4) == null) || !$.b($.get(m, 6)))) {
      continue;
    }
    c = (() => { const $r = []; for (const f of $.iter($M_look_td.FINGERS)) { $r.push($.float($.get(m, 6).$get(f, 0.0)));} return $r; })();
    frente = $M_look_td.frente_palma(J, $.get(m, 0));
    if ($.b($.le(frente, 0.0))) {
      continue;
    }
    puno = $.min($.max($.div($.sub($.min($.get(c, $.sl(1, null, null))), 0.6), 0.3), 0.0), 1.0);
    V = $np.asarray($.get(m, 4), $np.float64);
    n = $np.cross($.sub($.get(J, 5), $.get(J, 0)), $.sub($.get(J, 17), $.get(J, 0)));
    lado_x = $.mul($.div($.float($.get(n, 0)), ($.float($np.linalg.norm(n)) + 1e-09)), ($.b($.eq($.get(m, 0), "R")) ? 1.0 : (-1.0)));
    filas = $.get(datos, $.sl(2, 12, null));
    for (const $t164 of $.iter($.range(1, 5))) {
      i = $t164;
      q = $.mul($.min($.max($.div($.sub($.get(c, i), 0.6), 0.3), 0.0), 1.0), frente);
      if ($.b($.le(q, 0.0))) {
        continue;
      }
      d = $.next((function* () { for (const x of $.iter(filas)) { if (!($.b($.gt($.get(x, $.ix(2, 1)), 0.0)) && $.b($.eq($.int($.get(x, $.ix(1, 3))), $.add($.mul(8, h), i))))) continue; yield x;} })(), null);
      if ((d == null)) {
        if ($.b($.lt(q, 0.5))) {
          continue;
        }
        d = $.next((function* () { for (const x of $.iter(filas)) { if (!$.b($.le($.get(x, $.ix(2, 1)), 0.0))) continue; yield x;} })(), null);
        if ((d == null)) {
          continue;
        }
        $t165 = $.arr([$.add($.mul(8, h), i), 1.0, $.get(c, i)], 3); $.set_(d, $.ix(1, 3), $t165[0]); $.set_(d, $.ix(2, 1), $t165[1]); $.set_(d, $.ix(2, 3), $t165[2]);
        $.set_(d, $.ix(2, 2), $.max($.or((() => { const $r = []; for (const o of $.iter(filas)) { if (!($.b($.gt($.get(o, $.ix(2, 1)), 0.0)) && $.b($.gt($.get(o, $.ix(2, 2)), 0.0)))) continue; $r.push($.float($.get(o, $.ix(2, 2))));} return $r; })(), () => [1.9])));
        q = 1.0;
      }
      r = (($.b($.eq($.get(m, 0), "L")) && $.b($.eq(i, 4))) ? $M_look_td._una_del_menique_puno(V, cen, k, anch) : null);
      g = $M_look_td._una_de_frente(V, i, cen, k, anch, lado_x);
      if (((r != null) && $.b($.gt(puno, 0.0)))) {
        g = ((g == null) ? r : $.tuple((function* () { for (const [a, b] of $.iter($.zip(g, r))) { yield $.add($.mul(a, $.sub(1.0, puno)), $.mul(b, puno));} })()));
      }
      if ((g == null)) {
        continue;
      }
      $t166 = $.arr(g, 4); pb = $t166[0]; e = $t166[1]; largo = $t166[2]; ancho = $t166[3];
      e2 = $.add($.mul($np.array([$.get(d, $.ix(0, 2)), $.get(d, $.ix(0, 3))]), $.sub(1.0, q)), $.mul(e, q));
      e2 = $.idiv(e2, $.max(1e-06, $.float($np.hypot($.get(e2, 0), $.get(e2, 1)))));
      $.set_(d, $.ix(0, $.sl(null, 2, null)), $.add($.mul($.get(d, $.ix(0, $.sl(null, 2, null))), $.sub(1.0, q)), $.mul(pb, q)));
      $.set_(d, $.ix(0, $.sl(2, null, null)), e2);
      $.set_(d, $.ix(1, $.sl(null, 3, null)), $.add($.mul($.get(d, $.ix(1, $.sl(null, 3, null))), $.sub(1.0, q)), $.mul($np.array([largo, ancho, 0.0]), q)));
      $.set_(d, $.ix(2, 0), $.add($.mul($.get(d, $.ix(2, 0)), $.sub(1.0, q)), $.mul($.mul(largo, 1.03), q)));
    }
  }
}, ["datos", "manos", "cen", "k", "anch", "modelo"]);
$M_look_td._una_de_frente = $.f(function _una_de_frente$(V, i, cen, k, anch, lado_x) {
  let A, B, P, a, ancho, b, e, fa, fin, fl, im, ip, largo, mw, n, o, p, t, u, ub, w0, x, z, $t167, $t168, $t169, $t170, $t171;
  $t167 = $.arr($.get($M_look_td._TRAMOS, i), 2); im = $t167[0]; ip = $t167[1];
  $t168 = $.arr([$M_look_td._px($.get(V, im), cen, k), $M_look_td._px($.get(V, ip), cen, k)], 2); A = $t168[0]; B = $t168[1];
  e = $.sub(B.$mean(0), A.$mean(0));
  n = $.float($np.hypot($.get(e, 0), $.get(e, 1)));
  if ($.b($.lt(n, 2.0))) {
    return null;
  }
  e = $.div(e, n);
  p = $np.array([$.neg($.get(e, 1)), $.get(e, 0)]);
  o = B.$mean(0);
  P = $.sub($np.concatenate([A, B]), o);
  $t169 = $.arr([$.matmul(P, e), $.matmul(P, p)], 2); t = $t169[0]; u = $t169[1];
  fin = $.float(t.$max());
  ub = $.matmul($.sub(B, o), p);
  w0 = $.float($.sub(ub.$max(), ub.$min()));
  z = $.and_($.gt(t, $.sub(fin, $.mul(1.25, w0))), $.lt(t, $.sub(fin, $.mul(0.15, w0))));
  if ($.b($.lt(z.$sum(), 6))) {
    return null;
  }
  $t170 = $.arr([$.float($.get(u, z).$min()), $.float($.get(u, z).$max())], 2); a = $t170[0]; b = $t170[1];
  mw = $.mul(0.5, $.sub(b, a));
  $t171 = $.arr($.get($M_look_td.UNA_CERRADA, i), 2); fa = $t171[0]; fl = $t171[1];
  ancho = $.mul(fa, mw);
  largo = $.mul($.mul(2.0, ancho), fl);
  x = $.add($.mul(0.5, $.add(a, b)), $.mul($.mul($M_look_td.UNA_CERRADA_GIRA, mw), lado_x));
  return [$.add($.add(o, $.mul(p, x)), $.mul(e, $.sub($.sub(fin, $.mul($M_look_td.UNA_CERRADA_HUECO, anch)), largo))), e, largo, ancho];
}, ["V", "i", "cen", "k", "anch", "lado_x"]);
$M_look_td._una_del_menique_puno = $.f(function _una_del_menique_puno$(V, cen, k, anch) {
  let a, ancho, b, corre, cost, desde, e, largo, n, $t172;
  a = $M_look_td._px($.get(V, $.list($M_look_td.MENIQUE_ARRIBA)), cen, k).$mean(0);
  b = $M_look_td._px($.get(V, $.list($M_look_td.MENIQUE_PUNTA)), cen, k).$mean(0);
  e = $.sub(b, a);
  n = $.float($np.hypot($.get(e, 0), $.get(e, 1)));
  if ($.b($.lt(n, 2.0))) {
    return null;
  }
  e = $.div(e, n);
  $t172 = $.arr($M_look_td.MENIQUE_UNA, 5); ancho = $t172[0]; largo = $t172[1]; desde = $t172[2]; cost = $t172[3]; corre = $t172[4];
  b = $.add(b, $.mul($.mul($np.array([$.neg($.get(e, 1)), $.get(e, 0)]), corre), anch));
  largo = $.imul(largo, $.mul(anch, $.min($.max($.div(n, $.mul(0.1144, anch)), 0.6), 1.1)));
  return [$.sub(b, $.mul($.mul(e, largo), desde)), e, largo, $.mul(ancho, anch)];
}, ["V", "cen", "k", "anch"]);
$M_look_td._PRENDIDAS = $.set();
$M_look_td._px = $.f(function _px$(P, centro, k) {
  let d;
  d = $.sub($np.asarray(P, $np.float64), centro);
  return $np.stack([$.sub($.div($M_look_td.ANCHO, 2.0), $.mul($.get(d, $.ix($.ELLIPSIS, 0)), k)), $.add($.div($M_look_td.ALTO, 2.0), $.mul($.get(d, $.ix($.ELLIPSIS, 1)), k))], (-1));
}, ["P", "centro", "k"]);
$M_look_td.frente_palma = $.f(function frente_palma$(J, lado) {
  let a, b, c, nx, ny, nz, $t173, $t174;
  $t173 = $.arr([$.sub($.get(J, 5), $.get(J, 0)).$tolist(), $.sub($.get(J, 17), $.get(J, 0)).$tolist()], 2); a = $t173[0]; b = $t173[1];
  $t174 = $.arr([$.sub($.mul($.get(a, 1), $.get(b, 2)), $.mul($.get(a, 2), $.get(b, 1))), $.sub($.mul($.get(a, 2), $.get(b, 0)), $.mul($.get(a, 0), $.get(b, 2))), $.sub($.mul($.get(a, 0), $.get(b, 1)), $.mul($.get(a, 1), $.get(b, 0)))], 3); nx = $t174[0]; ny = $t174[1]; nz = $t174[2];
  c = $.mul($.div(nz, $.add($.pow($.add($.add($.mul(nx, nx), $.mul(ny, ny)), $.mul(nz, nz)), 0.5), 1e-09)), ($.b($.eq(lado, "R")) ? 1.0 : (-1.0)));
  c = $.min(1.0, $.max(0.0, $.div($.sub(c, 0.05), 0.3)));
  return $.mul($.mul(c, c), $.sub(3.0, $.mul(2.0, c)));
}, ["J", "lado"]);

// ---- rapido
const $M_rapido = {};
let $t175, $t184, $t185, $t186;
$M_rapido.FINGERS = $M_manos3d.FINGERS;
$t175 = $.arr([$M_look_td.ALTO, $M_look_td.ANCHO], 2); $M_rapido.ALTO = $t175[0]; $M_rapido.ANCHO = $t175[1];
$M_rapido._Huesos = $.clase(class _Huesos$ extends $.base($ctypes.Structure) {
}, {}, {_fields_: [["c", $.mul($ctypes.c_double, 5)], ["giro", $.mul($ctypes.c_double, 3)], ["pulgar_peso", $.mul($ctypes.c_double, 3)], ["like_t", $.mul($ctypes.c_double, 3)], ["like_r", $.mul($ctypes.c_double, 9)], ["abrir_v", $.mul($ctypes.c_double, 5)], ["apretar", $.mul($ctypes.c_double, 5)], ["baja_dedo", $.mul($ctypes.c_double, 4)], ["adentro", $.mul($ctypes.c_double, 9)], ["baja", $ctypes.c_double], ["baja_rampa", $ctypes.c_double], ["baja_indice", $ctypes.c_double], ["garra", $ctypes.c_double], ["garra_nudillo", $ctypes.c_double], ["garra_doblar", $.mul($ctypes.c_double, 2)], ["like", $ctypes.c_double], ["hay_adentro", $ctypes.c_int32], ["solo_puno", $ctypes.c_int32]]});
$M_rapido._Una = $.clase(class _Una$ extends $.base($ctypes.Structure) {
}, {}, {_fields_: $.add($.add((() => { const $r = []; for (const n of $.iter(["dedo", "nP", "nL", "nB", "nF"])) { $r.push([n, $ctypes.c_int32]);} return $r; })(), (() => { const $r = []; for (const n of $.iter(["ii", "libre", "base", "caras"])) { $r.push([n, $ctypes.c_void_p]);} return $r; })()), (() => { const $r = []; for (const n of $.iter(["giro", "corre", "tam", "baja", "corre_p", "tam_p", "baja_p"])) { $r.push([n, $ctypes.c_double]);} return $r; })())});
$M_rapido._LineasC = $.clase(class _LineasC$ extends $.base($ctypes.Structure) {
}, {}, {_fields_: $.add((() => { const $r = []; for (const n of $.iter(["nT", "nS", "nU", "nIC", "nPal", "lado"])) { $r.push([n, $ctypes.c_int32]);} return $r; })(), (() => { const $r = []; for (const n of $.iter(["fa", "WI", "VI", "niv", "bits", "ref", "dip", "pal", "cie", "z0", "ic", "de_palma", "corte", "B", "WW", "anc", "bor", "unas"])) { $r.push([n, $ctypes.c_void_p]);} return $r; })())});
$M_rapido._Cfg = $.clase(class _Cfg$ extends $.base($ctypes.Structure) {
}, {}, {_fields_: $.add((() => { const $r = []; for (const n of $.iter(["pliegue_ancho", "arruga_puno", "arruga_dip", "palma_apaga", "pico", "una_borde", "una_visible", "una_frente", "apaga_vis", "apaga_fr", "puno_vis", "puno_fr", "pulgar_fr", "pulgar_fr_antes", "una_ancho", "una_centrar", "una_largo", "una_ancla", "una_puno", "una_like"])) { $r.push([n, $ctypes.c_double]);} return $r; })(), (() => { const $r = []; for (const n of $.iter(["ancho", "alto", "filas"])) { $r.push([n, $ctypes.c_int32]);} return $r; })())});
$M_rapido.LIB = $ctypes.LIB;
$M_rapido.EN_C = true;
$M_rapido._p = $.f(function _p$(a) {
  return a.ctypes.data;
}, ["a"]);
$M_rapido._ps = $.f(function _ps$(a) {
  return $ctypes.fijo(a);
}, ["a"]);
$M_rapido._c = $.f(function _c$(a, tipo) {
  return $np.ascontiguousarray(a, tipo);
}, ["a", "tipo"]);
$M_rapido._Normales = $.clase(class _Normales$ extends $.base($.Objeto) {
  __init__(F, n) {
    const self = this;
    let orden, v, vs, $t176;
    F = $np.asarray(F);
    $t176 = $.arr([$.get(F, $.ix($.sl(null, null, null), 0)), $.get(F, $.ix($.sl(null, null, null), 1)), $.get(F, $.ix($.sl(null, null, null), 2))], 3); self.a = $t176[0]; self.b = $t176[1]; self.c = $t176[2];
    v = F.T.$reshape((-1));
    orden = $np.argsort(v, new $.KW({"kind": "stable"}));
    self.cara = $.get($np.tile($np.arange($.len(F)), 3), orden);
    vs = $.get(v, orden);
    self.ini = $np.flatnonzero($.get($np.r_, $.ix(true, $.ne($.get(vs, $.sl(1, null, null)), $.get(vs, $.sl(null, (-1), null))))));
    self.vert = $.get(vs, self.ini);
    self.n = n;
    self.F32 = $M_rapido._c(F, $np.int32);
  }
  __call__(V) {
    const self = this;
    let A, N, fn, n, x, y, $t177;
    if ($.b($M_rapido.EN_C)) {
      V = $M_rapido._c(V, $np.float64);
      N = $np.empty([self.n, 3], $np.float32);
      $M_rapido.LIB.r_normales($M_rapido._p(self.F32), $.len(self.F32), $M_rapido._p(V), self.n, 1.0, $M_rapido._p(N));
      return N;
    }
    A = $.get(V, self.a);
    $t177 = $.arr([$.sub($.get(V, self.b), A), $.sub($.get(V, self.c), A)], 2); x = $t177[0]; y = $t177[1];
    fn = $np.empty_like(x);
    $.set_(fn, $.ix($.sl(null, null, null), 0), $.sub($.mul($.get(x, $.ix($.sl(null, null, null), 1)), $.get(y, $.ix($.sl(null, null, null), 2))), $.mul($.get(x, $.ix($.sl(null, null, null), 2)), $.get(y, $.ix($.sl(null, null, null), 1)))));
    $.set_(fn, $.ix($.sl(null, null, null), 1), $.sub($.mul($.get(x, $.ix($.sl(null, null, null), 2)), $.get(y, $.ix($.sl(null, null, null), 0))), $.mul($.get(x, $.ix($.sl(null, null, null), 0)), $.get(y, $.ix($.sl(null, null, null), 2)))));
    $.set_(fn, $.ix($.sl(null, null, null), 2), $.sub($.mul($.get(x, $.ix($.sl(null, null, null), 0)), $.get(y, $.ix($.sl(null, null, null), 1))), $.mul($.get(x, $.ix($.sl(null, null, null), 1)), $.get(y, $.ix($.sl(null, null, null), 0)))));
    n = $np.zeros([self.n, 3], V.dtype);
    $.set_(n, self.vert, $np.add.reduceat($.get(fn, self.cara), self.ini, new $.KW({"axis": 0})));
    n = $.idiv(n, $np.maximum($np.sqrt($.mul(n, n).$sum(1, new $.KW({"keepdims": true}))), 1e-12));
    return n;
  }
}, {"__init__": ["F", "n"], "__call__": ["V"]}, {});
$M_rapido._FORMAS = $.D([]);
$M_rapido.CUANTAS = 24;
$M_rapido._dorso = $.f(function _dorso$(J, lado) {
  let a, b, nx, ny, nz, sz, $t178;
  $t178 = $.arr([$.sub($.get(J, 5), $.get(J, 0)).$tolist(), $.sub($.get(J, 17), $.get(J, 0)).$tolist()], 2); a = $t178[0]; b = $t178[1];
  nx = $.sub($.mul($.get(a, 1), $.get(b, 2)), $.mul($.get(a, 2), $.get(b, 1)));
  ny = $.sub($.mul($.get(a, 2), $.get(b, 0)), $.mul($.get(a, 0), $.get(b, 2)));
  nz = $.sub($.mul($.get(a, 0), $.get(b, 1)), $.mul($.get(a, 1), $.get(b, 0)));
  sz = $.mul($.div(nz, $.add($.pow($.add($.add($.mul(nx, nx), $.mul(ny, ny)), $.mul(nz, nz)), 0.5), 1e-09)), ($.b($.eq(lado, "L")) ? (-1.0) : 1.0));
  return $.min(1.0, $.max(0.0, $.sub(0.5, $.mul(3.0, sz))));
}, ["J", "lado"]);
$M_rapido._PIEL = $.D([]);
$M_rapido._piel = $.f(function _piel$(SW) {
  let idx, ini, r;
  r = $M_rapido._PIEL.$get($.id(SW));
  if (((r == null) || ($.get(r, 0) !== SW))) {
    idx = (() => { const $r = []; for (const j of $.iter($.range(15))) { $r.push($np.flatnonzero($.gt($.get(SW, $.ix($.sl(null, null, null), j)), 1e-06)));} return $r; })();
    ini = $.get($np.r_, $.ix(0, $np.cumsum((() => { const $r = []; for (const i of $.iter(idx)) { $r.push($.len(i));} return $r; })())));
    r = [SW, $M_rapido._c($.sub(1.0, SW.$sum(1)), $np.float64), $M_rapido._c($np.concatenate(idx), $np.int32), $M_rapido._c($np.concatenate((() => { const $r = []; for (const [j, i] of $.iter($.enumerate(idx))) { $r.push($.get(SW, $.ix(i, j)));} return $r; })()), $np.float64), $M_rapido._c(ini, $np.int32), $M_rapido._c($np.stack((() => { const $r = []; for (const i of $.iter($.range(1, 5))) { $r.push($np.clip($.get(SW, $.ix($.sl(null, null, null), $.sl($.mul(3, i), $.add($.mul(3, i), 3), null))).$sum(1), 0.0, 1.0));} return $r; })(), 1), $np.float64)];
    if (($.len($M_rapido._PIEL) > 8)) {
      $M_rapido._PIEL.$clear();
    }
    $.set_($M_rapido._PIEL, $.id(SW), r);
  }
  return r;
}, ["SW"]);
$M_rapido._huesos_c = $.f(function _huesos_c$(A, SW, PIV, ROT, cierre, D, R1, baja = 0.0, adentro = null, giro = null, garra = 0.0, palma_z = 1.0, apretar = null, baja_indice = 0.0, like = 0.0, punta = null) {
  let V, _, ad, ap, h, idx, ini, pes, resto, $t179, $t180, $t181, $t182, $t183;
  if (($.b($.gt(like, 0)) || $.b($M_manos3d.PUNO_PUNTA) || ((punta != null) && $.any(punta)) || $.b($M_manos3d.GARRA_DOBLES) || $.b($M_manos3d.GARRA_INDICE) || $.b($M_manos3d.GARRA_PARALELO) || $.b($M_manos3d.GARRA_ALZAR) || $.b($M_manos3d.GARRA_SIN_D))) {
    if (($.b($.le(like, 0)) || $.b($M_manos3d.PUNO_PUNTA) || $.b($M_manos3d.GARRA_DOBLES) || $.b($M_manos3d.GARRA_SIN_D) || ((punta != null) && $.any(punta)))) {
      return $M_rapido._huesos_py(A, SW, PIV, ROT, cierre, D, R1, baja, adentro, giro, garra, palma_z, apretar, baja_indice, like, punta);
    }
  }
  $t179 = $.arr($M_rapido._piel(SW), 6); _ = $t179[0]; resto = $t179[1]; idx = $t179[2]; pes = $t179[3]; ini = $t179[4]; _ = $t179[5];
  h = $M_rapido._Huesos();
  $.set_(h.c, $.sl(null, null, null), (() => { const $r = []; for (const x of $.iter(cierre)) { $r.push($.float(x));} return $r; })());
  $.set_(h.giro, $.sl(null, null, null), (() => { const $r = []; for (const x of $.iter($.or(giro, () => $M_manos3d.PULGAR_GIRO))) { $r.push($.float(x));} return $r; })());
  $.set_(h.like_t, $.sl(null, null, null), $M_manos3d.PULGAR_LIKE_T);
  $.set_(h.like_r, $.sl(null, null, null), (() => { const $r = []; for (const r of $.iter($M_manos3d.PULGAR_LIKE_R)) { for (const x of $.iter(r)) { $r.push(x);}} return $r; })());
  $.set_(h.abrir_v, $.sl(null, null, null), (() => { const $r = []; for (const i of $.iter($.range(5))) { $r.push($.float($np.radians($M_manos3d.ABRIR_V.$get(i, 0.0))));} return $r; })());
  ap = $.or(apretar, () => $M_manos3d.GARRA_APRETAR);
  $.set_(h.apretar, $.sl(null, null, null), (() => { const $r = []; for (const i of $.iter($.range(5))) { $r.push($.float(ap.$get(i, 0.0)));} return $r; })());
  $.set_(h.baja_dedo, $.sl(null, null, null), $M_manos3d.PUNO_BAJA_DEDO);
  if ((adentro != null)) {
    ad = $np.asarray(adentro, $np.float64);
    h.hay_adentro = 1;
    $.set_(h.adentro, $.sl(null, null, null), (($.b($.eq(ad.ndim, 2)) ? ad : $np.outer($M_manos3d.PULGAR_PESO, ad))).$ravel().$tolist());
  }
  $t180 = $.arr([$.float(baja), $.float($M_manos3d.PUNO_BAJA_RAMPA), $.float(baja_indice)], 3); h.baja = $t180[0]; h.baja_rampa = $t180[1]; h.baja_indice = $t180[2];
  $t181 = $.arr([$.float(garra), $.float($M_manos3d.GARRA_NUDILLO), $M_manos3d.GARRA_DOBLAR], 3); h.garra = $t181[0]; h.garra_nudillo = $t181[1]; $.set_(h.garra_doblar, $.sl(null, null, null), $t181[2]);
  $t182 = $.arr([$.float(like), $.int($.bool($M_manos3d.PUNO_BAJA_SOLO_PUNO))], 2); h.like = $t182[0]; h.solo_puno = $t182[1];
  $t183 = $.arr((function* () { for (const x of $.iter([A, PIV, ROT, D])) { yield $M_rapido._c(x, $np.float64);} })(), 4); A = $t183[0]; PIV = $t183[1]; ROT = $t183[2]; D = $t183[3];
  R1 = $M_rapido._c($np.asarray(R1), $np.float64);
  V = $np.empty_like(A);
  $M_rapido.LIB.r_huesos($ctypes.byref(h), $M_rapido._p(A), $.len(A), $M_rapido._p(resto), $M_rapido._p(idx), $M_rapido._p(pes), $M_rapido._p(ini), $M_rapido._p(PIV), $M_rapido._p(ROT), $M_rapido._p(D), $M_rapido._p(R1), $M_rapido._p(V));
  return V;
}, ["A", "SW", "PIV", "ROT", "cierre", "D", "R1", "baja", "adentro", "giro", "garra", "palma_z", "apretar", "baja_indice", "like", "punta"]);
$M_rapido._juntar_c = $.f(function _juntar_c$(V, SW, c) {
  let cc;
  if ($.b($.le($.max($.get(c, $.sl(1, 5, null))), 0.6))) {
    return V;
  }
  V = $np.array(V, $np.float64, new $.KW({"order": "C"}));
  cc = $M_rapido._c(c, $np.float64);
  $M_rapido.LIB.r_juntar($M_rapido._p(V), $M_rapido._p($.get($M_rapido._piel(SW), 5)), $.len(V), $M_rapido._p(cc), $.float($M_manos3d.PUNO_JUNTA));
  return V;
}, ["V", "SW", "c"]);
$t184 = true; $M_rapido._huesos_c.rapido = $t184; $M_rapido._juntar_c.rapido = $t184;
if (!$.b($.getattr($M_manos3d._posar_huesos, "rapido", false))) {
  $t185 = $.arr([$M_manos3d._posar_huesos, $M_manos3d._juntar_dedos], 2); $M_manos3d._huesos_py = $t185[0]; $M_manos3d._juntar_py = $t185[1];
}
$t186 = $.arr([$M_manos3d._huesos_py, $M_manos3d._juntar_py], 2); $M_rapido._huesos_py = $t186[0]; $M_rapido._juntar_py = $t186[1];
$M_manos3d._posar_huesos = ($.b($M_rapido.EN_C) ? $M_rapido._huesos_c : $M_rapido._huesos_py);
$M_manos3d._juntar_dedos = ($.b($M_rapido.EN_C) ? $M_rapido._juntar_c : $M_rapido._juntar_py);
$M_rapido.mano_modelo = $.f(function mano_modelo$(modelo, lado, cierre, dorso) {
  let N, V, c, ci, clave, d, extra, garra, like, lista, nor, r, $t187;
  c = (() => { const $r = []; for (const f of $.iter($M_rapido.FINGERS)) { $r.push($.round($.float(cierre.$get(f, 0.0)), 3));} return $r; })();
  garra = $.round($.float(cierre.$get("_garra", 0.0)), 3);
  like = $.round($.float(cierre.$get("_like", 0.0)), 3);
  d = (($.b($.gt($M_manos3d.PUNO_EXTRA, 0)) && $.b($.lt($.min($.get(c, $.sl(1, 5, null))), 0.5))) ? $.div($.round($.mul(dorso, 32.0)), 32.0) : 0.0);
  clave = [...$.it(c), garra, like, d];
  lista = $M_rapido._FORMAS.$setdefault([$.id(modelo), lado], $.D([]));
  r = lista.$get(clave);
  if ((r != null)) {
    return r;
  }
  ci = $.dict($.zip($M_rapido.FINGERS, c), new $.KW({"_garra": garra, "_like": like, "_dorso": d, "_junta": $.float($M_manos3d.DEDOS_JUNTOS_MANO.$get(lado, 0.0))}));
  $M_manos3d._LADO_REAL = lado;
  try {
    if (($.b($.eq(lado, "R")) && $.b($M_manos3d.ESPEJAR_DERECHA) && $.in_("L", modelo))) {
      V = $.mul($M_manos3d._posar_modelo(modelo, "L", ci), $M_manos3d.ESPEJO);
      extra = $M_manos3d._solo_izquierda(modelo);
      if ($.b(extra.$any())) {
        $.set_(V, extra, $.get($.get($.get(modelo, "R"), 0), extra));
      }
    } else {
      V = $M_manos3d._posar_modelo(modelo, lado, ci);
    }
  } finally {
    $M_manos3d._LADO_REAL = null;
  }
  nor = modelo.$get("_normales");
  if ((nor == null)) {
    $t187 = $M_rapido._Normales($.get(modelo, "caras"), $.len(V)); nor = $t187; $.set_(modelo, "_normales", $t187);
  }
  N = nor(V);
  if ($.b($.eq(lado, "L"))) {
    N = $.neg(N);
  }
  r = [$M_rapido._c(V, $np.float64), $M_rapido._c(N, $np.float32)];
  if ($.b($.ge($.len(lista), $M_rapido.CUANTAS))) {
    lista.$pop($.next($.iter(lista)));
  }
  $.set_(lista, clave, r);
  return r;
}, ["modelo", "lado", "cierre", "dorso"]);
$M_rapido.poner = $.f(function poner$(modelo, lado, cierre, J) {
  let N, N2, R, V, V2, m, o, s, $t188, $t189, $t190, $t191;
  m = $M_manos3d.marco_mano(J);
  if ((m == null)) {
    return null;
  }
  $t188 = $.arr(m, 3); o = $t188[0]; R = $t188[1]; s = $t188[2];
  $t189 = $.arr($M_rapido.mano_modelo(modelo, lado, cierre, $M_rapido._dorso(J, lado)), 2); V = $t189[0]; N = $t189[1];
  if ($.b($M_rapido.EN_C)) {
    $t190 = $.arr([$M_rapido._c(R, $np.float64), $M_rapido._c(o, $np.float64)], 2); R = $t190[0]; o = $t190[1];
    $t191 = $.arr([$np.empty_like(V), $np.empty_like(N)], 2); V2 = $t191[0]; N2 = $t191[1];
    $M_rapido.LIB.r_poner($M_rapido._p(V), $M_rapido._p(N), $.len(V), $M_rapido._p(R), $M_rapido._p(o), s, $M_rapido._p(V2), $M_rapido._p(N2));
    return [V2, N2];
  }
  return [$.add($.matmul($.mul(V, s), R.T), o), $.matmul(N, R.T.$astype($np.float32))];
}, ["modelo", "lado", "cierre", "J"]);
$M_rapido.vertices = $.f(function vertices$(lado, V, N, centro, escala, palma, W0 = 640, H0 = 480) {
  let d, out;
  out = $np.empty([$.len(V), 6], $np.float32);
  if ($.b($M_rapido.EN_C)) {
    centro = $M_rapido._c(centro, $np.float64);
    $M_rapido.LIB.r_vertices($M_rapido._p(V), $M_rapido._p(N), $.len(V), $M_rapido._p(centro), $.div($.neg(escala), $.div(W0, 2.0)), $.div($.neg(escala), $.div(H0, 2.0)), $M_rapido._p(out));
    return out;
  }
  d = $.sub(V, centro);
  $.set_(out, $.ix($.sl(null, null, null), 0), $.mul($.get(d, $.ix($.sl(null, null, null), 0)), $.div($.neg(escala), $.div(W0, 2.0))));
  $.set_(out, $.ix($.sl(null, null, null), 1), $.mul($.get(d, $.ix($.sl(null, null, null), 1)), $.div($.neg(escala), $.div(H0, 2.0))));
  $np.clip($.mul($.get(d, $.ix($.sl(null, null, null), 2)), (-3.0)), (-0.99), 0.99, new $.KW({"out": $.get(d, $.ix($.sl(null, null, null), 2))}));
  $.set_(out, $.ix($.sl(null, null, null), 2), $.get(d, $.ix($.sl(null, null, null), 2)));
  $.set_(out, $.ix($.sl(null, null, null), $.sl(3, null, null)), N);
  return out;
}, ["lado", "V", "N", "centro", "escala", "palma", "W0", "H0"]);
$M_rapido.NS = $M_manos3d.MUESTRAS_TRAZO;
$M_rapido.C5 = $np.linspace(0, $.sub($M_rapido.NS, 1), 6).$astype($.int);
$M_rapido.TRAMOS = (() => { const $r = []; for (const j of $.iter($.range(5))) { $r.push([$.int($.get($M_rapido.C5, j)), ($.int($.get($M_rapido.C5, $.add(j, 1))) + 1)]);} return $r; })();
$M_rapido._IDX = (() => { const $r = $.D(); for (const [i, f] of $.iter($.enumerate($M_rapido.FINGERS))) { $r.set(f, i);} return $r; })();
$M_rapido._pesos_curva = $.f(function _pesos_curva$(m) {
  let E;
  E = $.get($np.eye(m), null);
  return $.get($M_manos3d._curvas(E, $M_rapido.NS), 0);
}, ["m"]);
$M_rapido._Lineas = $.clase(class _Lineas$ extends $.base($.Objeto) {
  __init__(modelo, lado) {
    const self = this;
    let F, Q, VI, WI, WW, _, a, anc, b, base0, bits, bor, cie, corte, de_palma, dedo, dip, frac, ic, idx, ii, j, k4, lab, lis, n_, niv, pal, pl, quedan, r0, r1, ref, s, tr, w4, z0, $t192, $t193, $t194, $t195, $t196, $t197, $t200, $t201, $t202, $t203, $t204, $t205, $t208, $t209, $t211;
    F = $np.asarray($.get(modelo, "caras"));
    $t192 = $.arr($.get($.get(modelo, "piel_extra"), lado), 4); _ = $t192[0]; pl = $t192[1]; ic = $t192[2]; _ = $t192[3];
    self.ic = $np.asarray(ic);
    $t193 = $.arr([$np.asarray($.get(pl, "T")), $np.asarray($.get(pl, "B"), $np.float64)], 2); self.T = $t193[0]; self.B = $t193[1];
    self.vac = $.eq($.len(self.T), 0);
    $t194 = $.arr([[], null], 2); self.unas = $t194[0]; self.c = $t194[1];
    if ($.b(self.vac)) {
      return null;
    }
    self.fa = $.get(F, self.T);
    self.sg = ($.b($.eq(lado, "L")) ? (-1.0) : 1.0);
    $t195 = $.arr([[], [], [], [], [], []], 6); WI = $t195[0]; WW = $t195[1]; VI = $t195[2]; corte = $t195[3]; niv = $t195[4]; bits = $t195[5];
    $t196 = $.arr([[], [], [], [], [], [], [], []], 8); anc = $t196[0]; bor = $t196[1]; ref = $t196[2]; dip = $t196[3]; pal = $t196[4]; cie = $t196[5]; z0 = $t196[6]; base0 = $t196[7];
    $t197 = $.arr([[], []], 2); self.unas = $t197[0]; de_palma = $t197[1];
    frac = $np.linspace(0, 1, $M_rapido.NS);
    lab = $np.asarray($.get($.get(modelo, "etiqueta"), lado));
    for (const $t198 of $.iter($.get(pl, "trazos"))) {
      tr = $t198;
      idx = $np.asarray($.get(tr, "idx"));
      quedan = (() => { const $r = []; for (const [k, i] of $.iter($.enumerate(idx))) { if (!$.b($.ge(i, 0))) continue; $r.push(k);} return $r; })();
      ii = $.get(idx, $.ge(idx, 0));
      if ($.b(tr.$get("palma_puno"))) {
        de_palma = $.iadd(de_palma, (() => { const $r = []; for (const i of $.iter(ii)) { $r.push($.int(i));} return $r; })());
      }
      if (($.len(ii) < 2)) {
        continue;
      }
      if ($.b($.eq(tr.$get("tipo"), "una"))) {
        dedo = $.int($.get($.get(tr, "zona"), 0));
        self.unas.$append($.dict(new $.KW({"ii": ii, "dedo": dedo, "caras": $.get(F, $.get($np.nonzero($.eq(lab, dedo)), 0)), "libre": (() => { const $r = []; for (const k of $.iter($.or(tr.$get("libre"), () => []))) { if (!$.in_(k, quedan)) continue; $r.push(quedan.$index(k));} return $r; })(), "base": (() => { const $r = []; for (const k of $.iter($.or(tr.$get("base"), () => []))) { if (!$.in_(k, quedan)) continue; $r.push(quedan.$index(k));} return $r; })()})));
        continue;
      }
      Q = $M_rapido._pesos_curva($.len(ii));
      k4 = $.get($np.argsort($.neg($np.abs(Q)), new $.KW({"axis": 1, "kind": "stable"})), $.ix($.sl(null, null, null), $.sl(null, 4, null)));
      if ($.b($.lt($.get(k4.shape, 1), 4))) {
        k4 = $np.pad(k4, [[0, 0], [0, $.sub(4, $.get(k4.shape, 1))]]);
        w4 = $np.take_along_axis(Q, k4, 1);
        $.set_(w4, $.ix($.sl(null, null, null), $.sl($.get(Q.shape, 1), null, null)), 0.0);
      } else {
        w4 = $np.take_along_axis(Q, k4, 1);
      }
      WI.$append($.get(ii, k4));
      WW.$append(w4);
      VI.$append($.get(ii, $np.round($.mul(frac, ($.len(ii) - 1))).$astype($.int)));
      corte.$append($np.asarray($.get(tr, "corte"), $.bool));
      niv.$append((() => { const $r = []; for (const p of $.iter($.get(tr, "pesos"))) { $r.push($.max(0, $.int($.round($.mul($.mul($.float(p), $M_manos3d.PLIEGUE_GANANCIA), 20)))));} return $r; })());
      bits.$append($.sum((function* () { let $t199; for (const z of $.iter($.get(tr, "zona"))) { if (!$.b(($.b($.le(0, ($t199 = z))) && $.b($.le($t199, 5))))) continue; yield $.shl(1, z);} })()));
      anc.$append($.float(tr.$get("ancho", 1.0)));
      bor.$append($.float($.or(tr.$get("borroso", 0.0), () => 0.0)));
      ref.$append($M_rapido._IDX.$get(tr.$get("refuerzo_puno"), (-1)));
      dip.$append($.eq(tr.$get("nudillo"), "dip"));
      pal.$append($.and($.bool(tr.$get("palma_puno")), () => !$.b(tr.$get("fija"))));
      cie.$append($M_rapido._IDX.$get(tr.$get("cierre_dedo"), (-1)));
      z0.$append($.and($.in_(0, $.get(tr, "zona")), () => $.eq($.get($.get(tr, "zona"), 0), 0)));
      base0.$append($.eq($.tuple($.get(tr, "zona")), [0, 5]));
    }
    $t200 = $.arr([$np.array(WI), $.get($np.array(WW), $.ix($.ELLIPSIS, null))], 2); self.WI = $t200[0]; self.WW = $t200[1];
    $t201 = $.arr([$np.array(VI), $np.array(corte)], 2); self.VI = $t201[0]; self.corte = $t201[1];
    $t202 = $.arr([$np.array(niv), bits], 2); self.niv = $t202[0]; self.bits = $t202[1];
    $t203 = $.arr([$np.array(anc), $np.array(bor)], 2); self.anc = $t203[0]; self.bor = $t203[1];
    $t204 = $.arr([$np.array(ref), $np.array(dip)], 2); self.ref = $t204[0]; self.dip = $t204[1];
    $t205 = $.arr([$np.array(pal), $np.array(cie), $np.array(z0)], 3); self.pal = $t205[0]; self.cie = $t205[1]; self.z0 = $t205[2];
    self.base0 = $np.array(base0);
    self.de_palma = $np.array(de_palma, $.int);
    self.enteros = [];
    for (const $t206 of $.iter($.range($.len(self.bits)))) {
      s = $t206;
      lis = [];
      for (const $t207 of $.iter($.enumerate($M_rapido.TRAMOS))) {
        $t208 = $.arr($t207, 2); j = $t208[0]; $t209 = $.arr($t208[1], 2); a = $t209[0]; b = $t209[1];
        n_ = $.int($.get(self.niv, $.ix(s, j)));
        if ($.b($.le(n_, 0))) {
          continue;
        }
        for (const $t210 of $.iter($M_rapido._corridas($.get(self.corte, $.ix(s, $.sl(a, b, null)))))) {
          $t211 = $.arr($t210, 2); r0 = $t211[0]; r1 = $t211[1];
          if (($.b(lis) && $.b($.eq($.get($.get(lis, (-1)), 0), n_)) && $.b($.eq($.get($.get(lis, (-1)), 2), $.add($.add(a, r0), 1))))) {
            $.set_(lis, (-1), [n_, $.get($.get(lis, (-1)), 1), $.add(a, r1)]);
          } else {
            lis.$append([n_, $.add(a, r0), $.add(a, r1)]);
          }
        }
      }
      self.enteros.$append(lis);
    }
  }
}, {"__init__": ["modelo", "lado"]}, {});
$M_rapido._cfg = $.f(function _cfg$() {
  let c, $t212, $t213, $t214, $t215, $t216, $t217, $t218, $t219, $t220;
  c = $M_rapido._Cfg();
  $t212 = $.arr([$M_manos3d.PLIEGUE_ANCHO, $M_look_td.ARRUGA_PUNO, $M_look_td.ARRUGA_DIP_PUNO], 3); c.pliegue_ancho = $t212[0]; c.arruga_puno = $t212[1]; c.arruga_dip = $t212[2];
  $t213 = $.arr([$M_look_td.PALMA_PUNO_APAGA, $M_look_td.PLIEGUE_BORROSO_PICO], 2); c.palma_apaga = $t213[0]; c.pico = $t213[1];
  $t214 = $.arr([$M_manos3d.UNA_BORDE, $M_look_td.UNA_VISIBLE, $M_look_td.UNA_FRENTE], 3); c.una_borde = $t214[0]; c.una_visible = $t214[1]; c.una_frente = $t214[2];
  $t215 = $.arr($M_look_td.UNA_SE_APAGA, 2); c.apaga_vis = $t215[0]; c.apaga_fr = $t215[1];
  $t216 = $.arr($M_look_td.UNA_PUNO_VISIBLE, 2); c.puno_vis = $t216[0]; c.puno_fr = $t216[1];
  $t217 = $.arr($M_look_td.PULGAR_FRENTE, 2); c.pulgar_fr = $t217[0]; c.pulgar_fr_antes = $t217[1];
  $t218 = $.arr([$M_look_td.UNA_ANCHO, $M_look_td.UNA_CENTRAR, $M_look_td.UNA_LARGO], 3); c.una_ancho = $t218[0]; c.una_centrar = $t218[1]; c.una_largo = $t218[2];
  $t219 = $.arr([$M_look_td.UNA_ANCLA_PUNTA, $M_look_td.UNA_PUNO, $M_look_td.UNA_PULGAR_LIKE], 3); c.una_ancla = $t219[0]; c.una_puno = $t219[1]; c.una_like = $t219[2];
  $t220 = $.arr([$M_rapido.ANCHO, $M_rapido.ALTO, $M_look_td.FILAS_DATOS], 3); c.ancho = $t220[0]; c.alto = $t220[1]; c.filas = $t220[2];
  return c;
}, []);
$M_rapido._lineas_c = $.f(function _lineas_c$(L, lado) {
  let a, e, f, f8, g, i4, j, n, ref, sub, u, un, us, $t221, $t222, $t223, $t226, $t228, $t230, $t231, $t232, $t233, $t234;
  $t221 = []; g = $t221; L.guarda = $t221;
  ref = $.f(function ref$(a, tipo) {
    a = $M_rapido._c(a, tipo);
    g.$append(a);
    return $M_rapido._ps(a);
  }, ["a", "tipo"]);
  $t222 = $.arr([$np.int32, $np.float64], 2); i4 = $t222[0]; f8 = $t222[1];
  e = $M_rapido._LineasC();
  $t223 = $.arr([$.len(L.T), $.len(L.bits), $.len(L.unas), $.len(L.ic), $.len(L.de_palma)], 5); e.nT = $t223[0]; e.nS = $t223[1]; e.nU = $t223[2]; e.nIC = $t223[3]; e.nPal = $t223[4];
  e.lado = $.get($M_look_td.CODIGO, lado);
  sub = $np.zeros([$.len(L.bits), $.sub($M_rapido.NS, 1)], i4);
  for (const $t224 of $.iter($.range(5))) {
    j = $t224;
    $.set_(sub, $.ix($.sl(null, null, null), $.sl($.get($M_rapido.C5, j), $.get($M_rapido.C5, $.add(j, 1)), null)), $.get(L.niv, $.ix($.sl(null, null, null), $.sl(j, $.add(j, 1), null))));
  }
  for (const $t225 of $.iter([["fa", L.fa], ["WI", L.WI], ["VI", L.VI], ["niv", sub], ["bits", L.bits], ["ref", L.ref], ["dip", L.dip], ["pal", L.pal], ["cie", L.cie], ["z0", L.z0], ["ic", L.ic], ["de_palma", L.de_palma]])) {
    $t226 = $.arr($t225, 2); n = $t226[0]; a = $t226[1];
    $.setattr(e, n, ref(a, i4));
  }
  e.corte = ref(L.corte, $np.uint8);
  for (const $t227 of $.iter([["B", L.B], ["WW", $.get(L.WW, $.ix($.ELLIPSIS, 0))], ["anc", L.anc], ["bor", L.bor]])) {
    $t228 = $.arr($t227, 2); n = $t228[0]; a = $t228[1];
    $.setattr(e, n, ref(a, f8));
  }
  us = ($.mul($M_rapido._Una, $.max(1, $.len(L.unas))))();
  for (const $t229 of $.iter($.zip(us, L.unas))) {
    $t230 = $.arr($t229, 2); u = $t230[0]; un = $t230[1];
    f = $.get($M_rapido.FINGERS, $.get(un, "dedo"));
    $t231 = $.arr([$.get(un, "dedo"), $.len($.get(un, "ii")), $.len($.get(un, "libre")), $.len($.get(un, "base")), $.len($.get(un, "caras"))], 5); u.dedo = $t231[0]; u.nP = $t231[1]; u.nL = $t231[2]; u.nB = $t231[3]; u.nF = $t231[4];
    $t232 = $.arr([ref($.get(un, "ii"), i4), ref($.get(un, "libre"), i4), ref($.get(un, "base"), i4)], 3); u.ii = $t232[0]; u.libre = $t232[1]; u.base = $t232[2];
    u.caras = ref($.get(un, "caras"), i4);
    u.giro = $.float($np.radians($M_look_td.GIRO_UNA_DEDO.$get([lado, f], $M_look_td.GIRO_UNA.$get(lado, 0.0))));
    $t233 = $.arr($M_look_td.AJUSTE_UNA.$get([lado, f], [0.0, 1.0, 0.0]), 3); u.corre = $t233[0]; u.tam = $t233[1]; u.baja = $t233[2];
    $t234 = $.arr($M_look_td.AJUSTE_UNA_PUNO.$get([lado, f], [0.0, 1.0, 0.0]), 3); u.corre_p = $t234[0]; u.tam_p = $t234[1]; u.baja_p = $t234[2];
  }
  g.$append(us);
  e.unas = $ctypes.addressof(us);
  return e;
}, ["L", "lado"]);
$M_rapido._corridas = $.f(function _corridas$(b) {
  let i, j, n, out, $t235;
  $t235 = $.arr([[], 0, $.len(b)], 3); out = $t235[0]; i = $t235[1]; n = $t235[2];
  while ($.b($.lt(i, n))) {
    if ($.b($.get(b, i))) {
      j = i;
      while (($.b($.lt(j, n)) && $.b($.get(b, j)))) {
        j = $.iadd(j, 1);
      }
      if ($.b($.ge($.sub(j, i), 2))) {
        out.$append([i, j]);
      }
      i = j;
    } else {
      i = $.iadd(i, 1);
    }
  }
  return out;
}, ["b"]);
$M_rapido._clip01 = $.f(function _clip01$(x) {
  return ($.b($.lt(x, 0.0)) ? 0.0 : ($.b($.gt(x, 1.0)) ? 1.0 : x));
}, ["x"]);
$M_rapido._eje2 = $.f(function _eje2$(q) {
  let a, b, c, d, t, $t236;
  d = $.sub(q, q.$mean(0));
  $t236 = $.arr([$.float($.matmul($.get(d, $.ix($.sl(null, null, null), 0)), $.get(d, $.ix($.sl(null, null, null), 0)))), $.float($.matmul($.get(d, $.ix($.sl(null, null, null), 0)), $.get(d, $.ix($.sl(null, null, null), 1)))), $.float($.matmul($.get(d, $.ix($.sl(null, null, null), 1)), $.get(d, $.ix($.sl(null, null, null), 1))))], 3); a = $t236[0]; b = $t236[1]; c = $t236[2];
  t = $.mul(0.5, $np.arctan2($.mul(2.0, b), $.sub(a, c)));
  return $np.array([$np.cos(t), $np.sin(t)]);
}, ["q"]);
$M_rapido._CFG = null;
$M_rapido._CAPAS = (() => { const $r = []; for (const _ of $.iter($.range(3))) { $r.push($np.zeros([$.fdiv($M_rapido.ALTO, 2), $.fdiv($M_rapido.ANCHO, 2), 4], $np.uint8));} return $r; })();
$M_rapido.PRENDIDAS = $np.zeros([2, 5], $np.int32);
$M_rapido.detalles = $.f(function detalles$(manos, centro, escala, modelo) {
  let J, Js, L, V, anch, c5, capa, cen, ci, datos, fila, hay, k, lado, largos, m, $t237, $t238, $t240, $t241, $t242;
  if ((!$.b($M_rapido.EN_C) || (centro == null) || (modelo == null) || !$.b(manos))) {
    return $M_rapido.detalles_py(manos, centro, escala, modelo);
  }
  if (($M_rapido._CFG == null)) {
    $M_rapido._CFG = $M_rapido._cfg();
  }
  datos = $np.zeros([$M_look_td.FILAS_DATOS, 4, 4], $np.float32);
  $M_rapido._CAPAS.$append($M_rapido._CAPAS.$pop(0));
  capa = $.get($M_rapido._CAPAS, 0);
  capa.$fill(0);
  $t237 = $.arr([$M_rapido._c(centro, $np.float64), $.div($.mul(escala, $M_rapido.ANCHO), 640.0)], 2); cen = $t237[0]; k = $t237[1];
  Js = (() => { const $r = []; for (const m of $.iter(manos)) { $r.push($M_rapido._c($.get(m, 1), $np.float64));} return $r; })();
  largos = $.sorted((function* () { for (const J of $.iter(Js)) { yield $.pow($.float($.pow($.sub($.get(J, 9), $.get(J, 0)), 2).$sum()), 0.5);} })());
  anch = $.mul($.div($.add($.get(largos, $.fdiv(($.len(largos) - 1), 2)), $.get(largos, $.fdiv($.len(largos), 2))), 2.0), k);
  $t238 = $.arr([2, $ctypes.c_int32(0)], 2); fila = $t238[0]; hay = $t238[1];
  for (const $t239 of $.iter($.zip(manos, Js))) {
    $t240 = $.arr($t239, 2); m = $t240[0]; J = $t240[1];
    $t241 = $.arr([$.get(m, 0), (($.len(m) > 4) ? $.get(m, 4) : null)], 2); lado = $t241[0]; V = $t241[1];
    if (((V == null) || !$.in_(lado, modelo.$get("piel_extra", $.D([]))))) {
      continue;
    }
    L = modelo.$get($.add("_lineas_", lado));
    if ((L == null)) {
      $t242 = $M_rapido._Lineas(modelo, lado); L = $t242; $.set_(modelo, $.add("_lineas_", lado), $t242);
    }
    if (($.getattr(L, "c", null) == null)) {
      L.c = $M_rapido._lineas_c(L, lado);
      L.arriba = $copy.copy(L);
      L.arriba.niv = $np.where($.get(L.base0, $.ix($.sl(null, null, null), null)), 0, L.niv);
      L.arriba.c = $M_rapido._lineas_c(L.arriba, lado);
    }
    ci = ((($.len(m) > 6) && $.b($.get(m, 6))) ? $.get(m, 6) : $.D([]));
    c5 = ($.mul($ctypes.c_double, 5))(...$.it((() => { const $r = []; for (const f of $.iter($M_rapido.FINGERS)) { $r.push($.float(ci.$get(f, 0.0)));} return $r; })()));
    V = $M_rapido._c(V, $np.float64);
    fila = $M_rapido.LIB.r_detalles($ctypes.byref($M_rapido._CFG), $ctypes.byref((($.float(ci.$get("_like", 0.0)) > 0.5) ? $.getattr(L, "arriba", L) : L).c), $M_rapido._p(V), $M_rapido._p(J), $M_rapido._p(cen), k, anch, $.or_($.or_(1, ($.b($.get(m, 2)) ? 2 : 0)), ($.b($.get(m, 3)) ? 4 : 0)), c5, $.float(ci.$get("_like", 0.0)), fila, $M_rapido._p(datos), $M_rapido._p(capa), $M_rapido._p($M_rapido.PRENDIDAS), $ctypes.byref(hay));
    $.set_(datos, $.ix($.get($M_look_td.CODIGO, lado), 1, 1), $M_look_td.frente_palma(J, lado));
  }
  $M_look_td.unas_cerradas(datos, manos, cen, k, anch, modelo);
  return [datos, ($.b(hay.value) ? capa : null), anch];
}, ["manos", "centro", "escala", "modelo"]);
$M_rapido.detalles_py = $.f(function detalles_py$(manos, centro, escala, modelo) {
  let L, P2, Q, V, _, a, activa, anch, b, bi, borrar, c, c5, c_, capa, cen, ci, cmin, d_, datos, dib, f_, fac, fac_palma, fila, g, gg, h, i_, j, k, kk, kr, lado, largos, lis, lleno, m, n_, nv, nx, ny, nz, p, palma_, pc, q_, r0, r1, s, t, trazar, tri, u, u_, v, v_, val, vis, z_, $t243, $t245, $t246, $t247, $t248, $t249, $t251, $t252, $t253, $t255, $t256, $t258, $t260;
  datos = $np.zeros([$M_look_td.FILAS_DATOS, 4, 4], $np.float32);
  if (((centro == null) || (modelo == null) || !$.b(manos))) {
    return [datos, null, 0.0];
  }
  capa = null;
  cen = $np.asarray(centro, $np.float64);
  k = $.div($.mul(escala, $M_rapido.ANCHO), 640.0);
  largos = (() => { const $r = []; for (const m of $.iter(manos)) { $r.push($.float($np.linalg.norm($.sub($.get($np.asarray($.get(m, 1)), 9), $.get($np.asarray($.get(m, 1)), 0)))));} return $r; })();
  anch = $.mul($.float($np.median(largos)), k);
  fila = 2;
  $t243 = $.arr([[], []], 2); trazar = $t243[0]; borrar = $t243[1];
  for (const $t244 of $.iter(manos)) {
    m = $t244;
    $t245 = $.arr([$.get(m, 0), (($.len(m) > 4) ? $.get(m, 4) : null)], 2); lado = $t245[0]; V = $t245[1];
    if (((V == null) || !$.in_(lado, modelo.$get("piel_extra", $.D([]))))) {
      continue;
    }
    L = modelo.$get($.add("_lineas_", lado));
    if ((L == null)) {
      $t246 = $M_rapido._Lineas(modelo, lado); L = $t246; $.set_(modelo, $.add("_lineas_", lado), $t246);
    }
    h = $.get($M_look_td.CODIGO, lado);
    ci = ((($.len(m) > 6) && $.b($.get(m, 6))) ? $.get(m, 6) : $.D([]));
    c5 = (() => { const $r = []; for (const f of $.iter($M_rapido.FINGERS)) { $r.push($.float(ci.$get(f, 0.0)));} return $r; })();
    cmin = $.min($.get(c5, $.sl(1, null, null)));
    pc = $M_look_td._px($.get(V, L.ic).$mean(0), cen, k);
    $.set_(datos, $.ix(h, 0), [$.get(pc, 0), $.get(pc, 1), anch, $.or_($.or_(1, ($.b($.get(m, 2)) ? 2 : 0)), ($.b($.get(m, 3)) ? 4 : 0))]);
    $.set_(datos, $.ix(h, 1, 0), cmin);
    $.set_(datos, $.ix(h, 1, 1), $M_look_td.frente_palma($.get(m, 1), lado));
    $.set_(datos, $.ix(h, 2), $.get(c5, $.sl(null, 4, null)));
    $.set_(datos, $.ix(h, 3, 0), $.get(c5, 4));
    if ($.b(L.vac)) {
      continue;
    }
    tri = $.get(V, L.fa);
    $t247 = $.arr([$.get(tri, $.ix($.sl(null, null, null), 0)), $.get(tri, $.ix($.sl(null, null, null), 1)), $.get(tri, $.ix($.sl(null, null, null), 2))], 3); a = $t247[0]; b = $t247[1]; c = $t247[2];
    $t248 = $.arr([$.sub(b, a), $.sub(c, a)], 2); u = $t248[0]; v = $t248[1];
    nz = $.mul($.sub($.mul($.get(u, $.ix($.sl(null, null, null), 0)), $.get(v, $.ix($.sl(null, null, null), 1))), $.mul($.get(u, $.ix($.sl(null, null, null), 1)), $.get(v, $.ix($.sl(null, null, null), 0)))), L.sg);
    p = $.mul(tri, $.get(L.B, $.ix($.sl(null, null, null), $.sl(null, null, null), null))).$sum(1);
    P2 = $M_look_td._px(p, cen, k);
    vis = $.gt(nz, 0);
    if ($.b($.len(L.de_palma))) {
      i_ = L.de_palma;
      $t249 = $.arr([$.get(u, i_), $.get(v, i_)], 2); u_ = $t249[0]; v_ = $t249[1];
      nx = $.sub($.mul($.get(u_, $.ix($.sl(null, null, null), 1)), $.get(v_, $.ix($.sl(null, null, null), 2))), $.mul($.get(u_, $.ix($.sl(null, null, null), 2)), $.get(v_, $.ix($.sl(null, null, null), 1))));
      ny = $.sub($.mul($.get(u_, $.ix($.sl(null, null, null), 2)), $.get(v_, $.ix($.sl(null, null, null), 0))), $.mul($.get(u_, $.ix($.sl(null, null, null), 0)), $.get(v_, $.ix($.sl(null, null, null), 2))));
      z_ = $.get(nz, i_);
      palma_ = $.float($.div(z_, $np.maximum($np.sqrt($.add($.add($.mul(nx, nx), $.mul(ny, ny)), $.mul(z_, z_))), 1e-12)).$mean());
    } else {
      palma_ = 1.0;
    }
    fac_palma = $M_rapido._clip01($.div($.add(palma_, 0.1), 0.35));
    c_ = $np.array($.add(c5, [0.0]));
    kk = $np.clip($.div($.sub(c_, 0.6), 0.3), 0.0, 1.0);
    kr = $.get(kk, L.ref);
    fac = $np.where($.ge(L.ref, 0), $np.where(L.dip, $.sub(1.0, $.mul($M_look_td.ARRUGA_DIP_PUNO, kr)), $.add(1.0, $.mul($M_look_td.ARRUGA_PUNO, kr))), 1.0);
    fac = $np.where(L.pal, $.mul(fac, $.sub(1.0, $.mul($M_look_td.PALMA_PUNO_APAGA, $M_rapido._clip01($.div($.sub(cmin, 0.5), 0.4))))), fac);
    fac = $np.where($.ge(L.cie, 0), $.get(kk, L.cie), fac);
    fac = $np.where($.le(fac, 0.01), 0.0, fac);
    fac = $.mul(fac, $np.where($.ge(L.ref, 0), 1.0, ($.b($.gt(fac_palma, 0.01)) ? fac_palma : 0.0)));
    if (($.b($.gt($.get(c5, 0), 0.5)) && $.b($.gt($.div($.sum($.get(c5, $.sl(1, null, null))), 4.0), 0.5)))) {
      fac = $np.where(L.z0, 0.0, fac);
    }
    if (($.float($.or(ci, () => $.D([])).$get("_like", 0.0)) > 0.5)) {
      fac = $np.where(L.base0, 0.0, fac);
    }
    dib = $.and_($.get(vis, L.VI), L.corte);
    activa = $np.flatnonzero($.and_($.gt(fac, 0), $.ge(dib.$sum(1), 2)));
    if ($.b($.len(activa))) {
      Q = $np.rint($.mul($.get(L.WW, activa), $.get($.mul(P2, 0.5), $.get(L.WI, activa))).$sum(2)).$astype($np.int32);
      g = $.max(1.0, $.div($.mul(anch, $M_manos3d.PLIEGUE_ANCHO), 100.0));
      lleno = $.eq($.get(dib, activa), $.get(L.corte, activa)).$all(1);
      for (const $t250 of $.iter($.enumerate(activa))) {
        $t251 = $.arr($t250, 2); n_ = $t251[0]; s = $t251[1];
        $t252 = $.arr([$.get(Q, n_), $.float($.get(fac, s))], 2); q_ = $t252[0]; f_ = $t252[1];
        gg = $.max(1, $.int($.round($.mul($.mul(0.5, g), $.get(L.anc, s)))));
        if ($.b($.get(lleno, n_))) {
          lis = $.get(L.enteros, s);
        } else {
          $t253 = $.arr([$.get(dib, s).$tolist(), []], 2); d_ = $t253[0]; lis = $t253[1];
          for (const $t254 of $.iter($.enumerate($M_rapido.TRAMOS))) {
            $t255 = $.arr($t254, 2); j = $t255[0]; $t256 = $.arr($t255[1], 2); r0 = $t256[0]; r1 = $t256[1];
            nv = $.int($.get(L.niv, $.ix(s, j)));
            if ($.b($.gt(nv, 0))) {
              lis = $.iadd(lis, (() => { const $r = []; for (const [x, y] of $.iter($M_rapido._corridas($.get(d_, $.sl(r0, r1, null))))) { $r.push([nv, $.add(r0, x), $.add(r0, y)]);} return $r; })());
            }
          }
        }
        if (!$.b(lis)) {
          continue;
        }
        if ($.b($.get(L.bor, s))) {
          borrar.$append([s, q_, f_, lis, $.get(L.bits, s), h, gg, $.mul($.mul(anch, $.get(L.bor, s)), 0.5)]);
        } else {
          for (const $t257 of $.iter(lis)) {
            $t258 = $.arr($t257, 3); nv = $t258[0]; r0 = $t258[1]; r1 = $t258[2];
            trazar.$append([$.div($.mul(f_, nv), 20.0), (-$.len(trazar)), $.get(q_, $.sl(r0, r1, null)), gg, $.get(L.bits, s), h]);
          }
        }
      }
    }
    fila = $M_rapido._unas(datos, fila, L, lado, h, m, V, p, P2, vis, cen, k, anch, c5, ci);
  }
  if (($.b(trazar) || $.b(borrar))) {
    capa = $np.zeros([$.fdiv($M_rapido.ALTO, 2), $.fdiv($M_rapido.ANCHO, 2), 4], $np.uint8);
    trazar.$sort(new $.KW({"key": ((t) => ([$.get(t, 0), $.get(t, 1)]))}));
    for (const $t259 of $.iter(trazar)) {
      $t260 = $.arr($t259, 6); val = $t260[0]; _ = $t260[1]; q_ = $t260[2]; gg = $t260[3]; bi = $t260[4]; h = $t260[5];
      $cv2.polylines(capa, [q_], false, [$.min(255.0, $.round($.mul(val, 255.0))), $.mul(bi, 4), $.mul(h, 255), 0], gg, $cv2.LINE_8);
    }
    for (const $t261 of $.iter(borrar)) {
      t = $t261;
      $M_rapido._borrosa(capa, ...$.it($.get(t, $.sl(1, null, null))));
    }
  }
  $M_look_td.unas_cerradas(datos, manos, cen, k, anch, modelo);
  return [datos, capa, anch];
}, ["manos", "centro", "escala", "modelo"]);
$M_rapido._borrosa = $.f(function _borrosa$(capa, q, fac, lis, bi, h, gg, sgb) {
  let Hh, Wh, cap, e, g2, m0, nv, pad, qq, r0, r1, sel, sh, val, x0, x1, y0, y1, z, $t262, $t263, $t264, $t265, $t266, $t268;
  sgb = $.max(0.6, sgb);
  gg = $.max(gg, $.int($.round($.mul(1.4, sgb))));
  e = ($.b($.ge(sgb, 2.4)) ? 2 : 1);
  $t262 = $.arr($.get(capa.shape, $.sl(null, 2, null)), 2); Hh = $t262[0]; Wh = $t262[1];
  pad = $.add($.add(gg, 2), $.int($np.ceil($.mul(3.0, sgb))));
  $t263 = $.arr([$.max($.sub($.int($.get(q, $.ix($.sl(null, null, null), 0)).$min()), pad), 0), $.max($.sub($.int($.get(q, $.ix($.sl(null, null, null), 1)).$min()), pad), 0)], 2); x0 = $t263[0]; y0 = $t263[1];
  $t264 = $.arr([$.min($.add($.add($.int($.get(q, $.ix($.sl(null, null, null), 0)).$max()), pad), 1), Wh), $.min($.add($.add($.int($.get(q, $.ix($.sl(null, null, null), 1)).$max()), pad), 1), Hh)], 2); x1 = $t264[0]; y1 = $t264[1];
  if (($.b($.le(x1, x0)) || $.b($.le(y1, y0)))) {
    return null;
  }
  cap = $np.zeros([$.fdiv($.sub($.add($.sub(y1, y0), e), 1), e), $.fdiv($.sub($.add($.sub(x1, x0), e), 1), e)], $np.float32);
  if ($.b($.eq(e, 1))) {
    $t265 = $.arr([$.sub(q, $np.array([x0, y0], $np.int32)), 0], 2); qq = $t265[0]; sh = $t265[1];
    g2 = gg;
  } else {
    $t266 = $.arr([$np.rint($.sub($.mul($.div($.add($.sub(q, $np.array([x0, y0])), 0.5), e), 16.0), 8.0)).$astype($np.int32), 4], 2); qq = $t266[0]; sh = $t266[1];
    g2 = $.max(1, $.int($.round($.div(gg, e))));
  }
  for (const $t267 of $.iter(lis)) {
    $t268 = $.arr($t267, 3); nv = $t268[0]; r0 = $t268[1]; r1 = $t268[2];
    $cv2.polylines(cap, [$.get(qq, $.sl(r0, r1, null))], false, $.div($.mul(fac, nv), 20.0), g2, $cv2.LINE_8, sh);
  }
  m0 = $.float(cap.$max());
  if ($.b($.le(m0, 0))) {
    return null;
  }
  cap = $cv2.GaussianBlur(cap, [0, 0], $.div(sgb, e));
  cap = $.imul(cap, $.div($.mul(m0, $M_look_td.PLIEGUE_BORROSO_PICO), $.max($.float(cap.$max()), 1e-06)));
  if ($.b($.gt(e, 1))) {
    cap = $.get($cv2.resize(cap, null, new $.KW({"fx": e, "fy": e, "interpolation": $cv2.INTER_LINEAR})), $.ix($.sl(null, $.sub(y1, y0), null), $.sl(null, $.sub(x1, x0), null)));
  }
  val = $cv2.convertScaleAbs(cap, new $.KW({"alpha": 255.0}));
  z = $.get(capa, $.ix($.sl(y0, y1, null), $.sl(x0, x1, null)));
  sel = $.gt(val, $.get(z, $.ix($.ELLIPSIS, 0)));
  $.set_(z, sel, $np.stack([$.get(val, sel), $np.full($.int(sel.$sum()), $.mul(bi, 4), $np.uint8), $np.full($.int(sel.$sum()), $.mul(h, 255), $np.uint8), $np.zeros($.int(sel.$sum()), $np.uint8)], 1));
}, ["capa", "q", "fac", "lis", "bi", "h", "gg", "sgb"]);
$M_rapido._unas = $.f(function _unas$(datos, fila, L, lado, h, m, V, p, P2, vis_all, cen, k, anch, c5, ci) {
  let J2, P, ancho, antes, ar2, ar3, b2, baja, c2, ce, cerca, cg, clave, corr, corre, costado, cx, cy, cz, d3, dedo, dq, eje, ent, fr_min, frente, g_, gu, hm, ii, largo, pb, perp, pl_, pp, puno, pvis, q, r3, rad, sg_, t2, t3, t_, tam, tmax, u, u_, un, ut, v, ve, vis_min, xs, ys, $t270, $t271, $t272, $t273, $t274, $t275, $t276, $t277, $t278, $t279;
  gu = $.max(1.0, $.div($.mul(anch, $M_manos3d.UNA_BORDE), 100.0));
  J2 = $M_look_td._px($np.asarray($.get(m, 1), $np.float64), cen, k);
  hm = $.sub($.get(J2, 17), $.get(J2, 5));
  hm = $.div(hm, $.max($.float($np.hypot($.get(hm, 0), $.get(hm, 1))), 1e-06));
  puno = $.gt($.min($.get(c5, $.sl(1, null, null))), 0.8);
  for (const $t269 of $.iter(L.unas)) {
    un = $t269;
    if ($.b($.ge(fila, $M_look_td.FILAS_DATOS))) {
      break;
    }
    $t270 = $.arr([$.get(un, "dedo"), $.get(un, "ii")], 2); dedo = $t270[0]; ii = $t270[1];
    if (($.b($.eq(dedo, 0)) && $.b($.gt($.get(c5, 0), 0.5)))) {
      continue;
    }
    clave = [lado, dedo];
    antes = $.in_(clave, $M_look_td._PRENDIDAS);
    $M_look_td._PRENDIDAS.$discard(clave);
    P = $.get(P2, ii);
    pvis = $.float($.get(vis_all, ii).$mean());
    $t271 = $.arr(($.b(antes) ? $M_look_td.UNA_SE_APAGA : [$M_look_td.UNA_VISIBLE, $M_look_td.UNA_FRENTE]), 2); vis_min = $t271[0]; fr_min = $t271[1];
    ent = $.and($.gt(dedo, 0), () => puno);
    if ($.b(ent)) {
      $t272 = $.arr([$.min(vis_min, $.get($M_look_td.UNA_PUNO_VISIBLE, 0)), $.min(fr_min, $.get($M_look_td.UNA_PUNO_VISIBLE, 1))], 2); vis_min = $t272[0]; fr_min = $t272[1];
    }
    if ($.b($.eq(dedo, 0))) {
      fr_min = $.max(fr_min, ($.b(antes) ? $.get($M_look_td.PULGAR_FRENTE, 1) : $.get($M_look_td.PULGAR_FRENTE, 0)));
    }
    if ($.b($.lt(pvis, vis_min))) {
      continue;
    }
    d3 = $.get(p, ii);
    d3 = $.sub(d3, d3.$mean(0));
    r3 = $np.roll(d3, (-1), 0);
    cx = $.float($.sub($.mul($.get(d3, $.ix($.sl(null, null, null), 1)), $.get(r3, $.ix($.sl(null, null, null), 2))), $.mul($.get(d3, $.ix($.sl(null, null, null), 2)), $.get(r3, $.ix($.sl(null, null, null), 1)))).$sum());
    cy = $.float($.sub($.mul($.get(d3, $.ix($.sl(null, null, null), 2)), $.get(r3, $.ix($.sl(null, null, null), 0))), $.mul($.get(d3, $.ix($.sl(null, null, null), 0)), $.get(r3, $.ix($.sl(null, null, null), 2)))).$sum());
    cz = $.float($.sub($.mul($.get(d3, $.ix($.sl(null, null, null), 0)), $.get(r3, $.ix($.sl(null, null, null), 1))), $.mul($.get(d3, $.ix($.sl(null, null, null), 1)), $.get(r3, $.ix($.sl(null, null, null), 0)))).$sum());
    ar3 = $.mul(0.5, $.pow($.add($.add($.mul(cx, cx), $.mul(cy, cy)), $.mul(cz, cz)), 0.5));
    $t273 = $.arr([$.get(P, $.ix($.sl(null, null, null), 0)), $.get(P, $.ix($.sl(null, null, null), 1))], 2); xs = $t273[0]; ys = $t273[1];
    ar2 = $.mul(0.5, $.abs(($.float($.matmul(xs, $np.roll(ys, 1))) - $.float($.matmul(ys, $np.roll(xs, 1))))));
    frente = ($.b($.gt(ar3, 1e-12)) ? $.div(ar2, $.mul($.mul(ar3, k), k)) : 1.0);
    if (($.b($.lt(frente, fr_min)) || $.b($.lt(ar2, $.mul($.mul(4, gu), gu))) || !$.b($.get(un, "libre")) || !$.b($.get(un, "base")))) {
      continue;
    }
    pb = $.get(P, $.get(un, "base")).$mean(0);
    pl_ = $.get(P, $.get(un, "libre")).$mean(0);
    largo = $.float($np.hypot(...$.it($.sub(pl_, pb))));
    if ($.b($.lt(largo, 2.0))) {
      continue;
    }
    q = $np.zeros([0, 2]);
    if ($.b($.len($.get(un, "caras")))) {
      t3 = $.get(V, $.get(un, "caras"));
      $t274 = $.arr([$.sub($.get(t3, $.ix($.sl(null, null, null), 1)), $.get(t3, $.ix($.sl(null, null, null), 0))), $.sub($.get(t3, $.ix($.sl(null, null, null), 2)), $.get(t3, $.ix($.sl(null, null, null), 0)))], 2); u = $t274[0]; v = $t274[1];
      ve = $.gt($.mul($.sub($.mul($.get(u, $.ix($.sl(null, null, null), 0)), $.get(v, $.ix($.sl(null, null, null), 1))), $.mul($.get(u, $.ix($.sl(null, null, null), 1)), $.get(v, $.ix($.sl(null, null, null), 0)))), L.sg), 0);
      q = $M_look_td._px($.div($.get(t3, ve).$sum(1), 3.0), cen, k);
    }
    dq = $.sub(q, pb);
    rad = $.max($.mul(3.0, largo), $.mul(0.25, anch));
    cerca = $.get(q, $.lt($.mul(dq, dq).$sum(1), $.mul(rad, rad)));
    eje = $M_rapido._eje2((($.len(cerca) >= 6) ? cerca : P));
    if (($.float($.matmul(eje, $.sub(pb, $.get(J2, $.get($M_look_td.NUDILLO, dedo))))) < 0)) {
      eje = $.neg(eje);
    }
    g_ = $np.radians($M_look_td.GIRO_UNA_DEDO.$get([lado, $.get($M_rapido.FINGERS, dedo)], $M_look_td.GIRO_UNA.$get(lado, 0.0)));
    $t275 = $.arr([$.float($np.cos(g_)), $.float($np.sin(g_))], 2); cg = $t275[0]; sg_ = $t275[1];
    eje = $np.array([$.sub($.mul($.get(eje, 0), cg), $.mul($.get(eje, 1), sg_)), $.add($.mul($.get(eje, 0), sg_), $.mul($.get(eje, 1), cg))]);
    perp = $np.array([$.neg($.get(eje, 1)), $.get(eje, 0)]);
    costado = $M_rapido._clip01($.div($.sub(0.75, frente), 0.3));
    pp = $.matmul(P, perp);
    ancho = $.mul(($.float($.sub(pp.$max(), pp.$min())) * 0.5), $.add($M_look_td.UNA_ANCHO, $.mul($.sub(1.0, $M_look_td.UNA_ANCHO), costado)));
    ancho = $.max(ancho, $.mul(0.3, largo));
    if ($.b($.lt(ancho, 1.5))) {
      continue;
    }
    if (($.len(q) > 6)) {
      $t276 = $.arr([$.matmul(dq, eje), $.matmul(dq, perp)], 2); t_ = $t276[0]; u_ = $t276[1];
      ce = $.and_($.lt($np.abs($.sub(t_, $.mul(largo, 0.5))), $.mul(largo, 0.8)), $.lt($np.abs(u_), $.mul(3, ancho)));
      if ($.b($.gt($np.count_nonzero(ce), 4))) {
        corr = $.mul(perp, $.mul($M_look_td.UNA_CENTRAR, ($.float($.get(u_, ce).$mean()) - $.float($.sub(pp, $.matmul(pb, perp)).$mean()))));
        if ($.b($.gt($.max($.abs($.get(corr, 0)), $.abs($.get(corr, 1))), 0.5))) {
          pb = $.add(pb, corr);
        }
      }
    }
    $t277 = $.arr($M_look_td.AJUSTE_UNA.$get([lado, $.get($M_rapido.FINGERS, dedo)], [0.0, 1.0, 0.0]), 3); corre = $t277[0]; tam = $t277[1]; baja = $t277[2];
    if ($.b(ent)) {
      $t278 = $.arr($M_look_td.AJUSTE_UNA_PUNO.$get([lado, $.get($M_rapido.FINGERS, dedo)], [0.0, 1.0, 0.0]), 3); c2 = $t278[0]; t2 = $t278[1]; b2 = $t278[2];
      $t279 = $.arr([$.add(corre, c2), $.mul(tam, t2), $.add(baja, b2)], 3); corre = $t279[0]; tam = $t279[1]; baja = $t279[2];
    }
    if ($.b($.eq(dedo, 0))) {
      tam = $.imul(tam, $.sub(1.0, $.mul($.sub(1.0, $M_look_td.UNA_PULGAR_LIKE), $.float(ci.$get("_like", 0.0)))));
    } else {
      tam = $.imul(tam, $.add(1.0, $.mul($.sub($M_look_td.UNA_PUNO, 1.0), $M_rapido._clip01($.div($.sub($.get(c5, dedo), 0.8), 0.2)))));
    }
    pb = $.add($.add(pb, $.mul($.mul(hm, corre), ancho)), $.mul($.mul(eje, baja), largo));
    ut = $.mul($M_look_td.UNA_ANCLA_PUNTA, $.sub(1.0, $.mul($M_look_td.UNA_LARGO, tam)));
    pb = $.add(pb, $.mul(eje, $.mul(ut, $.float($.matmul($.sub(P, pb), eje).$max()))));
    tmax = $.div($.mul($.mul($.float($.matmul($.sub(P, pb), eje).$max()), $M_look_td.UNA_LARGO), tam), $.max(1e-06, $.sub(1.0, ut)));
    largo = $.imul(largo, $.mul($M_look_td.UNA_LARGO, tam));
    ancho = $.imul(ancho, tam);
    $M_look_td._PRENDIDAS.$add(clave);
    $.set_(datos, $.ix(fila, 0), [$.get(pb, 0), $.get(pb, 1), $.get(eje, 0), $.get(eje, 1)]);
    $.set_(datos, $.ix(fila, 1), [largo, ancho, costado, $.add(dedo, $.mul(8, h))]);
    $.set_(datos, $.ix(fila, 2), [tmax, 1.0, gu, $.get(c5, dedo)]);
    fila = $.iadd(fila, 1);
  }
  return fila;
}, ["datos", "fila", "L", "lado", "h", "m", "V", "p", "P2", "vis_all", "cen", "k", "anch", "c5", "ci"]);

// ---- daft_td
const $M_daft_td = {};
let $t280, $t281, $t283, $t284, $t287;
$M_daft_td.deque = $collections.deque;
$M_daft_td.JUNTOS = $M_juego.JUNTOS; $M_daft_td.UMBRALES_MP = $M_juego.UMBRALES_MP; $M_daft_td.MEDIDAS_MP = $M_juego.MEDIDAS_MP; $M_daft_td.UMBRAL_MP_DEF = $M_juego.UMBRAL_MP_DEF; $M_daft_td.RANGO_MP = $M_juego.RANGO_MP; $M_daft_td.FRENTE = $M_juego.FRENTE; $M_daft_td.ACOPLE = $M_juego.ACOPLE; $M_daft_td.CENTRO_RETENER = $M_juego.CENTRO_RETENER; $M_daft_td.CENTRO_TAU = $M_juego.CENTRO_TAU; $M_daft_td.CONFIRMA_DIBUJO = $M_juego.CONFIRMA_DIBUJO; $M_daft_td.MANO_RETENER = $M_juego.MANO_RETENER; $M_daft_td.CONFIRMA_PULGAR = $M_juego.CONFIRMA_PULGAR; $M_daft_td.PULGAR_AFUERA = $M_juego.PULGAR_AFUERA; $M_daft_td.REARME = $M_juego.REARME; $M_daft_td.REFRACTARIO = $M_juego.REFRACTARIO; $M_daft_td.GIRO_CALMA = $M_juego.GIRO_CALMA; $M_daft_td.GIRO_FIRME = $M_juego.GIRO_FIRME; $M_daft_td.BAJA_FIRME = $M_juego.BAJA_FIRME; $M_daft_td.MANOS_LIBRES = $M_juego.MANOS_LIBRES; $M_daft_td.SEPARACION_MINIMA = $M_juego.SEPARACION_MINIMA; $M_daft_td.VENTANA = $M_juego.VENTANA; $M_daft_td.clave = $M_juego.clave; $M_daft_td.Euro = $M_juego.Euro; $M_daft_td.coincide = $M_juego.coincide; $M_daft_td.frontal_cara = $M_juego.frontal_cara; $M_daft_td.sacudida = $M_juego.sacudida;
$M_daft_td.FINGERS = $M_poses_live.FINGERS; $M_daft_td.INICIAL = $M_poses_live.INICIAL; $M_daft_td.medir = $M_poses_live.medir; $M_daft_td.CALIB = $M_poses_live.CALIB; $M_daft_td.cruz = $M_poses_live.cruz; $M_daft_td.largo_ = $M_poses_live.largo;
$M_daft_td.recto = $M_dedos_mp.recto; $M_daft_td.alcance = $M_dedos_mp.alcance; $M_daft_td.punta = $M_dedos_mp.punta; $M_daft_td.CADENAS = $M_dedos_mp.CADENAS;
$M_daft_td.marco_mano = $M_manos3d.marco_mano;
$M_daft_td.MOVER = $.D([[true, [0.018, 0.8, 0.015]], [false, [0.025, 0.6, 0.02]]]);
$M_daft_td.VEL_MEZCLA = 0.6;
$M_daft_td.DEDO_TAU = 0.028;
$M_daft_td.LECTURA_RAPIDA = 0.045;
$M_daft_td.POSES = "poses_harder.json";
$M_daft_td.TIEMPO = "tiempo.json";
$M_daft_td.PARTIDAS = "_partidas.txt";
$t280 = $.arr([0.22, 0.35], 2); $M_daft_td.TOL_HARDER = $t280[0]; $M_daft_td.TOL_WORK = $t280[1];
$M_daft_td.RETARDO = 0.1;
$t281 = $.arr([47.596, 1.94377], 2); $M_daft_td.ENTRADA = $t281[0]; $M_daft_td.COMPAS = $t281[1];
$M_daft_td.VERDE_ANTES = 0.1;
$M_daft_td.LUZ_DEDOS = ["thumb", "index", "middle", "ring", "pinky", "hand"];
$M_daft_td.cargar_poses = $.f(function cargar_poses$(ruta = $M_daft_td.POSES) {
  let d, g, n, out, v;
  if (!$.b($os.path.exists(ruta))) {
    return null;
  }
  d = $json.load($.open(ruta, new $.KW({"encoding": "utf-8"})));
  out = [];
  for (const $t282 of $.iter($.get(d, "notas"))) {
    n = $t282;
    g = $.get($.get(d, "gestos"), $.get(n, "gesto"));
    v = g.$get("voz");
    out.$append($.dict(new $.KW({"t": $.float($.get(n, "t")), "lado": $.get(g, "lado"), "dedos": $.get(g, "dedos"), "cara": $.get(g, "cara"), "activa": true, "dur": 0.3, "dudosa": false, "n": $.get(n, "n"), "gesto": $.get(n, "gesto"), "tipo": $.get(g, "tipo"), "luz": $.get(g, "luz"), "texto": g.$get("texto"), "clip": g.$get("clip"), "va": n.$get("va"), "voz": ($.b(v) ? [$.get(v, 0), $.get(v, 1), $.frozenset($.get(v, 2)), $.get(v, 3)] : null)})));
  }
  return $.sorted(out, new $.KW({"key": ((e) => ($.get(e, "t")))}));
}, ["ruta"]);
$M_daft_td.sacudida = $.f(function sacudida$(d, ahora) {
  let dif, p, sig;
  p = (() => { const $r = []; for (const [t, y] of $.iter(d)) { if (!$.b($.le($.sub(ahora, t), 1.4))) continue; $r.push(y);} return $r; })();
  if (($.len(p) < 4)) {
    return false;
  }
  if (($.len(p) > 24)) {
    p = $.get(p, $.sl(null, null, 2));
  }
  dif = $np.diff($np.array(p, $.float));
  if (($.float($np.abs(dif).$sum()) < 0.45)) {
    return false;
  }
  sig = (() => { const $r = []; for (const v of $.iter(dif)) { if (!$.b($.gt($.abs(v), 0.015))) continue; $r.push($np.sign(v));} return $r; })();
  return $.ge($.sum((function* () { for (const i of $.iter($.range(1, $.len(sig)))) { if (!$.b($.ne($.get(sig, i), $.get(sig, $.sub(i, 1))))) continue; yield 1;} })()), 2);
}, ["d", "ahora"]);
$t283 = $.arr([960, 720], 2); $M_daft_td.ANCHO_HUD = $t283[0]; $M_daft_td.ALTO_HUD = $t283[1];
$t284 = $.arr([640, 480], 2); $M_daft_td.W0 = $t284[0]; $M_daft_td.H0 = $t284[1];
$M_daft_td.LARGO_PALMA = 0.083;
$M_daft_td.FOCO = 0.85;
$M_daft_td.SOLO_INDICE_PULGAR = $.D([["L", 0.95], ["R", 0.95]]);
$M_daft_td.PULGAR_LIKE_NUDILLO = 0.58;
$M_daft_td.PULGAR_LIKE_BASE = 0.0;
$M_daft_td.LIKE_MARCO = $.D([["R", $np.array([[0.2873, (-0.0347), (-0.9573)], [0.2979, (-0.9466), 0.1237], [(-0.9104), (-0.3206), (-0.2616)]])]]);
$M_daft_td._ESP = $np.diag([(-1.0), 1.0, 1.0]);
$.set_($M_daft_td.LIKE_MARCO, "L", $np.stack([$.matmul($M_daft_td._ESP, $.get($.get($M_daft_td.LIKE_MARCO, "R"), $.ix($.sl(null, null, null), 0))), $.matmul($M_daft_td._ESP, $.get($.get($M_daft_td.LIKE_MARCO, "R"), $.ix($.sl(null, null, null), 1))), $.neg($.matmul($M_daft_td._ESP, $.get($.get($M_daft_td.LIKE_MARCO, "R"), $.ix($.sl(null, null, null), 2))))], 1));
$M_daft_td.LIKE_FUERZA = 1.0;
$M_daft_td.PUNO_INCLINA = 20.0;
$M_daft_td.ACOPLE_MENIQUE = 0.5;
$M_daft_td.PULGAR_ABIERTO = (-0.3);
$M_daft_td.inclinar = $.f(function inclinar$(J, grados, lado = "L") {
  let G, R_, Rm, _, c, m, $t285, $t286;
  if ($.b($.eq(lado, "R"))) {
    grados = $.neg(grados);
  }
  J = $np.asarray(J, $np.float64);
  m = $M_daft_td.marco_mano(J);
  if (((m == null) || $.b($.lt($.abs(grados), 0.001)))) {
    return J;
  }
  $t285 = $.arr(m, 3); _ = $t285[0]; R_ = $t285[1]; _ = $t285[2];
  $t286 = $.arr($cv2.Rodrigues($np.array([$np.radians(grados), 0.0, 0.0])), 2); G = $t286[0]; _ = $t286[1];
  Rm = $.matmul($.matmul(R_, G), R_.T);
  c = J.$mean(0);
  return $.add($.matmul($.sub(J, c), Rm.T), c);
}, ["J", "grados", "lado"]);
$M_daft_td._gira = $.f(function _gira$(eje, g) {
  let v;
  v = $np.zeros(3);
  $.set_(v, "xyz".$index(eje), $np.radians(g));
  return $.get($cv2.Rodrigues(v), 0);
}, ["eje", "g"]);
$M_daft_td._AB_R = $np.array([[0.98804, 0.13033, (-0.08235)], [0.14871, (-0.94655), 0.28622], [(-0.04064), (-0.29504), (-0.95462)]]);
$M_daft_td._AB_L = $np.array([[(-0.98774), (-0.12707), (-0.09065)], [0.14627, (-0.95624), (-0.25339)], [(-0.05448), (-0.26354), 0.96311]]);
$M_daft_td._DO_L = $np.array([[0.98774, 0.12707, 0.09065], [0.14627, (-0.95624), (-0.25339)], [0.05448, 0.26354, (-0.96311)]]);
$M_daft_td._PX_M = 3800.0;
$M_daft_td._ESC_M = 0.08296;
$M_daft_td._LIKE_CI = $.dict(new $.KW({"thumb": 0.0, "index": 1.0, "middle": 1.0, "ring": 1.0, "pinky": 1.0, "_like": 1.0}));
$M_daft_td._ABIERTA_CI = $.dict(new $.KW({"thumb": 0.45, "index": 0.0, "middle": 0.0, "ring": 0.0, "pinky": 0.0, "_like": 0.0}));
$M_daft_td.ARMADAS = $.D([["never", $.dict(new $.KW({"L": $.dict(new $.KW({"ci": $M_daft_td._LIKE_CI, "M": $.matmul($M_daft_td._gira("z", (-97)), $.get($M_daft_td.LIKE_MARCO, "L")), "en": [(-574), (-196), (-0.03)], "toques": $.dict(new $.KW({"muneca": 58})), "malla": "never"})), "R": $.dict(new $.KW({"ci": $M_daft_td._ABIERTA_CI, "M": $M_daft_td._AB_R}))}))], ["ever", $.dict(new $.KW({"L": $.dict(new $.KW({"ci": $.dict(new $.KW({"thumb": 0.2, "index": 1.0, "middle": 1.0, "ring": 1.0, "pinky": 1.0, "_like": 0.0})), "M": $.matmul($.matmul($.matmul($M_daft_td._gira("z", (-42)), $M_daft_td._gira("x", (-24))), $M_daft_td._gira("y", (-20))), $M_daft_td._AB_L), "en": [(-131), (-92), 0.045], "s": 0.78, "malla": "ever"})), "R": $.dict(new $.KW({"ci": $M_daft_td._ABIERTA_CI, "M": $M_daft_td._AB_R}))}))], ["after", $.dict(new $.KW({"L": $.dict(new $.KW({"ci": $.dict($M_daft_td._ABIERTA_CI, new $.KW({"thumb": 0.3})), "M": $.matmul($.matmul($M_daft_td._gira("z", (-34)), $M_daft_td._gira("y", (-50))), $M_daft_td._AB_L), "en": [(-250), 70, 0.07], "toques": $.dict(new $.KW({"thumb": [0, 0, (-30)], "thumb1": [0, 0, (-60)]}))})), "R": $.dict(new $.KW({"ci": $M_daft_td._LIKE_CI, "M": $.matmul($M_daft_td._gira("z", 6), $.get($M_daft_td.LIKE_MARCO, "R")), "s": 1.12}))}))], ["work is", $.dict(new $.KW({"L": $.dict(new $.KW({"ci": $.dict(new $.KW({"thumb": (-0.2), "index": 0.0, "middle": 1.0, "ring": 1.0, "pinky": 1.0, "_like": 0.0})), "M": $.matmul($M_daft_td._gira("z", (-8)), $M_daft_td._AB_L), "en": [(-455), 20, 0.0]})), "R": $.dict(new $.KW({"ci": $.D([])}))}))], ["over", $.dict(new $.KW({"L": $.dict(new $.KW({"ci": $.dict(new $.KW({"thumb": 1.0, "index": 1.0, "middle": 1.0, "ring": 1.0, "pinky": 1.0, "_like": 0.0})), "s": 1.02, "M": $.matmul($.matmul($.matmul($M_daft_td._gira("z", (-57)), $M_daft_td._gira("x", (-24))), $M_daft_td._gira("y", 38)), $M_daft_td._DO_L), "en": [(-323), (-62), (-0.03)], "malla": "over"})), "R": $.dict(new $.KW({"ci": $.dict($M_daft_td._ABIERTA_CI, new $.KW({"thumb": (-0.1)})), "M": $M_daft_td._AB_R}))}))]]);
$.set_($M_daft_td.ARMADAS, "hour*", $.dict(new $.KW({"L": $.get($.get($M_daft_td.ARMADAS, "after"), "L"), "R": $.dict(new $.KW({"ci": $.dict(new $.KW({"_like": 0.0}))}))})));
$.set_($M_daft_td.ARMADAS, "more than*", $.dict(new $.KW({"L": $.dict(new $.KW({"ci": $.dict(new $.KW({"thumb": 1.0, "index": 1.0, "middle": 1.0, "ring": 1.0, "pinky": 1.0, "_like": 0.0})), "M": $.matmul($M_daft_td._gira("z", (-6)), $M_daft_td._DO_L), "en": [(-400), 10, 0.0]})), "R": $.dict(new $.KW({"ci": $.D([])}))})));
$.set_($M_daft_td.ARMADAS, "our*", $.dict(new $.KW({"L": $.get($.get($M_daft_td.ARMADAS, "after"), "L"), "R": $.dict(new $.KW({"ci": $.dict(new $.KW({"thumb": 1.0, "index": 1.0, "middle": 1.0, "ring": 1.0, "pinky": 1.0, "_like": 0.0}))}))})));
$t287 = $.arr([0.165, 0.045], 2); $M_daft_td.SEPARADAS = $t287[0]; $M_daft_td.SEPARADAS_Y = $t287[1];
$M_daft_td._HUESOS = $.dict(new $.KW({"thumb": [0, 3], "thumb1": [1, 3], "thumb2": [2, 3], "index": [3, 6], "index1": [4, 6]}));
$M_daft_td._girar_parte = $.f(function _girar_parte$(V, N, w, c, rv) {
  let G, i, q;
  i = $np.flatnonzero($.gt(w, 0.01));
  q = $np.minimum($.add($.mul($.get(w, i), 24.0), 0.5).$astype($.int), 24);
  G = $.get($np.stack((() => { const $r = []; for (const k of $.iter($.range(25))) { $r.push($.get($cv2.Rodrigues($.div($.mul(rv, k), 24.0)), 0));} return $r; })()), q);
  $.set_(V, i, $.add($np.einsum("nij,nj->ni", G, $.sub($.get(V, i), c)), c));
  $.set_(N, i, $np.einsum("nij,nj->ni", G, $.get(N, i)));
}, ["V", "N", "w", "c", "rv"]);
$M_daft_td.retocar = $.f(function retocar$(modelo, lado, J, V, N, toques, k) {
  let R_, a_, b_, borde, cl, m, mu_, o, p, s_, w, $t288, $t289, $t291, $t292, $t293;
  m = $M_daft_td.marco_mano(J);
  if (((m == null) || $.b($.le(k, 0.0)) || !$.b(toques))) {
    return [V, N];
  }
  $t288 = $.arr([$np.array(V, $np.float64), $np.array(N, $np.float32)], 2); V = $t288[0]; N = $t288[1];
  $t289 = $.arr(m, 3); o = $t289[0]; R_ = $t289[1]; s_ = $t289[2];
  for (const $t290 of $.iter($M_daft_td._HUESOS.$items())) {
    $t291 = $.arr($t290, 2); p = $t291[0]; $t292 = $.arr($t291[1], 2); a_ = $t292[0]; b_ = $t292[1];
    if ($.in_(p, toques)) {
      cl = $.mod("_peso_%s_%s", [lado, p]);
      w = modelo.$get(cl);
      if ((w == null)) {
        $t293 = $.get($np.asarray($.get($.get(modelo, $.add("huesos_", lado)), 0)), $.ix($.sl(null, null, null), $.sl(a_, b_, null))).$sum(1); w = $t293; $.set_(modelo, cl, $t293);
      }
      borde = $.and_($.gt(w, 0.35), $.lt(w, 0.65));
      if ($.b(borde.$any())) {
        $M_daft_td._girar_parte(V, N, w, $.get(V, borde).$mean(0), $.mul($np.radians($np.array($.get(toques, p), $np.float64)), k));
      }
    }
  }
  if ($.in_("muneca", toques)) {
    mu_ = $.get(toques, "muneca");
    w = $np.clip($.div($.sub(0.02, $.div($.matmul($.sub(V, o), $.get(R_, $.ix($.sl(null, null, null), 1))), s_)), 0.42), 0.0, 1.0);
    $M_daft_td._girar_parte(V, N, $.mul($.mul(w, w), $.sub(3.0, $.mul(2.0, w))), o, $.mul($np.radians($np.array(($.b($np.isscalar(mu_)) ? [0.0, 0.0, mu_] : mu_), $np.float64)), k));
  }
  return [$np.ascontiguousarray(V), $np.ascontiguousarray(N)];
}, ["modelo", "lado", "J", "V", "N", "toques", "k"]);
$M_daft_td._DOBLES = $.D([]);
$M_daft_td.malla_armada = $.f(function malla_armada$(lado, J, V, N, pose, k) {
  let N2, R_, V2, m, o, s_, $t294;
  m = $M_daft_td.marco_mano(J);
  if (((m == null) || !$.in_($.add(pose, "_V"), $M_daft_td._DOBLES) || $.b($.ne(lado, "L")))) {
    return [V, N];
  }
  $t294 = $.arr(m, 3); o = $t294[0]; R_ = $t294[1]; s_ = $t294[2];
  V2 = $.add(V, $.mul($.sub($.add($.mul($.matmul($.get($M_daft_td._DOBLES, $.add(pose, "_V")), R_.T), s_), o), V), k));
  N2 = $.add(N, $.mul($.sub($.matmul($.get($M_daft_td._DOBLES, $.add(pose, "_N")), R_.T), N), k));
  return [$np.ascontiguousarray(V2, $np.float64), $np.ascontiguousarray(N2, $np.float32)];
}, ["lado", "J", "V", "N", "pose", "k"]);
$M_daft_td.letras_armada = $.f(function letras_armada$(J, pose) {
  let R_, c, d, m, o, s_, $t295, $t296;
  m = $M_daft_td.marco_mano(J);
  if (((m == null) || !$.in_($.add(pose, "_letras"), $M_daft_td._DOBLES))) {
    return null;
  }
  $t295 = $.arr(m, 3); o = $t295[0]; R_ = $t295[1]; s_ = $t295[2];
  $t296 = $.arr($.mul($.matmul($.get($M_daft_td._DOBLES, $.add(pose, "_letras")), R_.T), s_), 2); c = $t296[0]; d = $t296[1];
  return [$.add(c, o), d];
}, ["J", "pose"]);
$M_daft_td.hacia_armada = $.f(function hacia_armada$(J, lado, ci, pose, k, J_der = null, ci_der = null) {
  let R2, R_, _, e, es, f, m, md, meta, o, o2, rv, s2, s_, v, x, $t298, $t299, $t300, $t301;
  e = $.get($M_daft_td.ARMADAS, pose).$get(lado);
  if ((!$.b(e) || $.b($.le(k, 0.0)))) {
    return [J, ci];
  }
  ci = $.dict(ci);
  for (const $t297 of $.iter($.get(e, "ci").$items())) {
    $t298 = $.arr($t297, 2); f = $t298[0]; v = $t298[1];
    x = $.float(ci.$get(f, 0.0));
    $.set_(ci, f, $.add(x, $.mul($.sub(v, x), k)));
  }
  if ((e.$get("M") == null)) {
    return [J, ci];
  }
  m = $M_daft_td.marco_mano(J);
  if ((m == null)) {
    return [J, ci];
  }
  $t299 = $.arr(m, 3); o = $t299[0]; R_ = $t299[1]; s_ = $t299[2];
  $t300 = $.arr($cv2.Rodrigues($.matmul($.get(e, "M"), R_.T)), 2); rv = $t300[0]; _ = $t300[1];
  R2 = $.matmul($.get($cv2.Rodrigues($.mul(rv, k)), 0), R_);
  $t301 = $.arr([o, $.mul(s_, $.add(1.0, $.mul($.sub(e.$get("s", 1.0), 1.0), k)))], 2); o2 = $t301[0]; s2 = $t301[1];
  if (($.b(e.$get("en")) && (J_der != null))) {
    md = $M_daft_td.marco_mano(J_der);
    if ((md != null)) {
      es = $.div($.div($.get(md, 2), $M_daft_td._ESC_M), $.get($.get($M_daft_td.ARMADAS, pose), "R").$get("s", 1.0));
      meta = $.add($.get(md, 0), $.mul($np.array([$.div($.neg($.get($.get(e, "en"), 0)), $M_daft_td._PX_M), $.div($.get($.get(e, "en"), 1), $M_daft_td._PX_M), $.neg($.get($.get(e, "en"), 2))]), es));
      o2 = $.add(o, $.mul($.sub(meta, o), k));
      s2 = $.add(s_, $.mul($.sub($.mul($.div($.get(md, 2), $.get($.get($M_daft_td.ARMADAS, pose), "R").$get("s", 1.0)), e.$get("s", 1.0)), s_), k));
    }
  }
  return [$.add($.mul($.matmul($.div($.matmul($.sub(J, o), R_), s_), R2.T), s2), o2), ci];
}, ["J", "lado", "ci", "pose", "k", "J_der", "ci_der"]);
$M_daft_td.palma_a_camara = $.f(function palma_a_camara$(J, lado) {
  let n, nn;
  J = $np.asarray(J, $np.float64);
  n = $M_daft_td.cruz($.sub($.get(J, 5), $.get(J, 0)), $.sub($.get(J, 17), $.get(J, 0)));
  nn = $M_daft_td.largo_(n);
  return $.and($.gt(nn, 1e-09), () => $.gt($.mul($.div($.float($.get(n, 2)), nn), ($.b($.eq(lado, "R")) ? 1.0 : (-1.0))), 0.3));
}, ["J", "lado"]);
$M_daft_td.de_costado = $.f(function de_costado$(J, lado, k) {
  let R_, _, giro, gk, m, o, rv, $t302, $t303, $t304;
  J = $np.asarray(J, $np.float64);
  m = $M_daft_td.marco_mano(J);
  if (((m == null) || $.b($.le(k, 0)))) {
    return J;
  }
  $t302 = $.arr(m, 3); o = $t302[0]; R_ = $t302[1]; _ = $t302[2];
  giro = $.matmul($.get($M_daft_td.LIKE_MARCO, lado), R_.T);
  $t303 = $.arr($cv2.Rodrigues(giro), 2); rv = $t303[0]; _ = $t303[1];
  $t304 = $.arr($cv2.Rodrigues($.mul(rv, k)), 2); gk = $t304[0]; _ = $t304[1];
  return $.add(o, $.matmul($.sub(J, o), gk.T));
}, ["J", "lado", "k"]);
$M_daft_td.manos_mediapipe = $.f(function manos_mediapipe$(texto, espejada = true, etiqueta_al_reves = true) {
  let Hc, J, Wc, a_, b_, cat, d, den, der, es_der, esc, f, g, h, k, lados, largo, lm, lms, muneca, nombre, num, out, p, pares, ppm, px, res, score, u_, v_, w, wls, $t305, $t307, $t308, $t309;
  try {
    d = $json.loads(texto);
  } catch ($e) {
    if ($.esexc($e, $.Exception)) {
      return [];
    } else throw $e;
  }
  g = $.or(d.$get("gestureResults"), () => $.or(d.$get("handResults"), () => d));
  lms = $.or(g.$get("landmarks"), () => []);
  wls = $.or(g.$get("worldLandmarks"), () => []);
  lados = $.or(g.$get("handedness"), () => $.or(g.$get("handednesses"), () => []));
  res = $.or(d.$get("resolution"), () => $.D([]));
  $t305 = $.arr([$.float(res.$get("width", 1280)), $.float(res.$get("height", 720))], 2); Wc = $t305[0]; Hc = $t305[1];
  f = $.mul($M_daft_td.FOCO, Wc);
  out = [];
  for (const $t306 of $.iter($.enumerate(lms))) {
    $t307 = $.arr($t306, 2); k = $t307[0]; lm = $t307[1];
    if (($.b($.ge(k, $.len(wls))) || ($.len(lm) < 21) || ($.len($.get(wls, k)) < 21))) {
      continue;
    }
    p = $np.array((() => { const $r = []; for (const q of $.iter(lm)) { $r.push([$.get(q, "x"), $.get(q, "y")]);} return $r; })(), $np.float64);
    w = $np.array((() => { const $r = []; for (const q of $.iter($.get(wls, k))) { $r.push([$.get(q, "x"), $.get(q, "y"), $.get(q, "z")]);} return $r; })(), $np.float64);
    if ($.b(espejada)) {
      $.set_(p, $.ix($.sl(null, null, null), 0), $.sub(1.0, $.get(p, $.ix($.sl(null, null, null), 0))));
      $.set_(w, $.ix($.sl(null, null, null), 0), $.neg($.get(w, $.ix($.sl(null, null, null), 0))));
    }
    px = $.mul(p, $np.array([Wc, Hc]));
    pares = [[0, 0, 5, 0, 5, 9, 13], [5, 17, 17, 9, 9, 13, 17]];
    $t308 = $.arr([$.sub($.get(px, $.get(pares, 0)), $.get(px, $.get(pares, 1))), $.sub($.get(w, $.ix($.get(pares, 0), $.sl(null, 2, null))), $.get(w, $.ix($.get(pares, 1), $.sl(null, 2, null))))], 2); u_ = $t308[0]; v_ = $t308[1];
    num = $.float($np.sqrt($.mul(u_, u_).$sum(1)).$sum());
    den = $.float($np.sqrt($.mul(v_, v_).$sum(1)).$sum());
    if (($.b($.lt(den, 1e-06)) || $.b($.lt(num, 0.001)))) {
      continue;
    }
    ppm = $.div(num, den);
    muneca = $np.array([$.div($.sub($.get(px, $.ix(0, 0)), $.div(Wc, 2)), ppm), $.div($.sub($.get(px, $.ix(0, 1)), $.div(Hc, 2)), ppm), $.div(f, ppm)]);
    largo = $M_daft_td.largo_($.sub($.get(w, [5, 9, 13, 17]).$mean(0), $.get(w, 0)));
    esc = ($.b($.gt(largo, 1e-06)) ? $.div($M_daft_td.LARGO_PALMA, largo) : 1.0);
    J = $.add($.mul($.sub(w, $.get(w, 0)), esc), muneca);
    cat = ($.b($.lt(k, $.len(lados))) ? $.get(lados, k) : null);
    if ($.isinstance(cat, $.list)) {
      cat = ($.b(cat) ? $.get(cat, 0) : null);
    }
    nombre = $.or($.or(cat, () => $.D([])).$get("categoryName"), () => $.or($.or(cat, () => $.D([])).$get("label"), () => "Right"));
    score = $.float($.or(cat, () => $.D([])).$get("score", 1.0));
    es_der = $.ne($.eq(nombre.$lower(), "right"), $.bool(etiqueta_al_reves));
    out.$append($.dict(new $.KW({"joints3d": J, "joints2d": px, "is_right": es_der, "score": score, "mp_recto": (() => { const $r = $.D(); for (const [f_, c] of $.iter($M_daft_td.CADENAS.$items())) { $r.set(f_, [$M_daft_td.recto(w, c), $M_daft_td.alcance(w, c), $M_daft_td.punta(w, c)]);} return $r; })()})));
  }
  if (($.eq($.len(out), 2) && $.b($.eq($.get($.get(out, 0), "is_right"), $.get($.get(out, 1), "is_right"))))) {
    $t309 = $.arr(out, 2); a_ = $t309[0]; b_ = $t309[1];
    der = ($.b($.lt($.get($.get(a_, "joints3d"), $.ix(0, 0)), $.get($.get(b_, "joints3d"), $.ix(0, 0)))) ? a_ : b_);
    for (const $t310 of $.iter(out)) {
      h = $t310;
      $.set_(h, "is_right", (h === der));
    }
  }
  return out;
}, ["texto", "espejada", "etiqueta_al_reves"]);
$M_daft_td.vertices = $.f(function vertices$(manos, centro, escala, F) {
  let V, a, b, c, ci, d, fn, lado, m, n, out, sal, $t312, $t313;
  sal = $.D([]);
  F = $np.asarray(F);
  for (const $t311 of $.iter(manos)) {
    m = $t311;
    $t312 = $.arr([$.get(m, 0), (($.len(m) > 4) ? $.get(m, 4) : null)], 2); lado = $t312[0]; V = $t312[1];
    if (((V == null) || (centro == null))) {
      continue;
    }
    V = $np.asarray(V, $np.float64);
    d = $.sub(V, $np.asarray(centro, $np.float64));
    out = $np.empty([$.len(V), 6], $np.float32);
    $.set_(out, $.ix($.sl(null, null, null), 0), $.div($.mul($.neg($.get(d, $.ix($.sl(null, null, null), 0))), escala), $.div($M_daft_td.W0, 2.0)));
    $.set_(out, $.ix($.sl(null, null, null), 1), $.div($.mul($.neg($.get(d, $.ix($.sl(null, null, null), 1))), escala), $.div($M_daft_td.H0, 2.0)));
    $.set_(out, $.ix($.sl(null, null, null), 2), $np.clip($.mul($.neg($.get(d, $.ix($.sl(null, null, null), 2))), 3.0), (-0.99), 0.99));
    $t313 = $.arr([$.get(V, $.get(F, $.ix($.sl(null, null, null), 0))), $.get(V, $.get(F, $.ix($.sl(null, null, null), 1))), $.get(V, $.get(F, $.ix($.sl(null, null, null), 2)))], 3); a = $t313[0]; b = $t313[1]; c = $t313[2];
    fn = $np.cross($.sub(b, a), $.sub(c, a));
    n = $np.stack((() => { const $r = []; for (const e of $.iter($.range(3))) { $r.push($.sum((function* () { for (const c of $.iter($.range(3))) { yield $np.bincount($.get(F, $.ix($.sl(null, null, null), c)), new $.KW({"weights": $.get(fn, $.ix($.sl(null, null, null), e)), "minlength": $.len(V)}));} })()));} return $r; })(), 1);
    n = $.idiv(n, $np.maximum($np.linalg.norm(n, new $.KW({"axis": 1, "keepdims": true})), 1e-12));
    $.set_(out, $.ix($.sl(null, null, null), $.sl(3, null, null)), ($.b($.eq(lado, "L")) ? $.neg(n) : n));
    ci = ((($.len(m) > 6) && ($.get(m, 6) != null)) ? $.get(m, 6) : $.D([]));
    $.set_(sal, lado, [$.or_(1, ($.b($.get(m, 2)) ? 2 : 0)), (() => { const $r = []; for (const f of $.iter($M_daft_td.FINGERS)) { $r.push($.float(ci.$get(f, 0.0)));} return $r; })(), out]);
  }
  return sal;
}, ["manos", "centro", "escala", "F"]);
$M_daft_td.CUADRO = null;
$M_daft_td.TEXTO = null;
$M_daft_td.AUDIOS = [];
$M_daft_td.MODELO_JUEGO = null;
$M_daft_td.DIAG = $M_daft_td.deque(new $.KW({"maxlen": 400}));
$M_daft_td.ASOMA_DIAG = $M_daft_td.deque(new $.KW({"maxlen": 900}));
$M_daft_td.PULGAR_DIAG = $M_daft_td.deque(new $.KW({"maxlen": 6000}));
$M_daft_td.LIKE_DIAG = $M_daft_td.deque(new $.KW({"maxlen": 4000}));
$M_daft_td.ESCENA_DIAG = $.D([]);
$M_daft_td.LECTURAS = $M_daft_td.deque(new $.KW({"maxlen": 600}));
$M_daft_td.motor = $.f(function* motor$(argv = []) {
  let CAL_MP, CARAS, CHANGUI, ESPERA_LOOP, FOCO_S, FOCO_T, FUNDIDO, INTRO_FIN, J0, J_crudo, Jd, L, LECTOR, LOOP, LUZ_PARED, LUZ_PIEL, LUZ_T, L_, MASC, MODELO, MPC_GRABA, MPC_PREPARA, MUERTE_S, MUES, NEGRA, NOTAS, NUEVAS, OFF, PALABRAS, PLACA, PLACA_K, PLACA_T, RAPIDA, SILENCIOS, TROPIEZO_S, TURNOS, V, _abierta, _cambio, _confusion, _corrida, _dedos, _pose_justa, a, a_espera, a_palma, ab_k, abajo_desde, abierta_, abiertas, abre_nota, abre_sono, aciertos, act, act_t, after_ya, afuera, ahora, anch, anotar, ant, ant_J, antes, antes_, anular_u, arma, arma_otra, arma_va, arma_voz, armado, arr_, arranca, arriba, arriba_, arriba_desde, arriba_prev, asoma_, audio, aviso_reinicio, ba_, baja_, base_, brusco_, buf, bufd, c, c_, cal, calidad, cambio_, cara_de, cara_desde, cara_firme, cara_prev, casi_, cc, centro_vis, cerca_, cf_, cfg, ci_, cierre, ck, clave_, confirmada, contra, corta_, cr, cr_, cr_dibujo, crudo, crudo_, crudo_ahora, crudo_desde, crudos_h, cuadro, cual_armada, cumple, d, datos_en_pantalla, ded, desfases, dibujada, dice, dice_rapida, difs, disparar, dorso, dos_punos, dt_lect, e, e_, eje_m, en_rapida, es2_, estado, eventos, ever_ve, extra_t, f, f_, fallos, falta_, fh, fin_hasta, firme, frase, g, geo, grupos, h, hands, hecha, hechas_, hi_, hist, i, i_, i_ev, i_lectura, ig, indice_dorso, inicio, intro, izq_palma, juzgar, k, k_, karaoke, l_, lado, lado_k, lado_n, largo_m, lec, lee, leer_mano, like, lo_, luces, luego_, m, m_, make_sono, manos, mascara, md_, me_, med_, menu_t, meta, meta_dedo, metas, modo, motivo, mov, mp_arriba, mpc, mpc_umbrales, mudos, muerte_hasta, n_, nd, ne_, nud_, nudge, nuevas, nuevos, objetivo, otra_, our_voz, p2_, p2c, parecen, parecen_, pasa_nudillos, pegada, penalizar, pide, pose_izquierda, pose_n, pose_prev, pose_voz, poses, proy_, pulgar_costado, pulgar_nv, pulgar_o_pegadas, puno, puno_, punos_desde, q2_, que_k, quieta, r, r_, r_ok, rafaga, rapida, rectos, registro, rr_, sale2_, salida, se_ve, sep_, signo, signos_frente, sigue, solo_indice, sono, sost, su_, suave, suave_v, sube_, subio, sueltos, suena, t, t0, t_audio, t_calidad, t_centro, t_cuadro, t_lect, t_n, t_nota, t_work, tarde_, tc, tc_prev, teclas, texto, toca_, tot_mal, tot_ok, tras_our, traza, tt, turno, ud, ult_caras, ult_crudo, ult_dorso, ult_poses, ult_texto, ult_voz, ultima_mano, ultimo_cen, ultimo_fallo, umbral_mp, usa_parts, usados, v, v_, va_, ve_, vecinos, vel, ventana, vidas, vidas_vis, viene_, vio, vistas, visto, voz, voz_cr_firme, voz_cr_prev, voz_cr_veces, work_sono, z_, $t314, $t315, $t316, $t323, $t324, $t326, $t328, $t329, $t330, $t332, $t333, $t334, $t335, $t336, $t337, $t338, $t339, $t347, $t351, $t455, $t456, $t457, $t458, $t460, $t461, $t463, $t464, $t465, $t466, $t467, $t468, $t469, $t470, $t474, $t476, $t478, $t479, $t480, $t481, $t483, $t486, $t487, $t489, $t490, $t491, $t492, $t493, $t494, $t496, $t497, $t498, $t501, $t502, $t503, $t504, $t506, $t507, $t508, $t510, $t511, $t513, $t516;
  a = $web.args();
  $t314 = $.arr([$.D([["periodo_negra", 0.48592], ["offset", 0.0], ["bpm", 123.47]]), []], 2); meta = $t314[0]; eventos = $t314[1];
  cal = $json.load($.open($M_daft_td.CALIB, new $.KW({"encoding": "utf-8"})));
  cfg = $.get(cal, "config");
  signo = (() => { const $r = $.D(); for (const [k, v] of $.iter(cal.$get("signo", $.D([["R", 1.0], ["L", 1.0]])).$items())) { $r.set(k, $.float(v));} return $r; })();
  PALABRAS = ($.b($os.path.exists("palabras.json")) ? $json.load($.open("palabras.json", new $.KW({"encoding": "utf-8"}))) : $.D([]));
  if (!$.b(PALABRAS)) {
    $.print("ojo: no encontre palabras.json, las manos van a salir en blanco");
  }
  frase = $.f(function frase$(e) {
    let pal, ws;
    pal = PALABRAS.$get($.get(e, "cara"), $.D([])).$get($.get(e, "lado"), $.D([]));
    ws = (() => { const $r = []; for (const [f, c] of $.iter($.zip($M_daft_td.FINGERS, $.get(e, "dedos")))) { if (!($.b($.ne(c, ".")) && $.b(pal.$get(f)))) continue; $r.push(pal.$get(f));} return $r; })();
    return ($.b(ws) ? " ".$join(ws).$upper() : $.get(e, "dedos"));
  }, ["e"]);
  usa_parts = $.any((function* () { for (const c of $.iter(cfg.$values())) { yield $.eq($.get(c, "feat"), "vis");} })());
  $t315 = $.arr([$.get(meta, "periodo_negra"), $.get(meta, "offset")], 2); NEGRA = $t315[0]; OFF = $t315[1];
  act_t = (() => { const $r = []; for (const e of $.iter(eventos)) { if (!$.b($.get(e, "activa"))) continue; $r.push($.get(e, "t"));} return $r; })();
  $t316 = $.arr([[], []], 2); grupos = $t316[0]; g = $t316[1];
  for (const $t317 of $.iter(act_t)) {
    t = $t317;
    if (($.b(g) && $.b($.gt($.sub(t, $.get(g, (-1))), 8.0)))) {
      grupos.$append(g);
      g = [];
    }
    g.$append(t);
  }
  if ($.b(g)) {
    grupos.$append(g);
  }
  sueltos = (() => { const $r = $.set(); for (const gr of $.iter(grupos)) { if (!($.len(gr) < 3)) continue; for (const t of $.iter(gr)) { $r.$add(t);}} return $r; })();
  if ($.b(sueltos)) {
    $.print($.mod("descarto %d evento(s) sueltos de la intro: %s", [$.len(sueltos), ", ".$join((function* () { for (const t of $.iter($.sorted(sueltos))) { yield $.mod("%.2f", t);} })())]));
    for (const $t318 of $.iter(eventos)) {
      e = $t318;
      if (($.b($.get(e, "activa")) && $.in_($.get(e, "t"), sueltos))) {
        $.set_(e, "activa", false);
      }
    }
  }
  t_work = $.next((function* () { for (const e of $.iter(eventos)) { if (!($.b($.get(e, "activa")) && $.b($.eq($.get(e, "lado"), "L")) && $.b($.eq($.get(e, "dedos"), ".I...")) && $.b($.eq($.get(e, "cara"), "palma")))) continue; yield $.get(e, "t");} })(), null);
  if ((t_work != null)) {
    antes = (() => { const $r = []; for (const e of $.iter(eventos)) { if (!($.b($.get(e, "activa")) && $.b($.lt($.get(e, "t"), t_work)))) continue; $r.push(e);} return $r; })();
    if ($.b(antes)) {
      $.print($.mod("descarto %d evento(s) antes del primer work: %s", [$.len(antes), ", ".$join((function* () { for (const e of $.iter(antes)) { yield $.mod("%.2f", $.get(e, "t"));} })())]));
    }
    for (const $t319 of $.iter(antes)) {
      e = $t319;
      $.set_(e, "activa", false);
    }
  }
  act = (() => { const $r = []; for (const e of $.iter(eventos)) { if (!$.b($.get(e, "activa"))) continue; $r.push($.get(e, "t"));} return $r; })();
  INTRO_FIN = $.next((function* () { for (const [i, t] of $.iter($.enumerate(act))) { if (!$.b($.ge($.sum((function* () { for (const u of $.iter($.get(act, $.sl(i, null, null)))) { if (!$.b($.lt(u, $.add(t, 10.0)))) continue; yield 1;} })()), 5))) continue; yield t;} })(), ($.b(act) ? $.get(act, 0) : 48.0));
  LOOP = [0.0, INTRO_FIN];
  mascara = $.f(function mascara$(cara, lado) {
    let d;
    d = PALABRAS.$get(cara, $.D([])).$get(lado, $.D([]));
    return $.tuple((function* () { for (const f of $.iter($M_daft_td.FINGERS)) { yield $.bool(d.$get(f));} })());
  }, ["cara", "lado"]);
  MASC = ($.b(a.todos_los_dedos) ? $.D([]) : (() => { const $r = $.D(); for (const c of $.iter(["palma", "dorso"])) { for (const l of $.iter(["R", "L"])) { $r.set([c, l], mascara(c, l));}} return $r; })());
  mudos = 0;
  for (const $t320 of $.iter(eventos)) {
    e = $t320;
    if (!$.b($.get(e, "activa"))) {
      continue;
    }
    m = MASC.$get([$.get(e, "cara"), $.get(e, "lado")]);
    if (($.b(m) && !$.any((function* () { for (const [i, c] of $.iter($.enumerate($.get(e, "dedos")))) { yield $.and($.ne(c, "."), () => $.get(m, i));} })()))) {
      $.set_(e, "activa", false);
      mudos = $.iadd(mudos, 1);
    }
  }
  if ($.b(mudos)) {
    $.print($.mod("descarto %d evento(s) que solo levantan dedos sin palabra", mudos));
  }
  pose_izquierda = $.f(function pose_izquierda$(d) {
    let i_, m_, n_, p_, r_, t_, $t321;
    $t321 = $.arr((function* () { for (const c of $.iter(d)) { yield $.ne(c, ".");} })(), 5); t_ = $t321[0]; i_ = $t321[1]; m_ = $t321[2]; r_ = $t321[3]; p_ = $t321[4];
    if (($.b(m_) && $.b(r_))) {
      n_ = "..MR.";
    } else if ($.b(m_)) {
      n_ = "..M..";
    } else if ($.b(i_)) {
      n_ = ".I...";
    } else if ($.b(p_)) {
      n_ = "....P";
    } else {
      n_ = ".....";
    }
    return $.add(($.b(t_) ? "T" : "."), $.get(n_, $.sl(1, null, null)));
  }, ["d"]);
  _cambio = 0;
  for (const $t322 of $.iter(eventos)) {
    e = $t322;
    if (($.b($.get(e, "activa")) && $.b($.eq($.get(e, "lado"), "L")) && $.b($.eq($.get(e, "cara"), "palma")))) {
      nd = pose_izquierda($.get(e, "dedos"));
      if ($.b($.ne(nd, $.get(e, "dedos")))) {
        $t323 = $.arr([nd, $.add(_cambio, 1)], 2); $.set_(e, "dedos", $t323[0]); _cambio = $t323[1];
      }
    }
  }
  if ($.b(_cambio)) {
    $.print($.mod("izquierda: %d notas llevadas a su pose (indice, medio, medio+anular, menique)", _cambio));
  }
  NOTAS = (() => { const $r = []; for (const e of $.iter(eventos)) { if (!$.b($.get(e, "activa"))) continue; $r.push(e);} return $r; })();
  NUEVAS = $M_daft_td.cargar_poses();
  if ($.b(NUEVAS)) {
    NOTAS = NUEVAS;
    LOOP = [0.0, $.sub($.get($.get(NOTAS, 0), "t"), 0.105)];
  }
  $.print($.mod("partitura: %d notas de %d eventos | %.2f BPM", [$.len(NOTAS), $.len(eventos), $.get(meta, "bpm")]));
  $.print($.mod("modo %s", ($.b(a.pov) ? "POV: pone las manos como en el video, palmas hacia vos" : "directo: palmas hacia la camara")));
  karaoke = true;
  audio = $web.audio();
  if ($.b(false)) {
    $t324 = (() => { const $r = []; for (const e of $.iter(NUEVAS)) { if (!!$.b($.get(e, "va"))) continue; $r.push(e);} return $r; })(); NOTAS = $t324; NUEVAS = $t324;
  }
  abiertas = $.set();
  MUES = $.D([]);
  MUES.$update($web.muestras());
  for (const $t325 of $.iter(NUEVAS)) {
    e = $t325;
    if ($.b($.get(e, "clip"))) {
      $.set_(e, "audio", $web.recorte($.get(e, "clip")));
    }
  }
  $t326 = $.arr([$web.tropiezo(), $web.muerte()], 2); TROPIEZO_S = $t326[0]; MUERTE_S = $t326[1];
  $.print($.mod("audio: %.2f s @ %d Hz", [$.div(audio.n, audio.sr), audio.sr]));
  MODELO = $web.modelo();
  $M_daft_td._DOBLES.$update($web.dobles());
  if ((MODELO == null)) {
    throw $.exc($.SystemExit("falta manos_modelo.npz"));
  }
  CARAS = $np.asarray($.get(MODELO, "caras"));
  $M_daft_td.MODELO_JUEGO = MODELO;
  try {
    z_ = $.entra($np.load("td_ref_poses.npz"));
    for (const $t327 of $.iter("LR")) {
      l_ = $t327;
      $M_rapido.poner(MODELO, l_, $.dict(new $.KW({"thumb": 0.0, "index": 1.0, "middle": 1.0, "ring": 1.0, "pinky": 1.0, "_like": 1.0})), $.get(z_, $.mod("like_%s_J", l_)));
    }
  } catch ($e) {
    if ($.esexc($e, $.Exception)) {
      e_ = $e;
      $.print($.mod("pulgar arriba sin preparar: %s", e_));
    } else throw $e;
  }
  LECTOR = null;
  $M_daft_td.AUDIOS.$append(audio);
  buf = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, (() => { const $r = $.D(); for (const f of $.iter($M_daft_td.FINGERS)) { $r.set(f, $M_daft_td.deque(new $.KW({"maxlen": 5})));} return $r; })());} return $r; })();
  bufd = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, $M_daft_td.deque(new $.KW({"maxlen": 5})));} return $r; })();
  visto = $.D([["R", 0.0], ["L", 0.0]]);
  mov = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, $M_daft_td.deque(new $.KW({"maxlen": 90})));} return $r; })();
  hist = $.D([["R", $M_daft_td.deque(new $.KW({"maxlen": 400}))], ["L", $M_daft_td.deque(new $.KW({"maxlen": 400}))]]);
  estado = "ESPERA";
  $t328 = $.arr([a.vidas, 0, 0], 3); vidas = $t328[0]; aciertos = $t328[1]; fallos = $t328[2];
  $t329 = $.arr([0, null, $.or(a.offset, () => $M_daft_td.RETARDO)], 3); i_ev = $t329[0]; punos_desde = $t329[1]; nudge = $t329[2];
  if ((!$.b(a.offset) && $.b($os.path.exists($M_daft_td.TIEMPO)))) {
    try {
      nudge = $.min(0.2, $.max(0.05, $.float($.get($json.load($.open($M_daft_td.TIEMPO)), "retardo"))));
    } catch ($e) {
      if ($.esexc($e, $.Exception)) {

      } else throw $e;
    }
  }
  modo = "WORK";
  registro = $.f(function registro$(linea) {
    let f_;
    if ($.b(a.espiar)) {
      anotar(linea);
    }
    try {
      f_ = $.entra($.open($M_daft_td.PARTIDAS, "a", new $.KW({"encoding": "utf-8"})));
      f_.write($.mod("%s %-6s %s\n", [$time.strftime("%H:%M:%S"), modo, linea]));
    } catch ($e) {
      if ($.esexc($e, $.OSError)) {

      } else throw $e;
    }
  }, ["linea"]);
  lec = $.D([]);
  geo = $.D([]);
  vio = $M_daft_td.deque(new $.KW({"maxlen": 240}));
  subio = $.D([["R", $.D([])], ["L", $.D([])]]);
  pegada = [(-9.0), null];
  pulgar_nv = [(-9.0), (-9.0)];
  ever_ve = [(-9.0), (-9.0)];
  tras_our = [false, (-9.0)];
  firme = $.D([]);
  arma = (() => { const $r = $.D(); for (const n_ of $.iter($M_daft_td.ARMADAS)) { $r.set(n_, 0.0);} return $r; })();
  arma_va = [null, (-9.0)];
  arma_otra = [null, (-9.0), (-9.0)];
  arma_voz = (() => { const $r = $.D(); for (const g_ of $.iter(["never", "over", "ever", "after", "hour", "work is", "more than"])) { $r.set(g_, $.dict(new $.KW({"d": (-9.0), "u": (-9.0), "n": 0, "s": false, "tiro": null, "clave": null, "arr": null})));} return $r; })();
  $t330 = $.arr([[(-9.0)], $.dict(new $.KW({"tiro": null, "t": (-9.0)}))], 2); izq_palma = $t330[0]; work_sono = $t330[1];
  our_voz = $.dict(new $.KW({"arriba": false, "d": (-9.0), "u": (-9.0), "b": (-9.0), "n": 0, "tiro": null, "clave": ["R", "dorso", $.frozenset(["index"]), "baja"]}));
  for (const $t331 of $.iter($.or(NUEVAS, () => []))) {
    e_ = $t331;
    if ($.in_($.get(e_, "gesto"), arma_voz)) {
      $.get(arma_voz, $.get(e_, "gesto")).$update(new $.KW({"clave": $.or($.get(e_, "voz"), () => ["clip", $.get(e_, "gesto")]), "arr": (($.get(e_, "voz") == null) ? e_.$get("audio") : MUES.$get($.get(e_, "voz")))}));
    }
  }
  vidas_vis = [0.0, (-1.0)];
  sigue = $.D([]);
  hecha = $.D([]);
  ult_voz = $.D([]);
  difs = $M_daft_td.deque(new $.KW({"maxlen": 12}));
  indice_dorso = [(-9.0)];
  pose_prev = $.D([["R", "....."], ["L", "....."]]);
  extra_t = [(-9.0)];
  $t332 = $.arr([(-9.0), false], 2); ultimo_fallo = $t332[0]; crudo = $t332[1];
  $t333 = $.arr([0.0, 0.0], 2); muerte_hasta = $t333[0]; fin_hasta = $t333[1];
  $t334 = 0.0; tc = $t334; tc_prev = $t334;
  motivo = "";
  usados = $.set();
  confirmada = $.D([["R", ""], ["L", ""]]);
  sost = $.D([["R", null], ["L", null]]);
  ult_crudo = $.D([["R", ""], ["L", ""]]);
  crudo_desde = $.D([["R", 0.0], ["L", 0.0]]);
  crudos_h = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, $M_daft_td.deque(new $.KW({"maxlen": 24})));} return $r; })();
  crudo_ahora = $.D([["R", "....."], ["L", "....."]]);
  armado = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, $.set($M_daft_td.FINGERS));} return $r; })();
  rafaga = $.D([["R", null], ["L", null]]);
  arriba_prev = $.D([["R", "....."], ["L", "....."]]);
  abajo_desde = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, (() => { const $r = $.D(); for (const f of $.iter($M_daft_td.FINGERS)) { $r.set(f, 0.0);} return $r; })());} return $r; })();
  arriba_desde = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, (() => { const $r = $.D(); for (const f of $.iter($M_daft_td.FINGERS)) { $r.set(f, 0.0);} return $r; })());} return $r; })();
  sono = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, (() => { const $r = $.D(); for (const f of $.iter($M_daft_td.FINGERS)) { $r.set(f, (-9.0));} return $r; })());} return $r; })();
  cara_desde = $.D([["R", 0.0], ["L", 0.0]]);
  cara_prev = $.D([["R", null], ["L", null]]);
  suave = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, $M_daft_td.Euro());} return $r; })();
  suave_v = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, $M_daft_td.Euro());} return $r; })();
  cierre = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, (() => { const $r = $.D(); for (const f of $.iter($M_daft_td.FINGERS)) { $r.set(f, 1.0);} return $r; })());} return $r; })();
  meta_dedo = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, (() => { const $r = $.D(); for (const f of $.iter($M_daft_td.FINGERS)) { $r.set(f, 1.0);} return $r; })());} return $r; })();
  contra = (() => { const $r = $.D(); for (const L of $.iter(["R", "L"])) { $r.set(L, (() => { const $r = $.D(); for (const f of $.iter($M_daft_td.FINGERS)) { $r.set(f, 0);} return $r; })());} return $r; })();
  ant_J = $.D([["R", null], ["L", null]]);
  ultimo_cen = $.D([["R", null], ["L", null]]);
  ultima_mano = $.D([["R", null], ["L", null]]);
  centro_vis = null;
  t_centro = null;
  $t335 = $.arr([null, $.div(1.0, 15.0)], 2); t_lect = $t335[0]; dt_lect = $t335[1];
  objetivo = $.D([]);
  dibujada = $.D([]);
  t_cuadro = null;
  desfases = [];
  $t336 = 0; tot_ok = $t336; tot_mal = $t336;
  traza = ($.b(a.espiar) ? $.open("traza.txt", "w", new $.KW({"encoding": "utf-8"})) : null);
  anotar = $.f(function anotar$(linea) {
    $.print(linea);
    if ($.b(traza)) {
      traza.write($.add(linea, "\n"));
      traza.flush();
    }
  }, ["linea"]);
  t0 = $time.perf_counter();
  $t337 = $.arr([5.0, 1.6], 2); CHANGUI = $t337[0]; FUNDIDO = $t337[1];
  PLACA = $web.placa();
  intro = $.dict(new $.KW({"va": $.and((PLACA != null), () => $.eq(PLACA.shape, [$M_daft_td.ALTO_HUD, $M_daft_td.ANCHO_HUD])), "u": 0.0}));
  PLACA_T = [0.04, 1.11, 2.87, 2.94, 3.0, 3.07, 3.14, 3.2, 3.27, 3.34, 3.4, 3.47, 3.54, 3.6, 3.67, 3.74, 3.8, 3.87, 3.94, 4.0];
  PLACA_K = [0.0, 1.0, 1.0, 0.98, 0.94, 0.895, 0.845, 0.8, 0.745, 0.69, 0.63, 0.57, 0.493, 0.427, 0.36, 0.295, 0.224, 0.153, 0.08, 0.0];
  LUZ_T = [4.14, 4.27, 4.47, 4.6, 4.8, 5.0, 5.27, 5.54, 5.81, 6.07, 6.34, 6.61];
  LUZ_PARED = [0.93, 0.98, 1.0, 0.88, 0.7, 0.55, 0.36, 0.22, 0.16, 0.1, 0.04, 0.0];
  LUZ_PIEL = [0.61, 0.82, 1.0, 1.0, 1.0, 0.95, 0.72, 0.37, 0.29, 0.08, 0.02, 0.0];
  FOCO_T = [4.0, 4.14, 4.27, 4.47, 4.6, 4.8, 5.0, 5.27, 5.54, 6.07, 6.61, 7.6, 7.74, 7.87, 8.01, 8.14, 8.27, 8.4];
  FOCO_S = [17.0, 17.0, 21.0, 24.0, 26.0, 27.0, 28.0, 25.0, 24.0, 23.5, 22.5, 22.0, 21.0, 19.5, 16.5, 10.5, 4.5, 0.0];
  menu_t = [null];
  $t338 = $.arr([$.D([]), $.D([]), $.D([])], 3); voz_cr_prev = $t338[0]; voz_cr_firme = $t338[1]; voz_cr_veces = $t338[2];
  a_palma = [(-9.0)];
  after_ya = $.dict(new $.KW({"va": false, "n": 0, "sale": 0.0, "casi": 0}));
  anular_u = $.D([["R", (-9.0)], ["L", (-9.0)]]);
  cara_firme = (() => { const $r = $.D(); for (const L_ of $.iter(["R", "L"])) { $r.set(L_, $.dict(new $.KW({"ve": null, "t": (-9.0), "sep": 0.0, "salto": null})));} return $r; })();
  mp_arriba = $.D([]);
  CAL_MP = $.and(a.calibrar, () => (LECTOR != null));
  umbral_mp = $.D([]);
  if ($.b($os.path.exists($M_daft_td.UMBRALES_MP))) {
    try {
      umbral_mp = (() => { const $r = $.D(); for (const [k, v] of $.iter($json.load($.open($M_daft_td.UMBRALES_MP)).$items())) { $r.set(k, ($.eq($.len(v), 3) ? $.tuple(v) : [$.get(v, 0), $.get(v, 1), "recto"]));} return $r; })();
      $.print($.mod("dedos: umbrales calibrados de %s", $M_daft_td.UMBRALES_MP));
    } catch ($e) {
      if ($.esexc($e, $.Exception)) {
        e = $e;
        $.print($.mod("no pude leer %s: %s", [$M_daft_td.UMBRALES_MP, e]));
      } else throw $e;
    }
  }
  mpc = $.dict(new $.KW({"pasos": [["L", "abierta"], ["L", "puno"], ["R", "abierta"], ["R", "puno"]], "i": 0, "fase": "prepara", "t": $time.perf_counter(), "X": [], "datos": $.D([]), "ult": $.D([]), "msj": ""}));
  $t339 = $.arr([3.0, 3.0], 2); MPC_PREPARA = $t339[0]; MPC_GRABA = $t339[1];
  mpc_umbrales = $.f(function mpc_umbrales$() {
    let ab, c_, ce, dis, f, hi, k_, lado_, lo, mejor, nom, nuevos, o_, sep, $t343, $t344, $t345, $t346;
    nuevos = $.D([]);
    for (const $t340 of $.iter(["L", "R"])) {
      lado_ = $t340;
      ab = $.get(mpc, "datos").$get([lado_, "abierta"], []);
      ce = $.get(mpc, "datos").$get([lado_, "puno"], []);
      if ((($.len(ab) < 10) || ($.len(ce) < 10))) {
        continue;
      }
      for (const $t341 of $.iter($.get($M_daft_td.FINGERS, $.sl(1, null, null)))) {
        f = $t341;
        mejor = null;
        for (const $t342 of $.iter($M_daft_td.MEDIDAS_MP.$items())) {
          $t343 = $.arr($t342, 2); nom = $t343[0]; k_ = $t343[1];
          o_ = $np.array((() => { const $r = []; for (const r of $.iter(ab)) { $r.push($.get($.get(r, f), k_));} return $r; })());
          c_ = $np.array((() => { const $r = []; for (const r of $.iter(ce)) { $r.push($.get($.get(r, f), k_));} return $r; })());
          dis = $.add($.div($.add($np.subtract(...$.it($np.percentile(o_, [75, 25]))), $np.subtract(...$.it($np.percentile(c_, [75, 25])))), 2.0), 1e-06);
          sep = $.div($.sub($np.median(o_), $np.median(c_)), dis);
          if (((mejor == null) || $.b($.gt(sep, $.get(mejor, 0))))) {
            mejor = [sep, nom, o_, c_];
          }
        }
        $t344 = $.arr(mejor, 4); sep = $t344[0]; nom = $t344[1]; o_ = $t344[2]; c_ = $t344[3];
        if ($.b($.le(sep, 0))) {
          continue;
        }
        $t345 = $.arr([$.float($np.percentile(c_, 90)), $.float($np.percentile(o_, 10))], 2); lo = $t345[0]; hi = $t345[1];
        if ($.b($.lt($.sub(hi, lo), $.mul(0.05, $.sub($.get($.get($M_daft_td.RANGO_MP, nom), 1), $.get($.get($M_daft_td.RANGO_MP, nom), 0)))))) {
          $t346 = $.arr([$.float($np.median(c_)), $.float($np.median(o_))], 2); lo = $t346[0]; hi = $t346[1];
        }
        $.set_(nuevos, $.mod("%s|%s", [lado_, f]), [$.add(lo, $.mul(0.6, $.sub(hi, lo))), $.add(lo, $.mul(0.3, $.sub(hi, lo))), nom]);
      }
    }
    return nuevos;
  }, []);
  $t347 = $.arr([$.D([]), $.D([]), $.D([])], 3); signos_frente = $t347[0]; J_crudo = $t347[1]; ult_dorso = $t347[2];
  ESPERA_LOOP = LOOP;
  audio.loop = [$.int($.mul($.get(ESPERA_LOOP, 0), audio.sr)), $.int($.mul($.get(ESPERA_LOOP, 1), audio.sr))];
  audio.ir_a($.get(ESPERA_LOOP, 0));
  audio.start();
  _corrida = $.f(function _corrida$(s_, paso = 1) {
    let b, n;
    b = (() => { const $r = []; for (const c of $.iter(s_)) { $r.push($.ne(c, "."));} return $r; })();
    if ($.b($.gt(paso, 0))) {
      if ($.b($.get(b, 4))) {
        return null;
      }
      n = [$.get(b, 0), false, $.get(b, 1), $.get(b, 2), $.get(b, 3)];
    } else {
      if ($.b($.get(b, 1))) {
        return null;
      }
      n = [$.get(b, 0), $.get(b, 2), $.get(b, 3), $.get(b, 4), false];
    }
    return "".$join((function* () { for (const [i, f] of $.iter($.enumerate($M_daft_td.FINGERS))) { yield ($.b($.get(n, i)) ? $.get($M_daft_td.INICIAL, f) : ".");} })());
  }, ["s_", "paso"]);
  _dedos = $.f(function _dedos$(s_) {
    return $.frozenset((function* () { for (const [i, f] of $.iter($.enumerate($M_daft_td.FINGERS))) { if (!($.b($.gt(i, 0)) && $.b($.ne($.get(s_, i), ".")))) continue; yield f;} })());
  }, ["s_"]);
  _confusion = $.f(function _confusion$(s_, pide) {
    let c_, extra, lee, paso;
    lee = _dedos(s_);
    if ((!$.b(pide) || $.b($.eq(lee, pide)))) {
      return false;
    }
    for (const $t348 of $.iter([1, (-1)])) {
      paso = $t348;
      c_ = _corrida(s_, paso);
      if (((c_ != null) && $.b($.eq(_dedos(c_), pide)))) {
        return true;
      }
    }
    extra = $.sub(lee, pide);
    if (($.b($.le(pide, lee)) && $.eq($.len(extra), 1))) {
      return true;
    }
    return false;
  }, ["s_", "pide"]);
  _pose_justa = $.f(function _pose_justa$(lee, pide, lado) {
    let extra;
    if ($.b($.eq(lee, pide))) {
      return true;
    }
    extra = $.sub(lee, pide);
    return $.and($.eq(lado, "L"), () => $.and($.lt(pide, lee), () => $.and($.eq($.len(extra), 1), () => $.or($.eq(extra, $.set(["ring"])), () => $.and($.eq(extra, $.set(["pinky"])), () => $.in_("ring", pide))))));
  }, ["lee", "pide", "lado"]);
  leer_mano = $.f(function leer_mano$(lado, s_, dorso_) {
    let cara_, cerca, e, lee;
    lee = _dedos(s_);
    if (($.b($.eq(estado, "TOCANDO")) && $.b(lee))) {
      cara_ = ($.b(dorso_) ? "palma" : "dorso");
      cerca = (() => { const $r = []; for (const e of $.iter($.get(NOTAS, $.sl($.max(0, $.sub(i_ev, 3)), $.add(i_ev, 4), null)))) { if (!($.b($.eq($.get(e, "lado"), lado)) && $.b($.eq($.get(e, "cara"), cara_)) && $.b($.lt($.abs($.sub($.get(e, "t"), tc)), 0.6)))) continue; $r.push(e);} return $r; })();
      for (const $t349 of $.iter($.sorted(cerca, new $.KW({"key": ((e) => ($.abs($.sub($.get(e, "t"), tc))))})))) {
        e = $t349;
        if ($.b($.eq(_dedos($.get(e, "dedos")), lee))) {
          return s_;
        }
        if ($.b(($.b(NUEVAS) ? _pose_justa(lee, _dedos($.get(e, "dedos")), lado) : _confusion(s_, _dedos($.get(e, "dedos")))))) {
          return $.add($.get(s_, 0), $.get($.get(e, "dedos"), $.sl(1, null, null)));
        }
      }
    }
    return s_;
  }, ["lado", "s_", "dorso_"]);
  make_sono = $.D([["shot", null], ["t", (-9.0)]]);
  abre_sono = $.D([["tiros", []], ["t", (-9.0)]]);
  suena = $.f(function suena$(k) {
    let cerca;
    if (($.b($.ne(estado, "TOCANDO")) || !$.b(NUEVAS))) {
      return true;
    }
    cerca = (() => { const $r = []; for (const e of $.iter(NOTAS)) { if (!$.b($.lt($.abs($.sub($.get(e, "t"), tc)), 0.6))) continue; $r.push(e);} return $r; })();
    if ($.any((function* () { for (const e of $.iter(cerca)) { yield $.eq($.get(e, "voz"), k);} })())) {
      return true;
    }
    if ($.any((function* () { for (const e of $.iter(cerca)) { yield $.or($.in_($.get(e, "tipo"), ["abre", "pulgar", "giro"]), () => ($.get(e, "voz") == null));} })())) {
      return false;
    }
    return $.and($.eq($.get(k, 1), "palma"), () => $.eq($.get(k, 3), "sube"));
  }, ["k"]);
  RAPIDA = $.sub($.next((function* () { for (const e of $.iter($.or(NUEVAS, () => []))) { if (!$.b($.get(e, "va"))) continue; yield $.get(e, "t");} })(), 1000000000.0), 0.6);
  TURNOS = [];
  for (const $t350 of $.iter($.enumerate(NOTAS))) {
    $t351 = $.arr($t350, 2); k_ = $t351[0]; e_ = $t351[1];
    antes_ = ($.b(k_) ? $.sub($.get(e_, "t"), $.get($.get(NOTAS, $.sub(k_, 1)), "t")) : 9.0);
    luego_ = ($.b($.lt($.add(k_, 1), $.len(NOTAS))) ? $.sub($.get($.get(NOTAS, $.add(k_, 1)), "t"), $.get(e_, "t")) : 9.0);
    TURNOS.$append([$.sub($.get(e_, "t"), $.min(0.6, $.mul(0.5, antes_))), $.add($.get(e_, "t"), $.min(0.6, $.add($.mul(0.5, luego_), 0.12))), $.get(e_, "gesto")]);
  }
  turno = $.f(function turno$() {
    return (($.b($.eq(estado, "TOCANDO")) && $.b(NUEVAS)) ? (() => { let $t352; const $r = []; for (const [a_, b_, g_] of $.iter(TURNOS)) { if (!$.b(($.b($.lt(a_, ($t352 = tc))) && $.b($.lt($t352, b_))))) continue; $r.push(g_);} return $r; })() : []);
  }, []);
  abre_nota = $.f(function abre_nota$(k) {
    if ($.in_(k, abiertas)) {
      return false;
    }
    abiertas.$add(k);
    return audio.abrir(...$.it($.get($.get(NOTAS, k), "va")));
  }, ["k"]);
  en_rapida = $.f(function en_rapida$() {
    return $.and($.eq(estado, "TOCANDO"), () => $.gt(tc, RAPIDA));
  }, []);
  dice_rapida = $.f(function dice_rapida$(cual) {
    let c_;
    c_ = (() => { const $r = []; for (const [k, e] of $.iter($.enumerate(NOTAS))) { if (!($.b($.get(e, "va")) && $.b($.lt($.abs($.sub($.get(e, "t"), tc)), 0.45)) && $.b(cual(e)))) continue; $r.push([$.abs($.sub($.get(e, "t"), tc)), k]);} return $r; })();
    if ($.b(c_)) {
      abre_nota($.get($.min(c_), 1));
    }
  }, ["cual"]);
  disparar = $.f(function disparar$(k, arr) {
    if ($.b(en_rapida())) {
      dice_rapida(((e) => ($.eq($.get(e, "voz"), k))));
      return null;
    }
    if (($.b($.lt($.sub(ahora, ult_voz.$get(k, (-9.0))), 0.35)) || !$.b(suena(k)))) {
      return null;
    }
    $.set_(ult_voz, k, ahora);
    return audio.disparar(arr);
  }, ["k", "arr"]);
  voz = $.f(function voz$(lado, ded, cara, quieta = true) {
    let abiertos, anular_arriba, cara_vieja, corta_make, f, firme, g, i, junta, mu, otro, previo, q_, sola, suben, sue, tiro, tiros_, $t353, $t354, $t356, $t359, $t362;
    $t353 = $.arr([$.get(arriba_prev, lado), $.get(cara_prev, lado)], 2); previo = $t353[0]; cara_vieja = $t353[1];
    $t354 = $.arr([ded, cara], 2); $.set_(arriba_prev, lado, $t354[0]); $.set_(cara_prev, lado, $t354[1]);
    for (const $t355 of $.iter($.enumerate($M_daft_td.FINGERS))) {
      $t356 = $.arr($t355, 2); i = $t356[0]; f = $t356[1];
      if (($.b($.eq($.get(ded, i), ".")) && $.b($.ne($.get(previo, i), ".")))) {
        $.set_($.get(abajo_desde, lado), f, ahora);
      } else if (($.b($.ne($.get(ded, i), ".")) && $.b($.eq($.get(previo, i), ".")))) {
        $.set_($.get(arriba_desde, lado), f, ahora);
      }
    }
    if (($.b($.eq(previo, ded)) && $.b($.eq(cara_vieja, cara)))) {
      return null;
    }
    otro = ($.b($.eq(lado, "R")) ? "L" : "R");
    if (((cara_vieja != null) && $.b($.ne(cara, cara_vieja)))) {
      firme = $.ge($.sub(ahora, $.get(cara_desde, lado)), $M_daft_td.GIRO_FIRME);
      $.set_(cara_desde, lado, ahora);
      sola = $.in_(cara_prev.$get(otro), [null, cara_vieja]);
      mu = MUES.$get([lado, cara, $.frozenset(), "giro"]);
      if (((mu != null) && $.b(firme) && $.b(sola) && !$.b(NUEVAS))) {
        disparar([lado, cara, $.frozenset(), "giro"], mu);
      }
      return null;
    }
    if ($.b($.lt($.sub(ahora, $.get(cara_desde, lado)), $M_daft_td.GIRO_CALMA))) {
      return null;
    }
    if (($.b($.eq(cara, "dorso")) && $.b($.eq(cara_prev.$get(otro), "dorso")))) {
      return null;
    }
    suben = $.frozenset((function* () { for (const [i, f] of $.iter($.enumerate($M_daft_td.FINGERS))) { if (!($.b($.ne($.get(ded, i), ".")) && $.b($.eq($.get(previo, i), ".")) && $.b($.ge($.sub(ahora, $.get($.get(abajo_desde, lado), f)), $.get($M_daft_td.REARME, lado))) && $.b($.ge($.sub(ahora, $.get($.get(sono, lado), f)), $.get($M_daft_td.REFRACTARIO, lado))))) continue; yield f;} })());
    if (($.b($.eq(lado, "R")) && $.b($.eq(cara, "palma")))) {
      suben = $.sub(suben, $.set(["thumb"]));
      if ($.any((function* () { for (const v_ of $.iter([$.get(arma_voz, "never"), $.get(arma_voz, "over")])) { yield $.and($.get(v_, "s"), () => $.lt($.sub(ahora, $.get(v_, "u")), 0.35));} })())) {
        suben = $.frozenset();
      }
    }
    if (($.b($.eq(cara, "dorso")) && $.b(NUEVAS))) {
      suben = $.sub(suben, $.set(["thumb", "index"]));
    }
    corta_make = false;
    if (($.b($.eq(lado, "L")) && $.b($.eq(cara, "palma")))) {
      anular_arriba = $.ne($.get(ded, $M_daft_td.FINGERS.$index("ring")), ".");
      if ($.in_("ring", suben)) {
        suben = $.or_(suben, $.set(["middle"]));
        corta_make = $.lt($.sub(ahora, $.get(make_sono, "t")), $M_daft_td.JUNTOS);
      } else if (($.in_("middle", suben) && $.b(anular_arriba))) {
        if ($.b($.lt($.sub(ahora, $.get($.get(sono, lado), "ring")), $M_daft_td.JUNTOS))) {
          suben = $.sub(suben, $.set(["middle"]));
        } else {
          suben = $.or_(suben, $.set(["ring"]));
        }
      }
    }
    for (const $t357 of $.iter(suben)) {
      f = $t357;
      $.set_($.get(sono, lado), f, ahora);
    }
    if (($.b($.eq(lado, "L")) && $.b($.eq(cara, "dorso")) && $.in_("thumb", suben))) {
      abiertos = $.sum((function* () { for (const c of $.iter($.or(arriba_prev.$get("R"), () => "....."))) { if (!$.b($.ne(c, "."))) continue; yield 1;} })());
      if (($.b($.ne(cara_prev.$get("R"), "palma")) || $.b($.lt(abiertos, 3)))) {
        suben = $.sub(suben, $.set(["thumb"]));
      }
    }
    if (($.b(suben) && $.b(en_rapida()))) {
      for (const $t358 of $.iter($.add([suben], (() => { const $r = []; for (const f of $.iter(suben)) { $r.push($.frozenset([f]));} return $r; })()))) {
        q_ = $t358;
        dice_rapida(((e) => ($.eq($.get(e, "voz"), [lado, cara, q_, "sube"]))));
      }
      suben = $.frozenset();
    }
    if ($.b(suben)) {
      junta = MUES.$get([lado, cara, suben, "sube"]);
      if ($.b(corta_make)) {
        audio.callar($.get(make_sono, "shot"));
        $.set_(make_sono, "shot", null);
      }
      if ((junta != null)) {
        tiro = disparar([lado, cara, suben, "sube"], junta);
        if (($.b($.eq(lado, "L")) && $.b($.eq(suben, $.frozenset(["index"]))))) {
          work_sono.$update(new $.KW({"tiro": tiro, "t": ahora}));
        }
        if (($.b($.eq(lado, "R")) && ($.len(suben) > 1))) {
          abre_sono.$update(new $.KW({"t": ahora, "tiros": [tiro]}));
        }
        if (($.b($.eq(lado, "L")) && $.b($.eq(cara, "palma")) && $.b($.eq(suben, $.frozenset(["middle"]))))) {
          $t359 = $.arr([tiro, ahora], 2); $.set_(make_sono, "shot", $t359[0]); $.set_(make_sono, "t", $t359[1]);
        }
      } else {
        sue = (() => { const $r = []; for (const f of $.iter(suben)) { if (!($.in_([lado, cara, $.frozenset([f]), "sube"], MUES) && $.b(suena([lado, cara, $.frozenset([f]), "sube"])))) continue; $r.push($.get(MUES, $.ix(lado, cara, $.frozenset([f]), "sube")));} return $r; })();
        for (const $t360 of $.iter(suben)) {
          f = $t360;
          $.set_(ult_voz, $.ix(lado, cara, $.frozenset([f]), "sube"), ahora);
        }
        g = $.div(1.0, $np.sqrt($.max(1, $.len(sue))));
        tiros_ = (() => { const $r = []; for (const seg of $.iter(sue)) { $r.push(audio.disparar((($.len(sue) > 1) ? $.mul(seg, g) : seg)));} return $r; })();
        if (($.b($.eq(lado, "R")) && ($.len(suben) > 1))) {
          abre_sono.$update(new $.KW({"t": ahora, "tiros": tiros_}));
        }
      }
    }
    for (const $t361 of $.iter($.enumerate($M_daft_td.FINGERS))) {
      $t362 = $.arr($t361, 2); i = $t362[0]; f = $t362[1];
      if (($.b($.eq($.get(ded, i), ".")) && $.b($.ne($.get(previo, i), ".")))) {
        mu = MUES.$get([lado, cara, $.frozenset([f]), "baja"]);
        if (($.b($.eq(f, "index")) && $.b($.ne($.get(ded, 0), ".")))) {
          continue;
        }
        if (($.in_(f, ["thumb", "index"]) && $.b($.eq(cara, "dorso")) && $.b(NUEVAS))) {
          continue;
        }
        if (((mu != null) && $.b(quieta) && $.b($.ge($.sub($.get($.get(abajo_desde, lado), f), $.get($.get(arriba_desde, lado), f)), $M_daft_td.BAJA_FIRME)) && $.b($.ge($.sub(ahora, $.get($.get(sono, lado), f)), $.get($M_daft_td.REFRACTARIO, lado))))) {
          $.set_($.get(sono, lado), f, ahora);
          disparar([lado, cara, $.frozenset([f]), "baja"], mu);
        }
      }
    }
  }, ["lado", "ded", "cara", "quieta"]);
  se_ve = $.f(function se_ve$(g_) {
    let v_, $t363;
    v_ = $.get(arma_voz, g_);
    if ($.b($.gt($.sub(ahora, $.get(v_, "u")), 0.3))) {
      v_.$update(new $.KW({"d": ahora, "n": 0, "s": false}));
    }
    $t363 = $.arr([ahora, $.add($.get(v_, "n"), 1)], 2); $.set_(v_, "u", $t363[0]); $.set_(v_, "n", $t363[1]);
    return v_;
  }, ["g_"]);
  dice = $.f(function dice$(g_, lecturas_, falta_, corta = []) {
    let v_, x_;
    v_ = $.get(arma_voz, g_);
    if (($.b($.get(v_, "s")) || $.b($.lt($.get(v_, "n"), lecturas_)) || $.b($.lt($.sub(ahora, $.get(v_, "d")), falta_)))) {
      return null;
    }
    $.set_(v_, "s", true);
    if ($.b(en_rapida())) {
      dice_rapida(((e) => ($.eq($.get(e, "gesto"), g_))));
      return null;
    }
    if ((($.get(v_, "arr") != null) && $.b($.lt(ult_voz.$get($.get(v_, "clave"), (-9.0)), $.sub($.get(v_, "d"), 0.35))))) {
      for (const $t364 of $.iter(corta)) {
        x_ = $t364;
        audio.callar(x_);
      }
      $.set_(ult_voz, $.get(v_, "clave"), ahora);
      $.set_(v_, "tiro", audio.disparar($.get(v_, "arr")));
      registro($.mod("VOZ     %-9s %7.3f", [g_, tc]));
    }
  }, ["g_", "lecturas_", "falta_", "corta"]);
  a_espera = $.f(function a_espera$() {
    let L, $t365, $t367, $t368;
    $t365 = $.arr(["ESPERA", a.vidas, 0, 0, 0, null], 6); estado = $t365[0]; vidas = $t365[1]; aciertos = $t365[2]; fallos = $t365[3]; i_ev = $t365[4]; punos_desde = $t365[5];
    motivo = "";
    usados.$clear();
    sigue.$clear();
    hecha.$clear();
    for (const $t366 of $.iter(["R", "L"])) {
      L = $t366;
      $t367 = $.arr(["", null], 2); $.set_(confirmada, L, $t367[0]); $.set_(sost, L, $t367[1]);
      $t368 = $.arr([".....", null], 2); $.set_(arriba_prev, L, $t368[0]); $.set_(cara_prev, L, $t368[1]);
      $.set_(armado, L, $.set($M_daft_td.FINGERS));
    }
    audio.gain = 1.0;
    audio.tramos = [];
    abiertas.$clear();
    audio.loop = [$.int($.mul($.get(ESPERA_LOOP, 0), audio.sr)), $.int($.mul($.get(ESPERA_LOOP, 1), audio.sr))];
    audio.ir_a($.get(ESPERA_LOOP, 0));
    $.set_(menu_t, 0, $.add(ahora, CHANGUI));
    $.set_(intro, "va", false);
  }, []);
  cara_de = $.f(function cara_de$(lado) {
    let J, ln, n_;
    J = $.get($.get(geo, lado), 1);
    n_ = $M_daft_td.cruz($.sub($.get(J, 5), $.get(J, 0)), $.sub($.get(J, 17), $.get(J, 0)));
    ln = $M_daft_td.largo_(n_);
    return ($.b($.gt(ln, 1e-09)) ? $.mul($.mul($.div($.float($.get(n_, 2)), ln), ($.b($.eq(lado, "R")) ? 1.0 : (-1.0))), signo.$get(lado, 1.0)) : 0.0);
  }, ["lado"]);
  pulgar_o_pegadas = $.f(function pulgar_o_pegadas$() {
    let JL_, asoma_, aun_mas, borde, borde3_, cL_, d_, derecha_, doblado_, dos_, echada, fij_, g_, hueco, ind3_, l_, lejos_, nud_, pal_, palma, pide_, pu_, pul3_, puno3_, puno_, que, r_, sale, sigue_, t_, toca_, u_, v_, va_never, vi_, vp_, x_, $t369, $t370, $t371, $t372, $t373, $t374, $t375, $t376, $t377, $t378;
    if ((($.len(geo) < 2) || $.b($.gt($.sub(ahora, $.get($.get(geo, "R"), 0)), 0.25)))) {
      return null;
    }
    $t369 = $.arr([$.get($.get(geo, "L"), 2), $.get($.get(geo, "R"), 2)], 2); l_ = $t369[0]; r_ = $t369[1];
    derecha_ = $.or($.gt(cara_de("R"), 0.45), () => _abierta(r_));
    if ($.b($.gt($.sub(ahora, $.get($.get(geo, "L"), 0)), 0.12))) {
      return (($.b($.lt($.sub($.get($.get(geo, "L"), 0), $.get(pegada, 0)), 0.1)) && $.b($.lt($.sub(ahora, $.get($.get(geo, "L"), 0)), 0.9)) && $.b(derecha_)) ? $.get(pegada, 1) : null);
    }
    if (((l_ == null) || (r_ == null) || !$.b(derecha_))) {
      return null;
    }
    $t370 = $.arr([$np.asarray(l_, $np.float64), $np.asarray(r_, $np.float64)], 2); l_ = $t370[0]; r_ = $t370[1];
    u_ = $.max($M_daft_td.largo_($.sub($.get(r_, 9), $.get(r_, 0))), 1e-06);
    pal_ = $.get(r_, [0, 5, 9, 13, 17]).$mean(0);
    nud_ = $.get(l_, [5, 9, 13, 17]).$mean(0);
    d_ = ($.b($.gt($.get(pal_, 0), $.get(nud_, 0))) ? 1.0 : (-1.0));
    x_ = $.mul($.get(l_, $.ix($.sl(null, null, null), 0)), d_);
    palma = $.float($.mul($.get(r_, $.ix([0, 1, 5, 9, 13, 17, 18], 0)), d_).$min());
    fij_ = $.and($.in_($.get(pegada, 1), ["over", "indice"]), () => $.lt($.sub(ahora, $.get(pegada, 0)), 0.25));
    puno3_ = $.get(l_, $.sl(9, 21, null));
    borde3_ = $.float($.mul($.get(puno3_, $.ix($.sl(null, null, null), 0)), d_).$max());
    $t371 = $.arr([$.sub($.get(l_, 8), $.get(l_, 5)), $.sub($.get(l_, 4), $.get(l_, 2))], 2); vi_ = $t371[0]; vp_ = $t371[1];
    ind3_ = $.div($.sub($.float($.get(x_, $.sl(6, 9, null)).$max()), borde3_), u_);
    pul3_ = $.div($.sub($.float($.get(x_, 4)), borde3_), u_);
    if (($.b($.gt($.mul($.float($.get(vi_, 0)), d_), $.mul(0.6, $M_daft_td.largo_(vi_)))) && $.b(($.b($.lt((-1.25), ($t372 = $.div($.float($.sub($.get(nud_, 1), $.get(pal_, 1))), u_)))) && $.b($.lt($t372, 0.8)))) && $.b($.lt($.div($np.hypot(...$.it($.sub(puno3_, puno3_.$mean(0)).T)).$max(), u_), 1.05)))) {
      lejos_ = $.div($.sub(palma, $.float($.get(x_, 8))), u_);
      dos_ = $.and($.gt(pul3_, ($.b(fij_) ? 0.1 : 0.17)), () => $.gt($.mul($.float($.get(vp_, 0)), d_), $.mul(0.6, $M_daft_td.largo_(vp_))));
      if (($.b(dos_) && $.b($.gt(ind3_, ($.b(fij_) ? 0.24 : 0.31))) && $.b($.lt(lejos_, 0.9)))) {
        $t373 = $.arr([ahora, "over"], 2); $.set_(pegada, 0, $t373[0]); $.set_(pegada, 1, $t373[1]);
        return "over";
      }
      if (($.b($.gt(ind3_, ($.b(fij_) ? 0.33 : 0.42))) && $.b($.lt(lejos_, 0.55)))) {
        $t374 = $.arr([ahora, "indice"], 2); $.set_(pegada, 0, $t374[0]); $.set_(pegada, 1, $t374[1]);
        return "indice";
      }
    }
    pu_ = $.get(l_, $.sl(5, 21, null));
    g_ = $.max(u_, $M_daft_td.largo_($.sub($.get(l_, 9), $.get(l_, 0))), $.mul(1.1, $M_daft_td.largo_($.sub($.get(l_, 5), $.get(l_, 17)))));
    if (($.b($.gt($.div($np.hypot(...$.it($.sub(pu_, pu_.$mean(0)).T)).$max(), g_), 0.8)) || $.b($.gt($.div($.abs($.sub($.get(nud_, 1), $.get(pal_, 1))), g_), 0.8)))) {
      return null;
    }
    borde = $.float($.mul($.get(pu_, $.ix($.sl(null, null, null), 0)), d_).$max());
    $t375 = $.arr([$.div($.sub($.mul($.float($.get($.get(l_, 4), 0)), d_), borde), g_), $.div($.sub(palma, borde), g_)], 2); sale = $t375[0]; hueco = $t375[1];
    $t376 = $.arr([$.sub($.get(l_, 4), $.get(l_, 2)), cara_de("L"), $.get($.get(geo, "L"), 1)], 3); t_ = $t376[0]; cL_ = $t376[1]; JL_ = $t376[2];
    v_ = $.sub($.get(JL_, [5, 9, 13, 17]).$mean(0), $.get(JL_, 0));
    echada = $math.degrees($math.atan2((-$.float($.get(v_, 0))), (-$.float($.get(v_, 1)))));
    pide_ = turno();
    toca_ = $.in_("never", pide_);
    va_never = $.and($.get(tras_our, 0), () => !$.in_("ever", pide_));
    puno_ = $.and($.in_("L", lec), () => $.le($.sum((function* () { for (const c_ of $.iter($.get($.get($.get(lec, "L"), "ded"), $.sl(2, null, null)))) { yield $.ne(c_, ".");} })()), 1));
    sigue_ = ($.b($.lt($.sub(ahora, $.get(pegada, 0)), 0.25)) ? $.get(pegada, 1) : null);
    asoma_ = $.and($.lt(cL_, 0.62), () => $.and(puno_, () => $.and($.gt($.mul($.float($.get(t_, 0)), d_), $.mul(0.75, $.max($M_daft_td.largo_(t_), 1e-06))), () => $.and($.gt($.div($M_daft_td.largo_(t_), g_), 0.28), () => $.and($.or($.gt(echada, 26.0), () => $.and($.gt(echada, 12.0), () => $.lt(hueco, 0.8))), () => $.and($.or($.lt(cL_, 0.3), () => $.gt(echada, 40.0)), () => $.gt(sale, ($.b(toca_) ? 0.05 : ($.b($.eq(sigue_, "ever")) ? 0.28 : 0.1)))))))));
    if ($.b(asoma_)) {
      if ($.b($.gt($.sub(ahora, $.get(pulgar_nv, 0)), 0.25))) {
        $.set_(pulgar_nv, 1, ahora);
      }
      $.set_(pulgar_nv, 0, ahora);
    }
    que = null;
    aun_mas = $.and($.in_("more than", pide_), () => $.and(!$.b(toca_), () => $.and($.lt(cL_, (-0.38)), () => $.gt(hueco, 0.2))));
    if ($.b(aun_mas)) {

    } else if (($.b(asoma_) && $.b(($.b($.lt((-0.35), ($t377 = hueco))) && $.b($.lt($t377, 1.35)))))) {
      que = (($.in_("ever", pide_) && !$.b(toca_) && !($.b($.eq(sigue_, "never")) && $.b($.gt(sale, 0.28)))) ? "ever" : "never");
    } else if (($.b(toca_) || $.in_("ever", pide_))) {
      if (($.b($.lt(cL_, 0.75)) && (($.b($.lt(hueco, 0.95)) && $.b($.gt(echada, 22.0))) || ($.b($.lt(hueco, 0.6)) && $.b($.gt(echada, 8.0)))))) {
        que = ($.b(toca_) ? "never" : "ever");
      }
    } else if (($.b(va_never) && $.b($.lt(cL_, 0.62)) && $.b(puno_) && (($.b($.lt(hueco, 0.8)) && $.b($.gt(echada, 32.0))) || ($.b($.lt(hueco, 0.55)) && $.b($.gt(echada, 8.0)))))) {
      que = "never";
    } else if (!$.b(puno_)) {

    } else if ($.b($.gt(cL_, 0.3))) {
      if (($.b($.lt(hueco, (-0.4))) && $.b($.gt(echada, 40.0)))) {
        que = "ever";
      } else if (($.in_(sigue_, ["never", "ever"]) && $.b($.lt(hueco, 0.3)) && $.b($.gt(echada, 35.0)))) {
        que = sigue_;
      } else if (($.b($.lt(hueco, 0.1)) && $.b($.gt(echada, 45.0)))) {
        doblado_ = $.lt($M_daft_td.largo_($.sub($.get(JL_, 4), $.get(JL_, 2))), $.mul(0.48, $.max($M_daft_td.largo_($.sub($.get(JL_, 9), $.get(JL_, 0))), 1e-06)));
        que = (($.b(doblado_) || $.b($.lt($.sub(ahora, ult_voz.$get($.get($.get(arma_voz, "more than"), "clave"), (-9.0))), 2.5))) ? "ever" : "never");
      }
    } else if (($.b($.lt(hueco, 0.14)) && $.b($.gt(echada, 38.0)))) {
      que = (($.b($.eq(sigue_, "never")) && $.b($.gt(sale, 0.02))) ? "never" : "ever");
    } else if (($.in_(sigue_, ["never", "ever"]) && $.b($.gt(echada, 28.0)) && $.b($.lt(hueco, ($.b($.eq(sigue_, "never")) ? 0.95 : 0.6))))) {
      que = sigue_;
    } else if (($.b($.lt(hueco, 0.55)) && $.b($.gt(echada, 55.0)) && $.b($.lt(sale, 0.05)) && $.b(_abierta(r_)))) {
      que = "ever";
    }
    if (($.b($.eq(que, "ever")) && !$.in_("ever", pide_))) {
      if ($.b($.gt($.sub(ahora, $.get(ever_ve, 1)), 0.2))) {
        $.set_(ever_ve, 0, ahora);
      }
      $.set_(ever_ve, 1, ahora);
      if ($.b($.lt($.sub(ahora, $.get(ever_ve, 0)), 0.12))) {
        return null;
      }
    }
    $t378 = $.arr([ahora, que], 2); $.set_(pegada, 0, $t378[0]); $.set_(pegada, 1, $t378[1]);
    return que;
  }, []);
  _abierta = $.f(function _abierta$(r_) {
    let u_;
    if ((r_ == null)) {
      return false;
    }
    r_ = $np.asarray(r_, $np.float64);
    u_ = $.max($M_daft_td.largo_($.sub($.get(r_, 9), $.get(r_, 0))), 1e-06);
    return $.ge($.sum((function* () { for (const [a_, b_] of $.iter([[5, 8], [9, 12], [13, 16], [17, 20]])) { yield $.gt($.div($.sub($.get($.get(r_, a_), 1), $.get($.get(r_, b_), 1)), u_), 0.45);} })()), 3);
  }, ["r_"]);
  parecen = $.f(function parecen$() {
    let otra, pide, que, sal, toca_;
    sal = parecen_();
    que = pulgar_o_pegadas();
    if ((que == null)) {
      toca_ = turno();
      return (() => { const $r = []; for (const g_ of $.iter(sal)) { if (!(!$.in_(g_, ["never", "ever"]) || $.in_(g_, toca_))) continue; $r.push(g_);} return $r; })();
    }
    pide = turno();
    if ($.in_(que, ["over", "indice"])) {
      otra = (() => { const $r = []; for (const g_ of $.iter(["never", "ever"])) { if (!($.in_(g_, pide) && ($.in_(g_, sal) || ($.b($.eq(g_, "never")) && $.b($.eq(que, "indice")))))) continue; $r.push(g_);} return $r; })();
      return $.add($.add((() => { const $r = []; for (const g_ of $.iter(sal)) { if (!!$.in_(g_, ["never", "ever", "over"])) continue; $r.push(g_);} return $r; })(), otra), ["over"]);
    }
    if (($.in_("over", pide) && $.in_("over", sal))) {
      return ($.in_(que, sal) ? sal : $.add($.list(sal), [que]));
    }
    return $.add((() => { const $r = []; for (const g_ of $.iter(sal)) { if (!!$.in_(g_, ["never", "ever"])) continue; $r.push(g_);} return $r; })(), [que]);
  }, []);
  parecen_ = $.f(function parecen_$() {
    let JL, ang, cL, cR, cerca, dL, dR, junto, l_, pal_, r_, sal, toca, u_, v, $t379, $t380, $t381, $t382;
    if ((($.len(geo) < 2) || $.any((function* () { for (const g_ of $.iter(geo.$values())) { yield $.gt($.sub(ahora, $.get(g_, 0)), 0.25);} })()) || ($.len(lec) < 2))) {
      return [];
    }
    JL = $.get($.get(geo, "L"), 1);
    v = $.sub($.get(JL, [5, 9, 13, 17]).$mean(0), $.get(JL, 0));
    ang = $math.degrees($math.atan2((-$.float($.get(v, 0))), (-$.float($.get(v, 1)))));
    $t379 = $.arr([cara_de("L"), cara_de("R")], 2); cL = $t379[0]; cR = $t379[1];
    $t380 = $.arr([$.get($.get(lec, "L"), "ded"), $.get($.get(lec, "R"), "ded")], 2); dL = $t380[0]; dR = $t380[1];
    $t381 = $.arr([$.get($.get(geo, "L"), 2), $.get($.get(geo, "R"), 2)], 2); l_ = $t381[0]; r_ = $t381[1];
    if (((l_ == null) || (r_ == null))) {
      $t382 = $.arr([$.get($.get($.get(geo, "L"), 1), $.ix($.sl(null, null, null), $.sl(null, 2, null))), $.get($.get($.get(geo, "R"), 1), $.ix($.sl(null, null, null), $.sl(null, 2, null)))], 2); l_ = $t382[0]; r_ = $t382[1];
    }
    u_ = $.max($M_daft_td.largo_($.sub($.get(r_, 9), $.get(r_, 0))), $M_daft_td.largo_($.sub($.get(l_, 9), $.get(l_, 0))), 1e-06);
    pal_ = $.get(r_, [0, 5, 9, 13, 17]).$mean(0);
    cerca = $.lt($.div($.min($M_daft_td.largo_($.sub($.get(l_, 4), pal_)), $M_daft_td.largo_($.sub($.get(l_, 8), pal_))), u_), 1.55);
    sal = [];
    junto = $.and($.gt(cR, 0.2), () => $.and($.gt(ang, 30.0), () => $.and(cerca, () => $.ge($.sum((function* () { for (const c_ of $.iter($.get(dR, $.sl(1, null, null)))) { yield $.ne(c_, ".");} })()), 3))));
    toca = turno();
    if (($.b(junto) && $.b($.eq($.get(dL, $.sl(1, 4, null)), "...")) && ($.b($.gt(cL, (-0.45))) || ($.in_("ever", toca) && !$.in_("more than", toca))))) {
      sal.$append("ever");
    }
    if (($.b(junto) && $.in_("never", toca) && $.b($.eq($.get(dL, $.sl(2, 4, null)), "..")) && ($.b($.eq($.get(dL, 1), ".")) || $.b($.get($.get(lec, "L"), "pulgar"))))) {
      sal.$append("never");
    }
    if (($.b(junto) && $.in_("over", toca) && $.b($.eq($.get(dL, $.sl(2, 4, null)), "..")) && $.b($.lt(cL, 0.15)))) {
      sal.$append("over");
    }
    if (($.b($.gt(cR, 0.3)) && $.b($.gt(ang, 38.0)) && $.b(cerca))) {
      if (($.b($.gt(cL, (-0.1))) && !$.in_("ever", sal))) {
        sal.$append("ever");
      }
      if ((!$.in_("never", sal) && ($.b($.gt(ang, 92.0)) || ($.b($.lt(cL, 0.1)) && ($.b($.get($.get(lec, "L"), "pulgar")) || $.b($.ne($.get(dL, 0), ".")) || $.b($.ne($.get(dL, 1), "."))))))) {
        sal.$append("never");
      }
    }
    if (($.b($.gt(cR, (-0.1))) && $.b($.gt(ang, 38.0)) && $.b($.lt(cL, 0.15)) && $.b($.ne($.get(dL, 1), ".")) && $.b(cerca) && !$.in_("over", sal))) {
      sal.$append("over");
    }
    if (($.b($.lt($.abs(cR), 0.36)) && $.b($.eq($.get(dR, $.sl(1, null, null)), "....")) && $.b($.eq($.get(dL, 1), ".")) && $.b($.gt(ang, 24.0)) && $.b(mp_arriba.$get(["R", "asoma"], true)) && (!$.b($.get(tras_our, 0)) || $.b($.get(after_ya, "va")) || $.in_("after", toca)))) {
      sal.$append("after");
    }
    if (($.b($.ne($.get(dL, 1), ".")) && $.b($.eq($.get(dL, $.sl(2, null, null)), "...")) && $.b($.gt(cL, 0.25)) && $.b($.lt(ang, 60.0)) && ($.b($.get($.get(lec, "L"), "pulgar")) || $.b($.lt($.abs(cR), 0.6))))) {
      sal.$append("work is");
    }
    return sal;
  }, []);
  cual_armada = $.f(function cual_armada$() {
    let _, cerca, e, g_, k_, p_, ps, $t385;
    ps = parecen();
    if (($.b($.eq(estado, "TOCANDO")) && $.b(NUEVAS) && $.eq($.len(geo), 2) && $.in_("R", lec) && $.b($.lt($.sub(ahora, $.get($.get(geo, "R"), 0)), 0.25)))) {
      k_ = $.min($.range($.len(NOTAS)), new $.KW({"key": ((q_) => ($.abs($.sub($.get($.get(NOTAS, q_), "t"), tc))))}));
      e = $.get(NOTAS, k_);
      if (($.b($.eq($.get(e, "gesto"), "work is")) && $.b($.lt($.abs($.sub($.get(e, "t"), tc)), 0.45)) && $.b($.gt(cara_de("L"), 0.2)) && $.b($.ne($.get($.get($.get(lec, "L"), "ded"), 1), ".")) && $.b($.eq($.get($.get($.get(lec, "L"), "ded"), $.sl(2, null, null)), "...")))) {
        return "work is";
      }
      if (($.b($.eq($.get(e, "gesto"), "more than")) && $.b($.lt($.abs($.sub($.get(e, "t"), tc)), 0.45)) && $.b($.lt(cara_de("L"), (-0.15))) && $.b($.eq($.get($.get($.get(lec, "R"), "ded"), $.sl(1, null, null)), "....")))) {
        return "more than*";
      }
      if (($.in_($.get(e, "gesto"), ["hour", "our"]) && $.b($.lt($.abs($.sub($.get(e, "t"), tc)), 0.32)) && $.b(k_) && $.in_($.get($.get(NOTAS, $.sub(k_, 1)), "gesto"), $M_daft_td.ARMADAS) && $.b($.lt($.sub($.get(e, "t"), $.get($.get(NOTAS, $.sub(k_, 1)), "t")), 0.8)))) {
        if (($.b($.eq($.ne($.get($.get($.get(lec, "R"), "ded"), 1), "."), $.eq($.get(e, "gesto"), "hour"))) && $.b($.lt(cara_de("R"), (-0.2))))) {
          return $.add($.get(e, "gesto"), "*");
        }
      }
    }
    if (!$.b(ps)) {
      return null;
    }
    if (($.b($.eq(estado, "TOCANDO")) && $.b(NUEVAS))) {
      cerca = $.sorted((function* () { let $t383; for (const e of $.iter(NOTAS)) { if (!$.b(($.b($.lt((-0.75), ($t383 = $.sub($.get(e, "t"), tc)))) && $.b($.lt($t383, 0.45))))) continue; yield [$.abs($.sub($.get(e, "t"), tc)), $.get(e, "gesto")];} })());
      for (const $t384 of $.iter(cerca)) {
        $t385 = $.arr($t384, 2); _ = $t385[0]; g_ = $t385[1];
        if ($.in_(g_, ps)) {
          return g_;
        }
      }
      if ($.any((function* () { for (const [_, g_] of $.iter(cerca)) { yield $.eq(g_, "work");} })())) {
        return null;
      }
    }
    ps = (() => { const $r = []; for (const p_ of $.iter(ps)) { if (!($.b($.ne(p_, "work is")) || $.b($.get($.get(lec, "L"), "pulgar")))) continue; $r.push(p_);} return $r; })();
    if (($.in_("never", ps) && $.in_("ever", ps))) {
      return "never";
    }
    for (const $t386 of $.iter(["over", "never", "ever", "after", "work is"])) {
      p_ = $t386;
      if ($.in_(p_, ps)) {
        return p_;
      }
    }
    return null;
  }, []);
  cumple = $.f(function cumple$(e) {
    let alguno, arriba, g_, izq_, l, lee, lee_, nuevos, otra, pide, $t387, $t388;
    l = lec.$get($.get(e, "lado"));
    if (((l == null) || $.b($.gt($.sub(ahora, $.get(l, "t")), 0.3)))) {
      return false;
    }
    arriba = $.sum((function* () { for (const c of $.iter($.get($.get(l, "ded"), $.sl(1, null, null)))) { yield $.ne(c, ".");} })());
    if ($.b($.get(e, "va"))) {
      $t387 = $.arr([$.get(e, "gesto"), _dedos($.get(l, "ded")), lec.$get("L")], 3); g_ = $t387[0]; lee_ = $t387[1]; izq_ = $t387[2];
      if ($.in_(g_, ["bett", "fast", "strong"])) {
        if (($.in_("index", lee_) && $.in_($.len(lee_), $.get($.D([["bett", [2, 3]], ["fast", [3, 4]], ["strong", [3, 4]]]), g_)))) {
          return true;
        }
      } else if ($.b($.eq(g_, "after"))) {
        if ((!$.b(lee_) && ($.b($.get(after_ya, "va")) || $.b($.get(l, "pulgar")) || $.b($.gt($.get(after_ya, "sale"), 0.3))) && $.b($.lt(cara_de("R"), 0.45)))) {
          return true;
        }
      } else if (($.b($.eq(g_, "work")) && $.b($.eq($.get(l, "cara"), "palma")) && $.b($.eq(lee_, $.set(["index"]))) && !$.in_("over", parecen()))) {
        return true;
      } else if (($.b($.eq(g_, "make")) && $.b($.eq($.get(l, "cara"), "palma")) && $.in_("middle", lee_) && !$.in_("pinky", lee_))) {
        return true;
      }
    }
    if (($.b($.eq($.get(e, "gesto"), "after")) && $.b($.get(after_ya, "va")))) {
      return true;
    }
    if ($.in_($.get(e, "gesto"), $M_daft_td.ARMADAS)) {
      if ($.in_($.get(e, "gesto"), parecen())) {
        return true;
      }
      otra = lec.$get("L");
      if (($.b($.eq($.get(e, "lado"), "R")) && (otra != null) && $.b($.lt($.sub(ahora, $.get(otra, "t")), 0.3)))) {
        return false;
      }
    }
    if (($.b($.eq($.get(e, "tipo"), "sube")) && $.b($.eq($.get(e, "lado"), "L")) && $.b($.eq($.get(e, "cara"), "palma")) && !$.in_($.get(e, "gesto"), $M_daft_td.ARMADAS))) {
      $t388 = $.arr([_dedos($.get(l, "ded")), _dedos($.get(e, "dedos"))], 2); lee = $t388[0]; pide = $t388[1];
      if (($.b($.ne($.get(l, "cara"), "palma")) || !$.b($.le(pide, lee)))) {
        return false;
      }
      nuevos = (() => { const $r = $.set(); for (const f of $.iter($.sub(lee, pide))) { if (!$.b($.gt($.get(subio, "L").$get(f, (-9.0)), $.sub($.get(e, "t"), 0.4)))) continue; $r.$add(f);} return $r; })();
      alguno = $.or($.any((function* () { for (const f of $.iter(pide)) { yield $.gt($.get(subio, "L").$get(f, (-9.0)), $.sub($.get(e, "t"), 0.6));} })()), () => $.bool($.and($.get(e, "va"), () => $.gt($.get(a_palma, 0), $.sub($.get(e, "t"), 0.6)))));
      return $.and(alguno, () => $.or(!$.b(nuevos), () => _pose_justa($.or_(pide, nuevos), pide, "L")));
    }
    if ($.b($.eq($.get(e, "tipo"), "sube"))) {
      return $.and($.eq($.get(l, "cara"), $.get(e, "cara")), () => _pose_justa(_dedos($.get(l, "ded")), _dedos($.get(e, "dedos")), $.get(e, "lado")));
    }
    if ($.b($.eq($.get(e, "tipo"), "giro"))) {
      return $.eq($.get(l, "cara"), $.get(e, "cara"));
    }
    if ($.b($.eq($.get(e, "tipo"), "baja"))) {
      g_ = geo.$get("R");
      return $.and($.eq($.get(l, "cara"), $.get(e, "cara")), () => $.and($.eq($.get($.get(l, "ded"), 1), "."), () => $.and($.or($.get(e, "va"), () => $.lt($.sub(ahora, $.get(indice_dorso, 0)), 1.8)), () => $.or((g_ == null), () => $.lt(cara_de("R"), (-0.22))))));
    }
    if ($.b($.eq($.get(e, "tipo"), "abre"))) {
      return $.and($.eq($.get(l, "cara"), $.get(e, "cara")), () => $.ge(arriba, 3));
    }
    if ($.b($.eq($.get(e, "tipo"), "pulgar"))) {
      return $.and($.get(l, "pulgar"), () => $.eq(arriba, 0));
    }
    return false;
  }, ["e"]);
  luces = $.f(function luces$(ahora) {
    let antes, e, f, falta, h, i, k, m_, partes, previo, sal, tl, v, v0, $t390, $t392;
    sal = $.D([["L", $.mul([0.0], 6)], ["R", $.mul([0.0], 6)]]);
    if (($.b($.ne(estado, "TOCANDO")) || $.b($.ne(modo, "WORK")) || !$.b(NUEVAS))) {
      return sal;
    }
    tl = audio.t;
    for (const $t389 of $.iter($.range($.max(0, $.sub(i_ev, 2)), $.min($.len(NOTAS), $.add(i_ev, 5))))) {
      k = $t389;
      $t390 = $.arr([$.get(NOTAS, k), hecha.$get(k)], 2); e = $t390[0]; h = $t390[1];
      falta = $.sub($.get(e, "t"), tl);
      if ((h != null)) {
        v = ($.b($.eq($.get(h, 0), "ok")) ? $.neg($.max(0.0, $.sub(1.0, $.div($.sub(ahora, $.get(h, 1)), 0.35)))) : 0.0);
      } else {
        previo = ($.b(k) ? $.get($.get(NOTAS, $.sub(k, 1)), "t") : (-9.0));
        antes = $.min(2.0, $.add($.sub($.get(e, "t"), previo), ($.b($.lt($.sub($.get(e, "t"), previo), 0.7)) ? 0.15 : (-0.05))));
        if ($.b($.gt(falta, antes))) {
          continue;
        }
        v = ($.b($.le(falta, $M_daft_td.VERDE_ANTES)) ? (-1.0) : $.add(0.35, $.mul(0.65, $.pow($.sub(1.0, $.div($.sub(falta, $M_daft_td.VERDE_ANTES), $.sub(antes, $M_daft_td.VERDE_ANTES))), 1.5))));
      }
      for (const $t391 of $.iter($.get(e, "luz").$items())) {
        $t392 = $.arr($t391, 2); m_ = $t392[0]; partes = $t392[1];
        for (const $t393 of $.iter(partes)) {
          f = $t393;
          i = $M_daft_td.LUZ_DEDOS.$index(f);
          v0 = $.get($.get(sal, m_), i);
          if (($.b($.lt(v, 0)) || ($.b($.ge(v0, 0)) && $.b($.gt(v, v0))))) {
            $.set_($.get(sal, m_), i, ($.b($.lt(v, 0)) ? $.min(v, v0) : v));
          }
        }
      }
    }
    return sal;
  }, ["ahora"]);
  cuadro = $.f(function cuadro$(ahora) {
    let D_, J, R_, _, adel, anch_td, c_, ci, co_, datos_td, de_, di, dib, dt_, dtc, e_, enteras, es_, f, habia_, i_, kL_, k_, k_dedo, kn_, lado, le_, lead, lim_, m, mL, mR, ma_, manos, meta, meta_c, n_, o_, ob, obj, p0_, p1_, pliegues_td, pred, r, rv, s_, tau, toques_, tq_, v, va, vac_, van, vigentes, x, x_, $t396, $t397, $t398, $t399, $t400, $t401, $t402, $t403, $t404, $t406, $t407, $t411, $t412, $t415, $t416, $t419, $t420, $t421, $t423;
    dt_ = ((t_cuadro != null) ? $.min(0.1, $.max(0.001, $.sub(ahora, t_cuadro))) : $.div(1.0, 60.0));
    t_cuadro = ahora;
    k_dedo = (1.0 - $math.exp($.div($.neg(dt_), $M_daft_td.DEDO_TAU)));
    manos = [];
    for (const $t394 of $.iter(["L", "R"])) {
      lado = $t394;
      ob = objetivo.$get(lado);
      if (((ob == null) || $.b($.gt($.sub(ahora, $.get(ob, "t")), (($.b($.eq(lado, "L")) && $.b($.get(pegada, 1)) && $.b($.lt($.sub($.get(ob, "t"), $.get(pegada, 0)), 0.1))) ? $.max(0.9, $M_daft_td.MANO_RETENER) : $M_daft_td.MANO_RETENER))))) {
        dibujada.$pop(lado, null);
        continue;
      }
      ci = $.get(cierre, lado);
      for (const $t395 of $.iter($.get(ob, "metas").$items())) {
        $t396 = $.arr($t395, 2); f = $t396[0]; meta = $t396[1];
        x = ci.$get(f, 0.0);
        x = $.iadd(x, $.mul($.sub(meta, x), k_dedo));
        $.set_(ci, f, ($.b($.lt($.abs($.sub(meta, x)), 0.004)) ? meta : x));
      }
      di = dibujada.$get(lado);
      if (((di == null) || $.b($.ne($.get(di, "n"), $.get(ob, "n"))))) {
        m = $M_daft_td.marco_mano($.get(ob, "J"));
        if ((m == null)) {
          continue;
        }
        $t397 = $.arr(m, 3); o_ = $t397[0]; R_ = $t397[1]; s_ = $t397[2];
        if (((di == null) || $.b($.gt($.sub($.get(ob, "t"), $.get(di, "t")), 0.25)))) {
          $t398 = $.dict(new $.KW({"o": o_.$copy(), "R": R_, "s": s_, "v": $np.zeros(3)})); di = $t398; $.set_(dibujada, lado, $t398);
        } else {
          $t399 = di; $t400 = "v"; $.set_($t399, $t400, $.iadd($.get($t399, $t400), $.mul($M_daft_td.VEL_MEZCLA, $.sub($.div($.sub(o_, $.get(di, "om")), $.max(0.001, $.sub($.get(ob, "t"), $.get(di, "t")))), $.get(di, "v")))));
        }
        di.$update(new $.KW({"n": $.get(ob, "n"), "t": $.get(ob, "t"), "om": o_, "Rm": R_, "sm": s_, "loc": $.div($.matmul($.sub($.get(ob, "J"), o_), R_), s_)}));
      }
      $t401 = $.arr($.get($M_daft_td.MOVER, $.get(ob, "rapida")), 3); tau = $t401[0]; pred = $t401[1]; lead = $t401[2];
      k_ = (1.0 - $math.exp($.div($.neg(dt_), tau)));
      adel = $.mul(pred, $.add($.min($.sub(ahora, $.get(di, "t")), ($.b($.get(ob, "rapida")) ? $.div(1.0, 30.0) : $.div(1.0, 15.0))), lead));
      if ($.b($.gt($.sub(ahora, $.get(di, "t")), 0.12))) {
        adel = 0.0;
      }
      $.set_(di, "o", $.add($.get(di, "o"), $.mul($.sub($.add($.get(di, "om"), $.mul($.get(di, "v"), adel)), $.get(di, "o")), k_)));
      $t402 = di; $t403 = "s"; $.set_($t402, $t403, $.iadd($.get($t402, $t403), $.mul($.sub($.get(di, "sm"), $.get(di, "s")), k_)));
      $t404 = $.arr($cv2.Rodrigues($.matmul($.get(di, "Rm"), $.get(di, "R").T)), 2); rv = $t404[0]; _ = $t404[1];
      if ($.b($.gt($.add($.add($.abs($.get(rv, $.ix(0, 0))), $.abs($.get(rv, $.ix(1, 0)))), $.abs($.get(rv, $.ix(2, 0)))), 1e-06))) {
        $.set_(di, "R", $.matmul($.get($cv2.Rodrigues($.mul(rv, k_)), 0), $.get(di, "R")));
      }
      J = $.add($.mul($.matmul($.get(di, "loc"), $.get(di, "R").T), $.get(di, "s")), $.get(di, "o"));
      if ($.b($.gt(ci.$get("_like", 0.0), 0.01))) {
        J = $M_daft_td.de_costado(J, lado, $.mul($.get(ci, "_like"), $M_daft_td.LIKE_FUERZA));
      }
      i_ = ci.$get("_inclina", 0.0);
      obj = (($.b($.get(ob, "puno")) && $.b($M_daft_td.palma_a_camara(J, lado))) ? 1.0 : 0.0);
      i_ = $.iadd(i_, $.mul($.sub(obj, i_), k_dedo));
      $.set_(ci, "_inclina", ($.b($.lt($.abs($.sub(obj, i_)), 0.004)) ? obj : i_));
      if (($.b($.gt($.get(ci, "_inclina"), 0.01)) && !$.any((function* () { for (const v_ of $.iter(arma.$values())) { yield $.gt(v_, 0.5);} })()))) {
        J = $M_daft_td.inclinar(J, $.mul($M_daft_td.PUNO_INCLINA, $.get(ci, "_inclina")), lado);
      }
      if (!$.b($np.isfinite(J).$all())) {
        dibujada.$pop(lado, null);
        continue;
      }
      manos.$append([lado, J, $.get(ob, "dorso"), $.get(ob, "activa"), null, null, ci]);
    }
    if ($.eq($.len(manos), 2)) {
      D_ = $.sub($.get($.get($.get(manos, 0), 1), 0), $.get($.get($.get(manos, 1), 1), 0));
      co_ = $np.zeros(3);
      for (const $t405 of $.iter([[0, $M_daft_td.SEPARADAS], [1, $M_daft_td.SEPARADAS_Y]])) {
        $t406 = $.arr($t405, 2); c_ = $t406[0]; lim_ = $t406[1];
        de_ = $.sub($.abs($.float($.get(D_, c_))), lim_);
        if ($.b($.gt(de_, 0.0))) {
          $.set_(co_, c_, $math.copysign($.div($.mul(0.75, de_), 2.0), $.float($.get(D_, c_))));
        }
      }
      if ($.b(co_.$any())) {
        $t407 = $.arr([$.sub($.get($.get(manos, 0), 1), co_), $.add($.get($.get(manos, 1), 1), co_)], 2); $.set_($.get(manos, 0), 1, $t407[0]); $.set_($.get(manos, 1), 1, $t407[1]);
      }
    }
    va = (($.b($.lt(ahora, $.get(arma_va, 1))) && $.eq($.len(manos), 2)) ? $.get(arma_va, 0) : null);
    for (const $t408 of $.iter(arma)) {
      n_ = $t408;
      x_ = $.add($.get(arma, n_), $.mul($.sub(($.b($.eq(n_, va)) ? 1.0 : 0.0), $.get(arma, n_)), (1.0 - $math.exp($.div($.neg(dt_), 0.055)))));
      $.set_(arma, n_, ($.b($.lt(x_, 0.004)) ? 0.0 : $.min(1.0, ($.b($.lt(x_, 0.996)) ? x_ : 1.0))));
    }
    enteras = (() => { const $r = []; for (const q_ of $.iter(arma)) { if (!$.b($.or($.get($M_daft_td.ARMADAS, q_).$get("L"), () => $.D([])).$get("malla"))) continue; $r.push(q_);} return $r; })();
    habia_ = $.any((function* () { for (const q_ of $.iter(enteras)) { yield firme.$get(q_);} })());
    for (const $t409 of $.iter(enteras)) {
      n_ = $t409;
      $.set_(firme, n_, ((($.b($.eq(va, n_)) && ($.b(habia_) || $.b($.gt($.get(arma, n_), 0.5)))) || ((va == null) && $.b(firme.$get(n_)) && $.b($.gt($.get(arma, n_), 0.06)))) ? 1.0 : 0.0));
    }
    toques_ = $.D([["L", []], ["R", []]]);
    if ($.eq($.len(manos), 2)) {
      for (const $t410 of $.iter($.sorted(arma, new $.KW({"key": ((q_) => ($.eq(q_, va)))})))) {
        n_ = $t410;
        k_ = $.get(arma, n_);
        if ($.b($.gt(k_, 0.0))) {
          mR = $.get(manos, 1);
          $t411 = $.arr($M_daft_td.hacia_armada($.get(mR, 1), "R", $.get(mR, 6), n_, k_), 2); $.set_(mR, 1, $t411[0]); $.set_(mR, 6, $t411[1]);
          mL = $.get(manos, 0);
          kL_ = firme.$get(n_, k_);
          $t412 = $.arr($M_daft_td.hacia_armada($.get(mL, 1), "L", $.get(mL, 6), n_, kL_, $.get(mR, 1)), 2); $.set_(mL, 1, $t412[0]); $.set_(mL, 6, $t412[1]);
          for (const $t413 of $.iter(manos)) {
            m = $t413;
            k_ = ($.b($.eq($.get(m, 0), "L")) ? kL_ : $.get(arma, n_));
            e_ = $.or($.get($M_daft_td.ARMADAS, n_).$get($.get(m, 0)), () => $.D([]));
            if (((e_.$get("M") != null) && $.b($.gt(k_, 0.5)))) {
              $.set_(m, 2, $M_daft_td.palma_a_camara($.get(m, 1), $.get(m, 0)));
            }
            if (($.b(e_.$get("toques")) || $.b(e_.$get("malla")))) {
              $.get(toques_, $.get(m, 0)).$append([e_.$get("toques"), k_, e_.$get("malla")]);
            }
          }
        }
      }
    }
    for (const $t414 of $.iter(manos)) {
      m = $t414;
      $.set_(ultimo_cen, $.get(m, 0), [ahora, $.get(m, 1).$mean(0)]);
    }
    van = (($.b($.eq(modo, "HARDER")) && $.b($.eq(estado, "TOCANDO")) && $.b(NUEVAS)) ? $.float(vidas) : 0.0);
    $t415 = vidas_vis; $t416 = 0; $.set_($t415, $t416, $.iadd($.get($t415, $t416), $.mul($.sub(van, $.get(vidas_vis, 0)), (1.0 - $math.exp($.div($.neg(dt_), 0.09))))));
    if ($.b($.lt($.abs($.sub(van, $.get(vidas_vis, 0))), 0.01))) {
      $.set_(vidas_vis, 0, van);
    }
    if (!$.b(manos)) {
      $.set_($M_daft_td.ESCENA_DIAG, "manos", []);
      if ((!$.b($M_daft_td.ESCENA_DIAG.$get("habia", true)) && $.b($.eq($.get(vidas_vis, 1), $.get(vidas_vis, 0))))) {
        return null;
      }
      $.set_($M_daft_td.ESCENA_DIAG, "habia", false);
      $.set_(vidas_vis, 1, $.get(vidas_vis, 0));
      vac_ = $np.zeros([$M_look_td.FILAS_DATOS, 4, 4], $np.float32);
      $.set_(vac_, $.ix(14, 3, 0), $.get(vidas_vis, 0));
      return $.dict(new $.KW({"manos": $.D([]), "datos": vac_, "pliegues": null, "anch": 0.0}));
    }
    $.set_(vidas_vis, 1, $.get(vidas_vis, 0));
    $.set_($M_daft_td.ESCENA_DIAG, "habia", true);
    vigentes = (() => { const $r = []; for (const [tv, c] of $.iter((function* () { for (const v of $.iter(ultimo_cen.$values())) { if (!(v != null)) continue; yield v;} })())) { if (!$.b($.lt($.sub(ahora, tv), $M_daft_td.CENTRO_RETENER))) continue; $r.push(c);} return $r; })();
    meta_c = $np.mean(vigentes, 0);
    if ((centro_vis == null)) {
      centro_vis = meta_c.$copy();
    } else {
      dtc = $.max(0.001, $.sub(ahora, $.or(t_centro, () => ahora)));
      centro_vis = $.iadd(centro_vis, $.mul($.sub(meta_c, centro_vis), (1.0 - $math.exp($.div($.neg(dtc), $M_daft_td.CENTRO_TAU)))));
    }
    t_centro = ahora;
    dib = $.D([]);
    for (const $t417 of $.iter(manos)) {
      m = $t417;
      r = $M_rapido.poner(MODELO, $.get(m, 0), $.get(m, 6), $.get(m, 1));
      if ((r == null)) {
        continue;
      }
      for (const $t418 of $.iter($.get(toques_, $.get(m, 0)))) {
        $t419 = $.arr($t418, 3); tq_ = $t419[0]; k_ = $t419[1]; ma_ = $t419[2];
        r = ($.b(ma_) ? $M_daft_td.malla_armada($.get(m, 0), $.get(m, 1), $.get(r, 0), $.get(r, 1), ma_, k_) : $M_daft_td.retocar(MODELO, $.get(m, 0), $.get(m, 1), $.get(r, 0), $.get(r, 1), tq_, k_));
      }
      $.set_(m, 4, $.get(r, 0));
      $.set_(dib, $.get(m, 0), [$.or_(1, ($.b($.get(m, 2)) ? 2 : 0)), (() => { const $r = []; for (const f of $.iter($M_daft_td.FINGERS)) { $r.push($.float($.get(m, 6).$get(f, 0.0)));} return $r; })(), $M_rapido.vertices($.get(m, 0), $.get(r, 0), $.get(r, 1), centro_vis, a.escala, $.get(m, 2), $M_daft_td.W0, $M_daft_td.H0)]);
    }
    $.set_($M_daft_td.ESCENA_DIAG, "manos", (() => { const $r = []; for (const m of $.iter(manos)) { $r.push([$.get(m, 0), $.get(m, 1), $.get(m, 2), $.get(m, 3), $.get(m, 6)]);} return $r; })());
    $.set_($M_daft_td.ESCENA_DIAG, "centro", centro_vis);
    $t420 = $.arr($M_rapido.detalles(manos, centro_vis, a.escala, MODELO), 3); datos_td = $t420[0]; pliegues_td = $t420[1]; anch_td = $t420[2];
    $.set_(datos_td, $.ix(14, 3, 0), $.get(vidas_vis, 0));
    n_ = $.max(arma, new $.KW({"key": $.met(arma, 'get')}));
    if (($.b($.eq(firme.$get(n_, $.get(arma, n_)), 0.0)) && $.b($.gt($.get(arma, n_), 0.0)))) {
      n_ = $.next((function* () { for (const q_ of $.iter(firme)) { if (!$.b($.gt($.get(firme, q_), 0.0))) continue; yield q_;} })(), n_);
    }
    kn_ = firme.$get(n_, $.get(arma, n_));
    $.set_(datos_td, $.ix(15, 3, $.sl(null, 2, null)), [$.D([["never", 1.0], ["over", 1.0], ["ever", 3.0], ["after", 2.0], ["hour*", 2.0], ["our*", 2.0]]).$get(n_, 0.0), kn_]);
    if (($.in_(n_, ["ever", "over", "never"]) && $.b($.gt(kn_, 0.5)) && $.b($.eq($.get($.get(manos, 0), 0), "L")))) {
      le_ = $M_daft_td.letras_armada($.get($.get(manos, 0), 1), n_);
      if ((le_ != null)) {
        es_ = $.div($.mul(a.escala, $M_look_td.ANCHO), 640.0);
        $t421 = $.arr((function* () { for (const q_ of $.iter([$.get(le_, 0), $.add($.get(le_, 0), $.get(le_, 1))])) { yield $M_look_td._px(q_, centro_vis, es_);} })(), 2); p0_ = $t421[0]; p1_ = $t421[1];
        $.set_(datos_td, $.ix(14, 3, $.sl(1, 3, null)), p0_);
        $.set_(datos_td, $.ix(14, 3, 3), $.D([["ever", (-1.0)], ["never", 3.0]]).$get(n_, 1.0));
        $.set_(datos_td, $.ix(15, 3, $.sl(2, 4, null)), $.sub(p1_, p0_));
      }
    }
    for (const $t422 of $.iter(luces(ahora).$items())) {
      $t423 = $.arr($t422, 2); lado = $t423[0]; v = $t423[1];
      $.set_(datos_td, $.ix($.add(14, $.get($M_look_td.CODIGO, lado)), 0), $.get(v, $.sl(null, 4, null)));
      $.set_(datos_td, $.ix($.add(14, $.get($M_look_td.CODIGO, lado)), 1, $.sl(null, 2, null)), $.get(v, $.sl(4, null, null)));
      if ($.b($.get(v, 0))) {
        for (const $t424 of $.iter(manos)) {
          m = $t424;
          if (($.b($.eq($.get(m, 0), lado)) && ($.len(m) > 4) && ($.get(m, 4) != null))) {
            $.set_(datos_td, $.ix($.add(14, $.get($M_look_td.CODIGO, lado)), 2), $np.concatenate((() => { const $r = []; for (const q of $.iter([[736, 737, 740], [249, 124, 267, 28]])) { $r.push($M_look_td._px($.get($np.asarray($.get(m, 4)), $.list(q)).$mean(0), centro_vis, $.div($.mul(a.escala, $M_look_td.ANCHO), 640.0)));} return $r; })()));
          }
        }
      }
    }
    return $.dict(new $.KW({"manos": dib, "datos": datos_td, "pliegues": pliegues_td, "anch": anch_td}));
  }, ["ahora"]);
  ult_texto = [null];
  SILENCIOS = ($.b(NUEVAS) ? (() => { const $r = []; for (const [p_, s_] of $.iter($.zip(NOTAS, $.get(NOTAS, $.sl(1, null, null))))) { if (!$.b($.gt($.sub($.get(s_, "t"), $.get(p_, "t")), 5.0))) continue; $r.push([$.add($.get(p_, "t"), 1.0), $.sub($.get(s_, "t"), 0.6)]);} return $r; })() : []);
  inicio = $.f(function inicio$(ahora) {
    let foco, t_;
    t_ = audio.t;
    if (($.b($.get(intro, "va")) && ($.b($.ne(estado, "ESPERA")) || $.b($.ge(t_, $.get(FOCO_T, (-1)))) || $.b($.lt(t_, $.sub($.get(intro, "u"), 1.0)))))) {
      $.set_(intro, "va", false);
    }
    if (!$.b($.get(intro, "va"))) {
      return [0.0, 0.0, 0.0];
    }
    $.set_(intro, "u", t_);
    if ($.b($.lt(t_, 4.0))) {
      return [0.0, 0.0, 1.0];
    }
    foco = $.round($.float($np.interp(t_, FOCO_T, FOCO_S)), 2);
    if ($.b($.lt(t_, 4.135))) {
      return [0.0, foco, 0.8];
    }
    return [$.round($.float($np.interp(t_, LUZ_T, LUZ_PARED)), 3), foco, $.neg($.round($.float($np.interp(t_, LUZ_T, LUZ_PIEL)), 3))];
  }, ["ahora"]);
  aviso_reinicio = $.f(function aviso_reinicio$(t) {
    let a_, b_, $t426, $t427;
    for (const $t425 of $.iter(SILENCIOS)) {
      $t426 = $.arr($t425, 2); a_ = $t426[0]; b_ = $t426[1];
      if ($.b(($.b($.lt(a_, ($t427 = t))) && $.b($.lt($t427, b_))))) {
        return $.min(1.0, $.div($.sub(t, a_), 0.7), $.div($.sub(b_, t), 0.7));
      }
    }
    return 0.0;
  }, ["t"]);
  texto = $.f(function texto$(ahora) {
    let H, W, clave, k_, pista, sig, $t428;
    $t428 = $.arr([$M_daft_td.ANCHO_HUD, $M_daft_td.ALTO_HUD], 2); W = $t428[0]; H = $t428[1];
    if ($.b(CAL_MP)) {
      clave = ["cal", i_lectura];
    } else if ($.b($.eq(estado, "ESPERA"))) {
      if (($.get(menu_t, 0) == null)) {
        $.set_(menu_t, 0, $.add($.add(ahora, CHANGUI), ($.b($.get(intro, "va")) ? $.max(0.0, $.sub($.get(FOCO_T, (-1)), audio.t)) : 0.0)));
      }
      k_ = $.int($.mul(24, $.min(1.0, $.max(0.0, $.div($.sub(ahora, $.get(menu_t, 0)), FUNDIDO)))));
      clave = ["espera", k_, $.and((punos_desde != null), () => $.gt(k_, 0)), ($.b(k_) ? modo : "")];
      if (($.b($.get(intro, "va")) && $.b($.lt(audio.t, $.get(PLACA_T, (-1)))))) {
        clave = ["placa", $.int($.round((40 * $.float($np.interp(audio.t, PLACA_T, PLACA_K)))))];
      }
    } else if ($.in_(estado, ["MUERTE", "FIN"])) {
      clave = [estado, aciertos, fallos];
    } else {
      pista = "";
      if (($.b($.eq(modo, "WORK")) && $.b(NUEVAS))) {
        sig = $.next((function* () { for (const [k, e] of $.iter($.enumerate($.get(NOTAS, $.sl(i_ev, $.add(i_ev, 3), null)), i_ev))) { if (!!$.in_(k, hecha)) continue; yield e;} })(), null);
        if (((sig != null) && $.b($.get(sig, "texto")) && $.b($.lt($.sub($.get(sig, "t"), audio.t), 2.2)))) {
          pista = $.get(sig, "texto");
        }
      }
      clave = ["juego", pista, ($.b($.eq(estado, "TOCANDO")) ? $.int($.round($.mul(9, aviso_reinicio(audio.t)))) : 0)];
    }
    if ($.b(crudo)) {
      clave = $.add(clave, [i_lectura]);
    }
    if ($.b($.eq(clave, $.get(ult_texto, 0)))) {
      return null;
    }
    $.set_(ult_texto, 0, clave);
    return $.dict(new $.KW({"clave": clave, "estado": estado, "modo": modo, "aciertos": aciertos, "fallos": fallos, "vidas": a.vidas, "punos": (punos_desde != null)}));
  }, ["ahora"]);
  datos_en_pantalla = $.f(function datos_en_pantalla$(vis, ahora) {
    let H, W, baja_, cara, ded, e, f, fr_, fuente, j_, k, lado, lado_, lado_c, lec_, med_, nombres_, p, q_, que_c, r0_, r1_, renglon_, sube_, txt, vivo_, x_b, xs_, y, y_b, yy, $t429, $t431, $t433, $t435, $t436, $t437, $t438;
    $t429 = $.arr([$M_daft_td.ANCHO_HUD, $M_daft_td.ALTO_HUD], 2); W = $t429[0]; H = $t429[1];
    fuente = $cv2.FONT_HERSHEY_SIMPLEX;
    renglon_ = $.f(function renglon_$(txt, y_, esc = 0.6, col = [255, 255, 255], x_ = 12) {
      $cv2.putText(vis, txt, [x_, y_], fuente, esc, [0, 0, 0], 5, $cv2.LINE_AA);
      $cv2.putText(vis, txt, [x_, y_], fuente, esc, col, 2, $cv2.LINE_AA);
    }, ["txt", "y_", "esc", "col", "x_"]);
    y = 34;
    for (const $t430 of $.iter(["R", "L"])) {
      lado = $t430;
      p = ult_poses.$get(lado);
      txt = $.mod("%s --", lado);
      if ($.b(p)) {
        $t431 = $.arr(p.$split("|"), 2); ded = $t431[0]; cara = $t431[1];
        txt = $.mod("%s %s %s", [lado, ded, ($.b(ded.$strip(".")) ? ($.b($.eq(cara, "d")) ? "back" : "palm") : "(fist)")]);
      }
      renglon_(txt, y, 0.7, ($.b($.eq(lado, "R")) ? [90, 220, 255] : [255, 180, 90]));
      y = $.iadd(y, 30);
    }
    nombres_ = $.D([["index", "IDX"], ["middle", "MID"], ["ring", "RNG"], ["pinky", "PNK"]]);
    for (const $t432 of $.iter($.enumerate(["L", "R"]))) {
      $t433 = $.arr($t432, 2); j_ = $t433[0]; lado_ = $t433[1];
      x_b = $.add(12, $.mul(j_, 250));
      renglon_(($.b($.eq(lado_, "L")) ? "LEFT" : "RIGHT"), 96, 0.55, [0, 220, 255], x_b);
      lec_ = $.get(mpc, "ult").$get(lado_);
      vivo_ = $.and((lec_ != null), () => $.lt($.sub(ahora, $.get(lec_, 0)), 0.5));
      for (const $t434 of $.iter($.enumerate($.get($M_daft_td.FINGERS, $.sl(1, null, null))))) {
        $t435 = $.arr($t434, 2); q_ = $t435[0]; f = $t435[1];
        y_b = $.add(116, $.mul(q_, 30));
        $t436 = $.arr(umbral_mp.$get($.mod("%s|%s", [lado_, f]), $M_daft_td.UMBRAL_MP_DEF), 3); sube_ = $t436[0]; baja_ = $t436[1]; med_ = $t436[2];
        $t437 = $.arr($.get($M_daft_td.RANGO_MP, med_), 2); r0_ = $t437[0]; r1_ = $t437[1];
        $cv2.rectangle(vis, [$.add(x_b, 48), y_b], [$.add(x_b, 208), $.add(y_b, 18)], [60, 60, 60], (-1));
        if ($.b(vivo_)) {
          fr_ = $.float($np.clip($.div($.sub($.get($.get($.get(lec_, 1), f), $.get($M_daft_td.MEDIDAS_MP, med_)), r0_), $.sub(r1_, r0_)), 0, 1));
          $cv2.rectangle(vis, [$.add(x_b, 48), y_b], [$.add($.add(x_b, 48), $.int($.mul(160, fr_))), $.add(y_b, 18)], ($.b(mp_arriba.$get([lado_, f], false)) ? [80, 220, 80] : [90, 90, 200]), (-1));
        }
        xs_ = $.add($.add(x_b, 48), $.int($.mul(160, $np.clip($.div($.sub(sube_, r0_), $.sub(r1_, r0_)), 0, 1))));
        $cv2.line(vis, [xs_, $.sub(y_b, 2)], [xs_, $.add(y_b, 20)], [255, 255, 255], 1);
        renglon_($.get(nombres_, f), $.add(y_b, 15), 0.5, [230, 230, 230], x_b);
      }
    }
    if ($.b(CAL_MP)) {
      if ($.b($.lt($.get(mpc, "i"), $.len($.get(mpc, "pasos"))))) {
        $t438 = $.arr($.get($.get(mpc, "pasos"), $.get(mpc, "i")), 2); lado_c = $t438[0]; que_c = $t438[1];
        renglon_($.mod("CALIBRATION  step %d of %d", [$.add($.get(mpc, "i"), 1), $.len($.get(mpc, "pasos"))]), $.sub(H, 130), 0.65, [0, 220, 255]);
        renglon_($.mod("%s hand ON SCREEN: %s", [($.b($.eq(lado_c, "L")) ? "LEFT" : "RIGHT"), ($.b($.eq(que_c, "abierta")) ? "OPEN, all four fingers up" : "CLOSED, fist")]), $.sub(H, 92), 0.75);
        q_ = $.sub(ahora, $.get(mpc, "t"));
        renglon_(($.b($.eq($.get(mpc, "fase"), "prepara")) ? $.mod("get ready... %.1f", $.max(0.0, $.sub(MPC_PREPARA, q_))) : $.mod("RECORDING, move your hand a little %.1f", $.max(0.0, $.sub(MPC_GRABA, q_)))), $.sub(H, 54), 0.8, [80, 255, 80]);
        if ($.b($.get(mpc, "msj"))) {
          renglon_($.get(mpc, "msj"), $.sub(H, 20), 0.6, [80, 80, 255]);
        }
      } else {
        renglon_("DONE. Green = finger up, the white line is where it switches", $.sub(H, 54), 0.7, [80, 255, 80]);
      }
      return null;
    }
    if ($.b($.eq(estado, "TOCANDO"))) {
      for (const $t439 of $.iter($.range($.min(a.vidas, 25)))) {
        k = $t439;
        $cv2.circle(vis, [$.sub($.sub(W, 28), $.mul(k, 30)), 28], 11, ($.b($.lt(k, vidas)) ? [90, 90, 240] : [70, 70, 70]), (-1));
      }
      yy = $.sub(H, 96);
      for (const $t440 of $.iter($.get(NOTAS, $.sl(i_ev, $.add(i_ev, 3), null)))) {
        e = $t440;
        renglon_($.mod("%+5.2f  %s  %-6s %s", [$.sub($.get(e, "t"), tc), $.get(e, "lado"), $.get(e, "dedos"), frase(e)]), yy);
        yy = $.iadd(yy, 26);
      }
      renglon_($.mod("%d:%05.2f   hit %d / miss %d", [$.int($.fdiv(tc, 60)), $.mod(tc, 60), aciertos, fallos]), $.sub(H, 14), 0.55);
    }
    renglon_($.mod("camera %.0f fps | %s%s", [$.div(1.0, $.max(dt_lect, 0.001)), $.get($.D([["ESPERA", "WAITING"], ["TOCANDO", "PLAYING"], ["MUERTE", "GAME OVER"], ["FIN", "FINISHED"]]), estado), ($.b(nudge) ? $.mod("  offset %+.0f ms", $.mul(nudge, 1000)) : "")]), $.sub(H, 14), 0.5, [170, 170, 170], $.sub(W, 330));
  }, ["vis", "ahora"]);
  vistas = $.f(function vistas$(t) {
    let sal, x_;
    sal = [];
    for (const $t441 of $.iter(vio)) {
      x_ = $t441;
      if (($.b($.lt($.abs($.sub($.get(x_, 0), t)), 0.4)) && (!$.b(sal) || $.b($.ne($.get(sal, (-1)), $.get(x_, $.sl(1, null, null))))) && !$.in_($.get(x_, $.sl(1, null, null)), sal))) {
        sal.$append($.get(x_, $.sl(1, null, null)));
      }
    }
    return $.get(sal, $.sl(null, 8, null));
  }, ["t"]);
  juzgar = $.f(function juzgar$(penalizar, nuevas, rapida) {
    let _, antes, arr, c, clave_, d0, e, f, i, k, lado_n, mal, mismo, n0, nuevo, pide, pose_n, puesto, sube, t_n, tol, v_, $t443, $t444, $t445, $t446, $t449, $t450, $t452, $t453;
    tol = ($.b($.eq(modo, "WORK")) ? $M_daft_td.TOL_WORK : $M_daft_td.TOL_HARDER);
    pide = ($.b(rapida) ? 2 : 1);
    for (const $t442 of $.iter($.range(i_ev, $.len(NOTAS)))) {
      k = $t442;
      e = $.get(NOTAS, k);
      if ($.b($.gt($.get(e, "t"), $.add(tc, 1.6)))) {
        break;
      }
      if ($.in_(k, hecha)) {
        continue;
      }
      if ($.b(cumple(e))) {
        $t443 = $.arr(sigue.$get(k, [tc, 0, 0]), 3); d0 = $t443[0]; n0 = $t443[1]; _ = $t443[2];
        $.set_(sigue, k, [d0, $.add(n0, 1), 0]);
      } else if ($.in_(k, sigue)) {
        $t444 = $.arr($.get(sigue, k), 3); d0 = $t444[0]; n0 = $t444[1]; mal = $t444[2];
        if (($.b($.ge(mal, 1)) || $.b($.lt(n0, 2)))) {
          $.del(sigue, k);
        } else {
          $.set_(sigue, k, [d0, n0, $.add(mal, 1)]);
        }
      }
      $t445 = $.arr($.get(sigue.$get(k, [null, 0]), $.sl(null, 2, null)), 2); d0 = $t445[0]; n0 = $t445[1];
      if (((d0 != null) && $.b(k) && $.in_($.get(e, "gesto"), $M_daft_td.ARMADAS) && $.in_($.get($.get(NOTAS, $.sub(k, 1)), "gesto"), $M_daft_td.ARMADAS) && $.b(($.b($.lt(d0, ($t446 = $.sub($.get(e, "t"), tol)))) && $.b($.le($t446, $.sub(tc, 0.04))))))) {
        d0 = $.max(d0, $.min(tc, $.get(e, "t")));
      }
      puesto = $.and($.eq(modo, "WORK"), () => $.and((d0 != null), () => $.and($.lt(d0, $.sub($.get(e, "t"), tol)), () => $.and($.ge(tc, $.sub($.get(e, "t"), 0.1)), () => $.or($.eq(k, 0), () => $.gt(d0, $.sub($.get($.get(NOTAS, $.sub(k, 1)), "t"), 0.15)))))));
      if (($.b($.ge(n0, pide)) && ($.b($.le($.abs($.sub(d0, $.get(e, "t"))), tol)) || $.b(puesto)))) {
        $.set_(hecha, k, ["ok", ahora]);
        aciertos = $.iadd(aciertos, 1);
        tot_ok = $.iadd(tot_ok, 1);
        arr = (($.get(e, "voz") == null) ? e.$get("audio") : MUES.$get($.get(e, "voz")));
        clave_ = $.or($.get(e, "voz"), () => ["clip", $.get(e, "gesto")]);
        if ($.b($.get(e, "va"))) {
          abre_nota(k);
        } else if (((arr != null) && $.b($.ge($.sub(ahora, ult_voz.$get(clave_, (-9.0))), 0.35)))) {
          v_ = ($.b($.eq($.get(e, "gesto"), "our")) ? our_voz : arma_voz.$get($.get(e, "gesto")));
          if (((v_ != null) && $.b($.lt($.sub(ahora, ult_voz.$get(clave_, (-9.0))), 0.8)))) {
            audio.callar($.get(v_, "tiro"));
          }
          $.set_(ult_voz, clave_, ahora);
          audio.disparar(arr);
          for (const $t447 of $.iter(($.b($.get(e, "voz")) ? $.get($.get(e, "voz"), 2) : []))) {
            f = $t447;
            $.set_($.get(sono, $.get($.get(e, "voz"), 0)), f, ahora);
          }
        }
        registro($.mod("OK   %2d %-9s %7.3f  dt %+.3f", [$.get(e, "n"), $.get(e, "gesto"), $.get(e, "t"), $.sub(d0, $.get(e, "t"))]));
        if ($.b($.eq(modo, "WORK"))) {
          if (!$.b(puesto)) {
            difs.$append($.sub(d0, $.get(e, "t")));
          }
          if (($.len(difs) >= 6)) {
            c = $.float($np.clip($np.median(difs), (-0.04), 0.04));
            nuevo = $.float($np.clip($.add(nudge, c), 0.05, 0.2));
            if ($.b($.gt($.abs($.sub(nuevo, nudge)), 0.004))) {
              for (const $t448 of $.iter($.range($.len(difs)))) {
                i = $t448;
                $t449 = difs; $t450 = i; $.set_($t449, $t450, $.isub($.get($t449, $t450), $.sub(nuevo, nudge)));
              }
              nudge = nuevo;
              try {
                $json.dump($.D([["retardo", $.round(nudge, 3)]]), $.open($M_daft_td.TIEMPO, "w"));
              } catch ($e) {
                if ($.esexc($e, $.Exception)) {

                } else throw $e;
              }
            }
          }
        }
      } else if ($.b($.gt(tc, $.add($.add($.get(e, "t"), tol), 0.08)))) {
        $.set_(hecha, k, ["no", ahora]);
        registro($.mod("MAL  %2d %-9s %7.3f  %s   vio %s", [$.get(e, "n"), $.get(e, "gesto"), $.get(e, "t"), ((d0 != null) ? $.mod("a destiempo %+.3f", $.sub(d0, $.get(e, "t"))) : "no se hizo"), " ".$join((function* () { for (const v_ of $.iter(vistas($.get(e, "t")))) { yield $.mod("%s:%s", v_);} })())]));
        mismo = $.and($.eq($.get(e, "tipo"), "baja"), () => $.and(k, () => $.eq($.get(hecha.$get($.sub(k, 1), ["ok"]), 0), "no")));
        if (($.b($.eq(modo, "WORK")) || $.b(mismo))) {
          fallos = $.iadd(fallos, 1);
        } else if ($.b(penalizar("MISSED"))) {
          return null;
        }
      }
    }
    while (($.b($.lt(i_ev, $.len(NOTAS))) && $.in_(i_ev, hecha))) {
      i_ev = $.iadd(i_ev, 1);
    }
    for (const $t451 of $.iter(nuevas)) {
      $t452 = $.arr($t451, 3); lado_n = $t452[0]; pose_n = $t452[1]; t_n = $t452[2];
      $t453 = $.arr([$.get(pose_prev, lado_n), $.get(pose_n, $.sl(null, 5, null))], 2); antes = $t453[0]; $.set_(pose_prev, lado_n, $t453[1]);
      sube = $.any((function* () { for (const [c, b] of $.iter($.zip($.get(antes, $.sl(1, null, null)), $.get(pose_n, $.sl(1, 5, null))))) { yield $.and($.ne(b, "."), () => $.eq(c, "."));} })());
      if (($.b($.eq(modo, "HARDER")) && $.b(sube) && $.b($.gt($.sub(ahora, $.get(extra_t, 0)), 0.8)) && $.b($.gt(t_n, $.sub($.get($.get(NOTAS, 0), "t"), 1.0))) && !$.any((function* () { for (const e of $.iter(NOTAS)) { yield $.and($.in_(lado_n, $.get(e, "luz")), () => $.lt($.abs($.sub($.get(e, "t"), t_n)), 0.9));} })()))) {
        $.set_(extra_t, 0, ahora);
        registro($.mod("DE MAS %s %s %7.3f", [lado_n, pose_n, t_n]));
        if ($.b(penalizar("EXTRA"))) {
          return null;
        }
      }
    }
    for (const $t454 of $.iter(["R", "L"])) {
      lado_n = $t454;
      if ($.b($.eq($.get(poses.$get(lado_n, ""), $.sl(1, 5, null)), "...."))) {
        $.set_(pose_prev, lado_n, ".....");
      }
    }
  }, ["penalizar", "nuevas", "rapida"]);
  $t455 = $.arr([0, $.D([])], 2); i_lectura = $t455[0]; ult_poses = $t455[1];
  $t456 = $.arr([cuadro, texto, inicio], 3); $M_daft_td.CUADRO = $t456[0]; $M_daft_td.TEXTO = $t456[1]; $M_daft_td.INICIO = $t456[2];
  calidad = 1.0;
  t_calidad = 0.0;
  salida = null;
  while ($.b(true)) {
    $t457 = $.arr((yield salida), 3); hands = $t457[0]; ahora = $t457[1]; teclas = $t457[2];
    t_audio = audio.t;
    if ((t_lect != null)) {
      dt_lect = $.iadd(dt_lect, $.mul(0.1, $.sub($.min(0.1, $.sub(ahora, t_lect)), dt_lect)));
    }
    t_lect = ahora;
    rapida = $.lt(dt_lect, $M_daft_td.LECTURA_RAPIDA);
    ventana = ($.b(rapida) ? 5 : $M_daft_td.VENTANA);
    tc_prev = tc;
    tc = $.sub(t_audio, nudge);
    $t458 = $.arr([$.D([]), [], []], 3); poses = $t458[0]; nuevas = $t458[1]; manos = $t458[2];
    for (const $t459 of $.iter(hands)) {
      h = $t459;
      if (($.float(h.$get("score", 0)) < 0.3)) {
        continue;
      }
      m = $M_daft_td.medir(h);
      if ((m == null)) {
        continue;
      }
      $t460 = $.arr(m, 2); v = $t460[0]; p2c = $t460[1];
      lado = ($.bool(h.$get("is_right", true)) ? "R" : "L");
      $t461 = $.arr([h.$get("joints2d"), $.get(cara_firme, lado), $.ge($.mul(p2c, signo.$get(lado, 1.0)), 0)], 3); p2_ = $t461[0]; cf_ = $t461[1]; ve_ = $t461[2];
      if ((p2_ != null)) {
        sep_ = $.div($.float($.sub($.get($.get(p2_, 5), 0), $.get($.get(p2_, 17), 0))), $.max($M_daft_td.largo_($.sub($np.asarray($.get(p2_, 9), $.float), $np.asarray($.get(p2_, 0), $.float))), 1e-06));
        if ((($.get(cf_, "ve") != null) && $.b($.ne(ve_, $.get(cf_, "ve"))) && $.b($.lt($.sub(ahora, $.get(cf_, "t")), 0.2)))) {
          if (($.get(cf_, "salto") == null)) {
            brusco_ = $.and($.gt($.abs(sep_), 0.35), () => $.and($.gt($.abs($.get(cf_, "sep")), 0.35), () => $.lt($.mul(sep_, $.get(cf_, "sep")), 0)));
            toca_ = $.and($.eq(estado, "TOCANDO"), () => $.and(NUEVAS, () => $.any((function* () { for (const e_ of $.iter(NOTAS)) { yield $.and($.lt($.abs($.sub($.get(e_, "t"), tc)), 0.6), () => $.or($.in_($.get(e_, "gesto"), $M_daft_td.ARMADAS), () => $.and($.eq($.get(e_, "lado"), lado), () => $.eq($.get(e_, "cara"), ($.b(ve_) ? "palma" : "dorso")))));} })())));
            $.set_(cf_, "salto", (($.b(brusco_) && !$.b(toca_)) ? ahora : (-9.0)));
          }
          if ($.b($.lt($.sub(ahora, $.get(cf_, "salto")), 0.17))) {
            $.set_(cf_, "t", ahora);
            continue;
          }
        }
        cf_.$update(new $.KW({"ve": ve_, "t": ahora, "sep": sep_, "salto": null}));
      }
      $.set_(visto, lado, ahora);
      J0 = $np.asarray($.get(h, "joints3d"), $np.float64);
      Jd = ($.b(a.suavizar) ? ($.get(suave, lado))(J0, ahora) : J0);
      $.set_(J_crudo, lado, Jd);
      if ($.b($M_daft_td.FRENTE)) {
        Jd = $M_daft_td.frontal_cara(Jd, lado, ult_dorso.$get(lado, true), signo.$get(lado, 1.0));
      }
      V = null;
      if ((MODELO == null)) {
        V = h.$get("verts3d");
        if ((V != null)) {
          V = $np.asarray(V, $np.float64);
          if ($.b(a.suavizar)) {
            V = ($.get(suave_v, lado))(V, ahora);
          }
        }
      }
      vel = [0.0, 0.0];
      if (($.get(ant_J, lado) != null)) {
        d = $.sub(Jd, $.get(ant_J, lado)).$mean(0);
        vel = [(-$.float($.get(d, 0))), $.float($.get(d, 1))];
      }
      $.set_(ant_J, lado, Jd.$copy());
      manos.$append([lado, Jd, null, true, V, vel, $.get(cierre, lado)]);
      anch = $M_daft_td.largo_($.sub($.get(J0, 9), $.get(J0, 0)));
      if ($.b($.gt(anch, 1e-06))) {
        $.get(mov, lado).$append([ahora, $.div($.float($.get($.get(J0, 0), 1)), anch)]);
      }
      $.set_(geo, lado, [ahora, J0, h.$get("joints2d")]);
      largo_m = $M_daft_td.largo_($.sub($.get(J0, 9), $.get(J0, 0)));
      afuera = $.and($.gt(largo_m, 1e-06), () => $.gt($.div($M_daft_td.largo_($.sub($.get(J0, 4), $.get(J0, 5))), largo_m), $M_daft_td.PULGAR_AFUERA));
      eje_m = $.sub($.get(J0, [5, 9, 13, 17]).$mean(0), $.get(J0, 0));
      ne_ = $M_daft_td.largo_(eje_m);
      proy_ = (($.b($.gt(largo_m, 1e-06)) && $.b($.gt(ne_, 1e-09))) ? $.div($.float($np.dot($.sub($.get(J0, 4), $.get(J0, 5)), $.div(eje_m, ne_))), largo_m) : 0.0);
      nud_ = $.div($M_daft_td.largo_($.sub($.get(J0, 4), $.get(J0, 9))), $.max(largo_m, 1e-06));
      base_ = $.div($M_daft_td.largo_($.sub($.get(J0, 4), $.get(J0, 5))), $.max(largo_m, 1e-06));
      pasa_nudillos = $.and($.gt(nud_, $M_daft_td.PULGAR_LIKE_NUDILLO), () => $.gt(base_, $M_daft_td.PULGAR_LIKE_BASE));
      $M_daft_td.PULGAR_DIAG.$append([$.round(ahora, 3), lado, $.round(proy_, 3), $.round($.div($M_daft_td.largo_($.sub($.get(J0, 4), $.get(J0, 5))), $.max(largo_m, 1e-06)), 3), $.round($.div($M_daft_td.largo_($.sub($.get(J0, 4), $.get(J0, 9))), $.max(largo_m, 1e-06)), 3), $.round($.div($M_daft_td.largo_($.sub($.get(J0, 4), $.get(J0, 0))), $.max(largo_m, 1e-06)), 3)]);
      crudo_ = (() => { const $r = $.D(); for (const f of $.iter($M_daft_td.FINGERS)) { $r.set(f, $.gt($.get($.get(v, f), $.get($.get(cfg, f), "feat")), $.get($.get(cfg, f), "umbral")));} return $r; })();
      rectos = h.$get("mp_recto");
      if ((rectos != null)) {
        $.set_($.get(mpc, "ult"), lado, [ahora, rectos]);
        if (($.b(CAL_MP) && $.b($.eq($.get(mpc, "fase"), "graba")) && $.b($.eq(lado, $.get($.get($.get(mpc, "pasos"), $.get(mpc, "i")), 0))))) {
          $.get(mpc, "X").$append(rectos);
        }
      }
      rr_ = $.D([]);
      if ((rectos != null)) {
        for (const $t462 of $.iter($.get($M_daft_td.FINGERS, $.sl(1, null, null)))) {
          f = $t462;
          clave_ = [lado, f];
          antes_ = mp_arriba.$get(clave_, false);
          $t463 = $.arr(umbral_mp.$get($.mod("%s|%s", clave_), $M_daft_td.UMBRAL_MP_DEF), 3); sube_ = $t463[0]; baja_ = $t463[1]; med_ = $t463[2];
          r_ = $.get($.get(rectos, f), $.get($M_daft_td.MEDIDAS_MP, med_));
          $t464 = $.arr($M_daft_td.RANGO_MP.$get(med_, [0.0, 1.0]), 2); lo_ = $t464[0]; hi_ = $t464[1];
          $.set_(rr_, f, $.div($.sub(r_, sube_), $.max(1e-06, $.sub(hi_, lo_))));
          $.set_(mp_arriba, clave_, ($.b(antes_) ? $.gt(r_, baja_) : $.gt(r_, sube_)));
          $.set_(crudo_, f, $.get(mp_arriba, clave_));
        }
        if (($.b($.get(crudo_, "ring")) && $.b($.get(crudo_, "pinky")) && !$.b(mp_arriba.$get([lado, "pinky_ok"], false)))) {
          if ($.b($.lt($.get(rr_, "pinky"), $.mul($M_daft_td.ACOPLE_MENIQUE, $.max($.get(rr_, "ring"), 0.0))))) {
            $.set_(crudo_, "pinky", false);
            $.set_(mp_arriba, $.ix(lado, "pinky"), false);
          }
        }
        $.set_(mp_arriba, $.ix(lado, "pinky_ok"), $.bool($.and($.get(crudo_, "pinky"), () => $.get(crudo_, "ring"))));
        if (($.b($.get(crudo_, "middle")) && $.b($.get(crudo_, "ring")))) {
          $.set_(anular_u, lado, ahora);
        } else if (($.b($.get(crudo_, "middle")) && $.b($.lt($.sub(ahora, $.get(anular_u, lado)), 0.27)))) {
          $.set_(crudo_, "ring", true);
        } else if (!$.b($.get(crudo_, "middle"))) {
          $.set_(anular_u, lado, (-9.0));
        }
        if (($.b($.eq(lado, "L")) && $.b($.eq(estado, "TOCANDO")) && $.b(NUEVAS) && $.b($.get(crudo_, "middle")) && !$.b($.get(crudo_, "index")) && !$.b($.get(crudo_, "ring")))) {
          cerca_ = $.min((function* () { for (const e_ of $.iter(NOTAS)) { if (!$.b($.eq($.get(e_, "lado"), "L"))) continue; yield e_;} })(), new $.KW({"key": ((e_) => ($.abs($.sub($.get(e_, "t"), tc))))}));
          $.set_(crudo_, "ring", $.and($.eq($.get(cerca_, "gesto"), "makes us"), () => $.lt($.abs($.sub($.get(cerca_, "t"), tc)), 0.5)));
        }
      }
      puno_ = !$.any((function* () { for (const g of $.iter($.get($M_daft_td.FINGERS, $.sl(1, null, null)))) { yield $.get(crudo_, g);} })());
      asoma_ = true;
      p2_ = h.$get("joints2d");
      if (($.b(puno_) && (p2_ != null))) {
        p2_ = $np.asarray(p2_, $np.float64);
        es2_ = $.max($M_daft_td.largo_($.sub($.get(p2_, 9), $.get(p2_, 0))), $.mul(1.1, $M_daft_td.largo_($.sub($.get(p2_, 5), $.get(p2_, 17)))), 1e-06);
        q2_ = $.mul($.div($.sub(p2_, $.get(p2_, 0)), es2_), 1000.0).$astype($np.float32);
        sale2_ = $.div($.neg($cv2.pointPolygonTest($cv2.convexHull($.get(q2_, $.add([0], $.list($.range(5, 21))))), [$.float($.get($.get(q2_, 4), 0)), $.float($.get($.get(q2_, 4), 1))], true)), 1000.0);
        asoma_ = $.gt(sale2_, ($.b(mp_arriba.$get([lado, "asoma"], false)) ? 0.24 : 0.31));
        $.set_(mp_arriba, $.ix(lado, "asoma"), asoma_);
        $M_daft_td.ASOMA_DIAG.$append([lado, $.round(ahora, 2), $.round(sale2_, 3), $.bool(pasa_nudillos), p2_.$round(1).$tolist()]);
      }
      if ($.b($.eq(lado, "R"))) {
        $t465 = false; va_ = $t465; casi_ = $t465;
        if (($.b(puno_) && (p2_ != null))) {
          $t466 = $.arr([cara_de("R"), $.and($.eq(estado, "TOCANDO"), () => $.and(NUEVAS, () => $.any((function* () { for (const e_ of $.iter(NOTAS)) { yield $.and($.eq($.get(e_, "gesto"), "after"), () => $.lt($.abs($.sub($.get(e_, "t"), tc)), 0.6));} })())))], 2); c_ = $t466[0]; toca_ = $t466[1];
          va_ = ($.b($.get(after_ya, "va")) ? $.and(($.b($.lt((-0.62), ($t467 = c_))) && $.b($.lt($t467, 0.5))), () => $.gt(sale2_, 0.42)) : ($.b(toca_) ? $.and(($.b($.lt((-0.55), ($t468 = c_))) && $.b($.lt($t468, 0.42))), () => $.gt(sale2_, 0.45)) : $.and(($.b($.lt((-0.5), ($t469 = c_))) && $.b($.lt($t469, 0.38))), () => $.gt(sale2_, 0.58))));
          casi_ = $.and(($.b($.lt((-0.45), ($t470 = c_))) && $.b($.lt($t470, 0.38))), () => $.and($.gt(sale2_, 0.42), () => pasa_nudillos));
          va_ = $.or(va_, () => $.and(casi_, () => $.ge($.get(after_ya, "casi"), 2)));
          $.set_(after_ya, "pasa", ($.b(va_) ? $.add(after_ya.$get("pasa", 0), 1) : 0));
          if (($.b(va_) && $.b($.get(tras_our, 0)) && !$.b(toca_) && !$.b($.get(after_ya, "va")))) {
            va_ = $.ge($.get(after_ya, "pasa"), 5);
          }
        }
        after_ya.$update(new $.KW({"va": va_, "n": ($.b(va_) ? $.add($.get(after_ya, "n"), 1) : 0), "sale": (($.b(puno_) && (p2_ != null)) ? sale2_ : 0.0), "casi": ($.b(casi_) ? $.add($.get(after_ya, "casi"), 1) : 0)}));
      }
      for (const $t471 of $.iter($M_daft_td.FINGERS)) {
        f = $t471;
        arriba_ = $.get(crudo_, f);
        if ($.b($.eq(f, "thumb"))) {
          arriba_ = ($.b(puno_) ? $.and(pasa_nudillos, () => asoma_) : $.and(arriba_, () => afuera));
          if (($.b($.eq(lado, "R")) && $.b($.get(after_ya, "va")))) {
            arriba_ = true;
          }
        }
        vecinos = $.D([["index", ["middle"]], ["ring", ["middle"]], ["pinky", ["middle", "ring"]]]).$get(f, []);
        if (((rectos == null) && $.b(arriba_) && $.any((function* () { for (const g of $.iter(vecinos)) { yield $.get(crudo_, g);} })()))) {
          arriba_ = $.gt($.get($.get(v, f), $.get($.get(cfg, f), "feat")), $M_daft_td.ACOPLE);
        }
        $.get($.get(buf, lado), f).$append(arriba_);
      }
      $.get(bufd, lado).$append($.ge($.mul(p2c, signo.$get(lado, 1.0)), 0));
    }
    for (const $t472 of $.iter(["R", "L"])) {
      lado = $t472;
      if (($.b($.gt($.sub(ahora, $.get(visto, lado)), 0.25)) || !$.b($.get($.get(buf, lado), "thumb")))) {
        continue;
      }
      arriba = (() => { const $r = $.D(); for (const f of $.iter($M_daft_td.FINGERS)) { $r.set(f, $.gt($.mul($.sum($.get($.list($.get($.get(buf, lado), f)), $.sl($.neg(ventana), null, null))), 2), $.min(ventana, $.len($.get($.get(buf, lado), f)))));} return $r; })();
      if (($.b($.eq(lado, "R")) && $.b($.get(after_ya, "va")))) {
        arriba = (() => { const $r = $.D(); for (const f of $.iter($M_daft_td.FINGERS)) { $r.set(f, $.eq(f, "thumb"));} return $r; })();
      }
      ud = $.get($.list($.get(bufd, lado)), $.sl($.neg(ventana), null, null));
      dorso = ($.b(ud) ? $.gt($.mul($.sum(ud), 2), $.len(ud)) : true);
      ded = "".$join((function* () { for (const f of $.iter($M_daft_td.FINGERS)) { yield ($.b($.get(arriba, f)) ? $.get($M_daft_td.INICIAL, f) : ".");} })());
      ded = leer_mano(lado, ded, dorso);
      $.set_(poses, lado, $.add(ded, ($.b(dorso) ? "|d" : "|p")));
      $.get(hist, lado).$append([tc, $.get(poses, lado)]);
      $.set_(ult_dorso, lado, dorso);
      for (const $t473 of $.iter(manos)) {
        m = $t473;
        if ($.b($.eq($.get(m, 0), lado))) {
          $t474 = $.arr([dorso, $.bool(ded.$strip("."))], 2); $.set_(m, 2, $t474[0]); $.set_(m, 3, $t474[1]);
          if (($.b($M_daft_td.FRENTE) && $.in_(lado, J_crudo))) {
            $.set_(m, 1, $M_daft_td.frontal_cara($.get(J_crudo, lado), lado, dorso, signo.$get(lado, 1.0)));
          }
        }
      }
      cr = "".$join((function* () { for (const f of $.iter($M_daft_td.FINGERS)) { yield ($.b($.get($.get($.get(buf, lado), f), (-1))) ? $.get($M_daft_td.INICIAL, f) : ".");} })());
      cr_dibujo = cr;
      $M_daft_td.LECTURAS.$append([$.round(ahora, 3), lado, cr, dorso, (() => { const $r = $.D(); for (const [f, v_] of $.iter((function* () { for (const g of $.iter(["index", "middle"])) { yield [g, $.get($.get($.or($.get(mpc, "ult").$get(lado), () => [0, $.D([])]), 1).$get(g, [0, 0, 0]), 2)];} })())) { $r.set(f, $.round($.float(v_), 3));} return $r; })()]);
      cr = leer_mano(lado, cr, dorso);
      $.get(crudos_h, lado).$append([tc, cr]);
      if (($.b($.eq(lado, "L")) && $.b($.get($.get(bufd, lado), (-1))) && $.in_(lado, lec) && $.b($.eq($.get($.get(lec, lado), "cara"), "dorso")))) {
        $.set_(a_palma, 0, tc);
      }
      $.set_(lec, lado, $.dict(new $.KW({"ded": cr_dibujo, "cara": ($.b($.get($.get(bufd, lado), (-1))) ? "palma" : "dorso"), "t": ahora, "pulgar": $.ne($.get(ded, 0), ".")})));
      vio.$append([tc, lado, $.add(cr_dibujo, ($.b($.get($.get(bufd, lado), (-1))) ? "p" : "d"))]);
      for (const $t475 of $.iter($.enumerate($M_daft_td.FINGERS))) {
        $t476 = $.arr($t475, 2); i_ = $t476[0]; f_ = $t476[1];
        if ($.b($.eq($.get(cr_dibujo, i_), "."))) {
          $.get(subio, lado).$pop(f_, null);
        } else {
          $.get(subio, lado).$setdefault(f_, tc);
        }
      }
      if (($.b($.eq(lado, "R")) && !$.b($.get($.get(bufd, lado), (-1))) && $.b($.ne($.get(cr, 1), ".")))) {
        $.set_(indice_dorso, 0, ahora);
      }
      $.set_(crudo_ahora, lado, cr);
      if ((MODELO != null)) {
        for (const $t477 of $.iter($.enumerate($M_daft_td.FINGERS))) {
          $t478 = $.arr($t477, 2); i = $t478[0]; f = $t478[1];
          lee = ($.b($.eq(f, "thumb")) ? $.get(ded, i) : $.get(cr_dibujo, i));
          pide = ($.b($.ne(lee, ".")) ? 0.0 : 1.0);
          if ($.b($.ne(pide, $.get($.get(meta_dedo, lado), f)))) {
            $t479 = $.get(contra, lado); $t480 = f; $.set_($t479, $t480, $.iadd($.get($t479, $t480), 1));
            if ($.b($.ge($.get($.get(contra, lado), f), ($.b(rapida) ? ($.b($.eq(f, "thumb")) ? $.add($M_daft_td.CONFIRMA_PULGAR, 3) : $.add($M_daft_td.CONFIRMA_DIBUJO, 1)) : ($.b($.eq(f, "thumb")) ? $M_daft_td.CONFIRMA_PULGAR : $M_daft_td.CONFIRMA_DIBUJO))))) {
              $t481 = $.arr([pide, 0], 2); $.set_($.get(meta_dedo, lado), f, $t481[0]); $.set_($.get(contra, lado), f, $t481[1]);
            }
          } else {
            $.set_($.get(contra, lado), f, 0);
          }
        }
        if (($.b($.eq(lado, "R")) && $.b($.get(after_ya, "va")))) {
          for (const $t482 of $.iter($M_daft_td.FINGERS)) {
            f = $t482;
            $t483 = $.arr([($.b($.eq(f, "thumb")) ? 0.0 : 1.0), 0], 2); $.set_($.get(meta_dedo, lado), f, $t483[0]); $.set_($.get(contra, lado), f, $t483[1]);
          }
        }
        md_ = $.get(meta_dedo, lado);
        solo_indice = $.and($.eq($.get(md_, "index"), 0.0), () => $.all((function* () { for (const g of $.iter(["middle", "ring", "pinky"])) { yield $.eq($.get(md_, g), 1.0);} })()));
        pulgar_costado = $.or(solo_indice, () => $.any((function* () { for (const g of $.iter($.get($M_daft_td.FINGERS, $.sl(1, null, null)))) { yield $.eq($.get(md_, g), 0.0);} })()));
        metas = $.D([]);
        for (const $t484 of $.iter($M_daft_td.FINGERS)) {
          f = $t484;
          meta = $.get(md_, f);
          abierta_ = $.ge($.sum((function* () { for (const g of $.iter($.get($M_daft_td.FINGERS, $.sl(1, null, null)))) { yield $.eq($.get(md_, g), 0.0);} })()), 4);
          if (($.b($.eq(f, "thumb")) && $.b(abierta_) && $.b($.eq($.get(md_, "thumb"), 0.0)))) {
            meta = $M_daft_td.PULGAR_ABIERTO;
          } else if (($.b(pulgar_costado) && $.b($.eq(f, "thumb")))) {
            meta = ($.isinstance($M_daft_td.SOLO_INDICE_PULGAR, $.dict) ? $M_daft_td.SOLO_INDICE_PULGAR.$get(lado, 0.62) : $M_daft_td.SOLO_INDICE_PULGAR);
          }
          $.set_(metas, f, meta);
        }
        $.set_(metas, "_garra", ($.b(solo_indice) ? 1.0 : 0.0));
        like = $.and($.eq($.get(md_, "thumb"), 0.0), () => $.all((function* () { for (const g of $.iter(["index", "middle", "ring", "pinky"])) { yield $.eq($.get(md_, g), 1.0);} })()));
        $.set_(metas, "_like", ($.b(like) ? 1.0 : 0.0));
        if ($.b(like)) {
          $M_daft_td.LIKE_DIAG.$append([$.round(ahora, 3), lado, $.bool(like), $.round($.get(cierre, lado).$get("_like", 0.0), 3), cr_dibujo, ded, $.bool(dorso)]);
        }
        puno = $.and(!$.b(like), () => $.all((function* () { for (const g of $.iter(["index", "middle", "ring", "pinky"])) { yield $.eq($.get(md_, g), 1.0);} })()));
        for (const $t485 of $.iter(manos)) {
          m = $t485;
          if ($.b($.eq($.get(m, 0), lado))) {
            ant = objetivo.$get(lado);
            $.set_(objetivo, lado, $.dict(new $.KW({"n": ($.b(ant) ? $.add($.get(ant, "n"), 1) : 0), "t": ahora, "J": $np.array($.get(m, 1), $np.float64), "dorso": $.bool(dorso), "activa": $.bool($.get(m, 3)), "metas": metas, "puno": puno, "rapida": rapida})));
          }
        }
      }
      pose_voz = ($.in_(lado, $M_daft_td.MANOS_LIBRES) ? cr : ded);
      if ($.in_(lado, $M_daft_td.MANOS_LIBRES)) {
        if ($.b($.ne(cr, voz_cr_prev.$get(lado)))) {
          $t486 = $.arr([cr, 1], 2); $.set_(voz_cr_prev, lado, $t486[0]); $.set_(voz_cr_veces, lado, $t486[1]);
        } else {
          $.set_(voz_cr_veces, lado, $.add(voz_cr_veces.$get(lado, 1), 1));
        }
        if ($.b($.ge($.get(voz_cr_veces, lado), ($.b(rapida) ? 3 : 2)))) {
          $.set_(voz_cr_firme, lado, cr);
        } else {
          pose_voz = voz_cr_firme.$get(lado, ded);
        }
      }
      ult_caras = $.get($.list($.get(bufd, lado)), $.sl($.neg(ventana), null, null));
      quieta = ($.len($.set(ult_caras)) <= 1);
      voz(lado, $.add($.get(ded, 0), $.get(pose_voz, $.sl(1, null, null))), ($.b(dorso) ? "palma" : "dorso"), quieta);
      if ($.b($.ne(cr, $.get(ult_crudo, lado)))) {
        $t487 = $.arr([cr, tc], 2); $.set_(ult_crudo, lado, $t487[0]); $.set_(crudo_desde, lado, $t487[1]);
      }
      if ((($.get(sost, lado) == null) || $.b($.ne($.get($.get(sost, lado), 0), $.get(poses, lado))))) {
        $.set_(sost, lado, [$.get(poses, lado), tc]);
      } else if (($.b($.ne($.get(poses, lado), $.get(confirmada, lado))) && $.b($.ge($.sub(tc, $.get($.get(sost, lado), 1)), a.sosten)))) {
        $.set_(confirmada, lado, $.get(poses, lado));
        if ($.b(ded.$strip("."))) {
          t_nota = $.get($.get(sost, lado), 1);
          for (const $t488 of $.iter($.get($.list($.get(crudos_h, lado)), $.sl($.neg(($.b(rapida) ? 12 : 6)), null, null)))) {
            $t489 = $.arr($t488, 2); tt = $t489[0]; cc = $t489[1];
            if ($.b($.eq(cc, ded))) {
              t_nota = $.min(t_nota, tt);
              break;
            }
          }
          nuevas.$append([lado, $.get(poses, lado), t_nota]);
        }
      }
    }
    if ($.b($.get(tras_our, 0))) {
      v_ = $.get(arma_voz, "never");
      hechas_ = $.max((function* () { for (const g_ of $.iter(["over", "more than"])) { yield ult_voz.$get($.get($.get(arma_voz, g_), "clave"), (-9.0));} })());
      if ((($.b($.get(v_, "s")) && $.b($.gt($.get(v_, "d"), $.get(tras_our, 1))) && ($.b($.gt($.get(pulgar_nv, 0), $.get(v_, "d"))) || $.b($.gt($.sub(ahora, $.get(v_, "u")), 0.3)))) || $.b($.gt(hechas_, $.get(tras_our, 1))) || $.b($.gt($.sub(ahora, $.get(tras_our, 1)), 12.0)))) {
        $.set_(tras_our, 0, false);
      }
    }
    n_ = cual_armada();
    if (((n_ != null) && $.b($.ne(n_, $.get(arma_va, 0))) && $.b($.lt(ahora, $.get(arma_va, 1))) && $.b($.ne(estado, "TOCANDO")))) {
      if (($.b($.ne($.get(arma_otra, 0), n_)) || $.b($.gt($.sub(ahora, $.get(arma_otra, 2)), 0.15)))) {
        $.set_(arma_otra, $.sl(null, null, null), [n_, ahora, ahora]);
      }
      $.set_(arma_otra, 2, ahora);
      if ($.b($.lt($.sub(ahora, $.get(arma_otra, 1)), 0.1))) {
        n_ = $.get(arma_va, 0);
      }
    }
    if ((n_ != null)) {
      $t490 = $.arr([n_, $.add(ahora, 0.16)], 2); $.set_(arma_va, 0, $t490[0]); $.set_(arma_va, 1, $t490[1]);
    }
    if ($.b($.eq(n_, "ever"))) {
      v_ = se_ve(n_);
      viene_ = $.lt($.sub($.get(v_, "d"), $.max($.get($.get(arma_voz, "never"), "u"), $.get($.get(arma_voz, "over"), "u"))), 0.25);
      dice(n_, 3, (($.b(viene_) || ($.b($.eq(estado, "TOCANDO")) && $.any((function* () { for (const e_ of $.iter(NOTAS)) { yield $.and($.in_($.get(e_, "gesto"), ["never", "over"]), () => $.lt($.abs($.sub($.get(e_, "t"), tc)), 0.5));} })()))) ? 0.55 : 0.4), ($.b($.lt($.sub(ahora, $.get(abre_sono, "t")), 0.6)) ? $.get(abre_sono, "tiros") : []));
    }
    if ($.in_(n_, ["never", "over"])) {
      if (($.b($.eq(n_, "never")) && $.b($.eq($.get(pulgar_nv, 1), ahora)))) {
        $.set_($.get(arma_voz, "never"), "u", (-9.0));
      }
      $t491 = $.arr([se_ve(n_), $.get(arma_voz, ($.b($.eq(n_, "never")) ? "over" : "never"))], 2); v_ = $t491[0]; otra_ = $t491[1];
      falta_ = 0.06;
      if (($.b($.eq(n_, "never")) && $.b($.lt($.sub($.get(v_, "d"), $.get(otra_, "u")), 0.2)))) {
        falta_ = 0.4;
      } else if (($.b($.eq(estado, "TOCANDO")) && $.any((function* () { for (const e_ of $.iter(NOTAS)) { yield $.and($.in_($.get(e_, "gesto"), $M_daft_td.ARMADAS), () => $.and($.ne($.get(e_, "gesto"), n_), () => $.lt($.abs($.sub($.get(e_, "t"), tc)), 0.5)));} })()))) {
        falta_ = 0.25;
      }
      if (($.b($.eq(estado, "TOCANDO")) && $.any((function* () { for (const e_ of $.iter(NOTAS)) { yield $.and($.eq($.get(e_, "gesto"), "more than"), () => $.lt($.abs($.sub($.get(e_, "t"), tc)), 0.7));} })()))) {
        $.set_(v_, "s", true);
      }
      corta_ = (($.b($.eq(n_, "over")) && $.b($.ne(estado, "TOCANDO")) && $.b($.lt($.sub(ahora, ult_voz.$get($.get(otra_, "clave"), (-9.0))), 0.3))) ? [$.get(otra_, "tiro")] : []);
      if ($.b($.lt($.sub(ahora, $.get(abre_sono, "t")), 0.45))) {
        corta_ = $.iadd(corta_, $.get(abre_sono, "tiros"));
      }
      dice(n_, 2, falta_, corta_);
    }
    l_ = lec.$get("R");
    if (((l_ != null) && $.b($.eq($.get(l_, "t"), ahora)))) {
      cr_ = cara_de("R");
      if ($.b($.get(after_ya, "va"))) {
        $t492 = $.arr([se_ve("after"), $.min(NOTAS, new $.KW({"key": ((e_) => ($.abs($.sub($.get(e_, "t"), tc))))}))], 2); v_ = $t492[0]; toca_ = $t492[1];
        $t493 = $.arr([lec.$get("L"), false], 2); z_ = $t493[0]; tarde_ = $t493[1];
        if (($.b($.eq(estado, "TOCANDO")) && $.b($.lt($.abs($.sub($.get(toca_, "t"), tc)), 0.5)) && $.in_($.get(toca_, "gesto"), $M_daft_td.ARMADAS) && $.b($.ne($.get(toca_, "gesto"), "after")))) {
          tarde_ = $.and($.eq($.get(toca_, "gesto"), "work is"), () => $.and($.gt($.sub(ahora, ult_voz.$get($.get(v_, "clave"), (-9.0))), 1.5), () => $.and((z_ != null), () => $.and($.lt($.sub(ahora, $.get(z_, "t")), 0.1), () => $.eq($.get($.get(z_, "ded"), $.sl(1, null, null)), "....")))));
          if (!$.b(tarde_)) {
            $.set_(v_, "s", true);
          }
        }
        if (((z_ != null) && $.b($.lt($.sub(ahora, $.get(z_, "t")), 0.1)) && $.b($.eq($.get($.get(z_, "ded"), $.sl(1, null, null)), "I...")) && $.b($.gt(cara_de("L"), 0.2)))) {
          $.set_(v_, "s", true);
        }
        if (($.b($.lt(cr_, 0.42)) && $.b(($.b(tarde_) ? $.ge($.get(after_ya, "n"), 4) : $.or($.ge($.get(after_ya, "n"), 2), () => $.and($.gt($.get(after_ya, "sale"), 0.62), () => $.lt($.abs(cr_), 0.3))))))) {
          dice("after", 1, 0.0);
        }
      } else if (($.b($.eq($.get(l_, "cara"), "dorso")) && $.b($.eq($.get($.get(l_, "ded"), $.sl(1, null, null)), "I...")) && !$.b($.get(l_, "pulgar")) && $.b($.lt(cr_, (-0.22))))) {
        se_ve("hour");
        dice("hour", 3, 0.12);
      }
    }
    i_ = lec.$get("L");
    if (((i_ != null) && $.b($.eq($.get(i_, "t"), ahora)))) {
      $t494 = $.arr([cara_de("L"), $.and((l_ != null), () => $.and($.lt($.sub(ahora, $.get(l_, "t")), 0.25), () => $.eq($.get($.get(l_, "ded"), $.sl(1, null, null)), "....")))], 2); ci_ = $t494[0]; r_ok = $t494[1];
      if (($.b($.eq($.get($.get(i_, "ded"), $.sl(1, null, null)), "I...")) && $.b($.gt(ci_, 0.2)) && $.b(r_ok) && $.b($.get(l_, "pulgar")) && $.b($.lt($.abs(cara_de("R")), 0.5)))) {
        se_ve("work is");
        dice("work is", 3, 0.12, ($.b($.lt($.sub(ahora, $.get(work_sono, "t")), 0.5)) ? [$.get(work_sono, "tiro")] : []));
      }
      if ($.b($.eq($.get($.get(i_, "ded"), $.sl(1, null, null)), "...."))) {
        if ($.b($.gt(ci_, 0.25))) {
          $.set_(izq_palma, 0, ahora);
        } else if (($.b($.lt(ci_, (-0.25))) && !$.b($.get(i_, "pulgar")) && $.b(r_ok) && !$.b($.get(l_, "pulgar")) && $.b($.gt(cara_de("R"), 0.1)))) {
          v_ = se_ve("more than");
          if ((($.b($.eq($.get(v_, "n"), 1)) && $.b($.gt($.sub(ahora, $.get(izq_palma, 0)), 1.0))) || ($.b($.eq(estado, "TOCANDO")) && $.any((function* () { let $t495; for (const e_ of $.iter(NOTAS)) { yield $.and($.in_($.get(e_, "gesto"), $M_daft_td.ARMADAS), () => ($.b($.lt((-0.4), ($t495 = $.sub($.get(e_, "t"), tc)))) && $.b($.lt($t495, 1.2))));} })())))) {
            $.set_(v_, "s", true);
          }
          dice("more than", 4, 0.25);
        }
      }
    }
    l_ = lec.$get("R");
    if (((l_ != null) && $.b($.eq($.get(l_, "t"), ahora)))) {
      if (($.b($.eq($.get(l_, "cara"), "dorso")) && $.b($.ne($.get($.get(l_, "ded"), 1), ".")) && $.b($.eq($.get($.get(l_, "ded"), $.sl(2, null, null)), "...")))) {
        if (!$.b($.get(our_voz, "arriba"))) {
          our_voz.$update(new $.KW({"arriba": true, "d": ahora}));
        }
        our_voz.$update(new $.KW({"u": ahora, "n": 0}));
      } else if (($.b($.get(our_voz, "arriba")) && $.b($.gt($.sub(ahora, $.get(our_voz, "u")), 0.8)))) {
        $.set_(our_voz, "arriba", false);
      } else if ($.b($.get(our_voz, "arriba"))) {
        if (($.b($.gt(cara_de("R"), 0.3)) && $.b($.ge($.sub($.get(our_voz, "u"), $.get(our_voz, "d")), 0.1)) && !$.b($.get(tras_our, 0)))) {
          $.set_(tras_our, $.sl(null, null, null), [true, ahora]);
        }
        if (($.b($.eq($.get(l_, "cara"), "dorso")) && $.b($.eq($.get($.get(l_, "ded"), $.sl(1, null, null)), "....")) && !$.b($.get(l_, "pulgar")) && $.b($.lt(cara_de("R"), (-0.22))))) {
          $t496 = our_voz; $t497 = "n"; $.set_($t496, $t497, $.iadd($.get($t496, $t497), 1));
          if ($.b($.eq($.get(our_voz, "n"), 1))) {
            $.set_(our_voz, "b", ahora);
          }
          if (($.b($.ge($.get(our_voz, "n"), 3)) && $.b($.ge($.sub(ahora, $.get(our_voz, "b")), 0.09)))) {
            $.set_(our_voz, "arriba", false);
            $.set_(tras_our, $.sl(null, null, null), [true, ahora]);
            arr_ = MUES.$get($.get(our_voz, "clave"));
            toca_ = $.min(NOTAS, new $.KW({"key": ((e_) => ($.abs($.sub($.get(e_, "t"), tc))))}));
            if (((arr_ != null) && $.b($.ge($.sub($.get(our_voz, "u"), $.get(our_voz, "d")), 0.15)) && $.b($.lt(ult_voz.$get($.get(our_voz, "clave"), (-9.0)), $.sub($.get(our_voz, "b"), 0.35))) && !($.b($.eq(estado, "TOCANDO")) && $.b($.eq($.get(toca_, "gesto"), "after")) && $.b($.lt($.abs($.sub($.get(toca_, "t"), tc)), 0.5))))) {
              $.set_(ult_voz, $.get(our_voz, "clave"), ahora);
              if ($.b(en_rapida())) {
                dice_rapida(((e) => ($.eq($.get(e, "gesto"), "our"))));
              } else {
                $.set_(our_voz, "tiro", audio.disparar(arr_));
                registro($.mod("VOZ     our       %7.3f", tc));
              }
            }
          }
        } else {
          $.set_(our_voz, "n", 0);
        }
      }
    }
    if (($.b(CAL_MP) && $.b($.lt($.get(mpc, "i"), $.len($.get(mpc, "pasos")))))) {
      if (($.b($.eq($.get(mpc, "fase"), "prepara")) && $.b($.ge($.sub(ahora, $.get(mpc, "t")), MPC_PREPARA)))) {
        mpc.$update(new $.KW({"fase": "graba", "t": ahora, "X": []}));
      } else if (($.b($.eq($.get(mpc, "fase"), "graba")) && $.b($.ge($.sub(ahora, $.get(mpc, "t")), MPC_GRABA)))) {
        $t498 = $.arr($.get($.get(mpc, "pasos"), $.get(mpc, "i")), 2); lado_k = $t498[0]; que_k = $t498[1];
        ab_k = $.get(mpc, "datos").$get([lado_k, "abierta"], []);
        cambio_ = $.f(function cambio_$(A_, B_) {
          let c_, k_, m_a, m_b, nom, $t500;
          c_ = 0.0;
          for (const $t499 of $.iter($M_daft_td.MEDIDAS_MP.$items())) {
            $t500 = $.arr($t499, 2); nom = $t500[0]; k_ = $t500[1];
            m_a = $np.mean((() => { const $r = []; for (const r of $.iter(A_)) { $r.push($np.mean((() => { const $r = []; for (const f of $.iter($.get($M_daft_td.FINGERS, $.sl(1, null, null)))) { $r.push($.get($.get(r, f), k_));} return $r; })()));} return $r; })());
            m_b = $np.mean((() => { const $r = []; for (const r of $.iter(B_)) { $r.push($np.mean((() => { const $r = []; for (const f of $.iter($.get($M_daft_td.FINGERS, $.sl(1, null, null)))) { $r.push($.get($.get(r, f), k_));} return $r; })()));} return $r; })());
            c_ = $.max(c_, $.div($.sub(m_a, m_b), $.sub($.get($.get($M_daft_td.RANGO_MP, nom), 1), $.get($.get($M_daft_td.RANGO_MP, nom), 0))));
          }
          return c_;
        }, ["A_", "B_"]);
        if (($.len($.get(mpc, "X")) < 10)) {
          $.set_(mpc, "msj", "could not see that hand well, try again");
        } else if (($.b($.eq(que_k, "abierta")) && $.b($.lt($np.mean((() => { const $r = []; for (const r of $.iter($.get(mpc, "X"))) { $r.push($np.mean((() => { const $r = []; for (const f of $.iter($.get($M_daft_td.FINGERS, $.sl(1, null, null)))) { $r.push($.get($.get(r, f), 2));} return $r; })()));} return $r; })()), 1.05)))) {
          $.set_(mpc, "msj", $.mod("that hand looks closed: OPEN the %s hand ON SCREEN", ($.b($.eq(lado_k, "L")) ? "LEFT" : "RIGHT")));
        } else if (($.b($.eq(que_k, "puno")) && $.b(ab_k) && $.b($.lt(cambio_(ab_k, $.get(mpc, "X")), 0.12)))) {
          $.set_(mpc, "msj", $.mod("that hand did not change: CLOSE the %s hand ON SCREEN", ($.b($.eq(lado_k, "L")) ? "LEFT" : "RIGHT")));
          $t501 = mpc; $t502 = "i"; $.set_($t501, $t502, $.isub($.get($t501, $t502), 1));
          $.get(mpc, "datos").$pop([lado_k, "abierta"], null);
        } else {
          $.set_($.get(mpc, "datos"), $.get($.get(mpc, "pasos"), $.get(mpc, "i")), $.list($.get(mpc, "X")));
          $t503 = mpc; $t504 = "i"; $.set_($t503, $t504, $.iadd($.get($t503, $t504), 1));
          $.set_(mpc, "msj", "");
          if ($.b($.ge($.get(mpc, "i"), $.len($.get(mpc, "pasos"))))) {
            nuevos = mpc_umbrales();
            umbral_mp.$update(nuevos);
            fh = $.entra($.open($M_daft_td.UMBRALES_MP, "w"));
            $json.dump(umbral_mp, fh, new $.KW({"indent": 1}));
            $.print($.mod("dedos: calibrados %d dedos, guardado en %s", [$.len(nuevos), $M_daft_td.UMBRALES_MP]));
            for (const $t505 of $.iter($.sorted(nuevos.$items()))) {
              $t506 = $.arr($t505, 2); k_ = $t506[0]; $t507 = $.arr($t506[1], 3); su_ = $t507[0]; ba_ = $t507[1]; me_ = $t507[2];
              $.print($.mod("   %-10s %-8s sube %.2f  baja %.2f", [k_, me_, su_, ba_]));
            }
          }
        }
        mpc.$update(new $.KW({"fase": "prepara", "t": ahora, "X": []}));
      }
    }
    $t508 = $.arr([poses, $.add(i_lectura, 1)], 2); ult_poses = $t508[0]; i_lectura = $t508[1];
    if (($.b($.eq(estado, "ESPERA")) && !$.b(CAL_MP))) {
      if (($.get(menu_t, 0) == null)) {
        $.set_(menu_t, 0, $.add($.add(ahora, CHANGUI), ($.b($.get(intro, "va")) ? $.max(0.0, $.sub($.get(FOCO_T, (-1)), audio.t)) : 0.0)));
      }
      if (($.b(NUEVAS) && $.b($.ge(ahora, $.get(menu_t, 0))))) {
        for (const $t509 of $.iter([["L", "WORK"], ["R", "HARDER"]])) {
          $t510 = $.arr($t509, 2); L_ = $t510[0]; m_ = $t510[1];
          if (($.b($.eq($.get(poses.$get(L_, ""), $.sl(1, 5, null)), "I...")) && $.b($.eq($.get(poses.$get(($.b($.eq(L_, "L")) ? "R" : "L"), "....."), $.sl(1, 5, null)), "....")))) {
            modo = m_;
          }
        }
      }
      dos_punos = $.and($.eq($.len(poses), 2), () => $.all((function* () { for (const L of $.iter(["R", "L"])) { yield $.eq($.get(poses.$get(L, ""), $.sl(1, 5, null)), "....");} })()));
      punos_desde = ($.b(dos_punos) ? ahora : null);
      $M_daft_td.DIAG.$append([$.round(ahora, 3), $.dict(poses), (() => { const $r = $.D(); for (const L_ of $.iter(["R", "L"])) { $r.set(L_, [$.len($.get(mov, L_)), $.bool($M_daft_td.sacudida($.get(mov, L_), ahora)), (() => { const $r = []; for (const [t_, y_] of $.iter($.get(mov, L_))) { if (!$.b($.le($.sub(ahora, t_), 1.2))) continue; $r.push($.round(y_, 2));} return $r; })()]);} return $r; })()]);
      if (($.b(dos_punos) && $.b($.ge(ahora, $.add($.get(menu_t, 0), 0.8))) && $.all((function* () { for (const L of $.iter(["R", "L"])) { yield $M_daft_td.sacudida((() => { const $r = []; for (const m_ of $.iter($.get(mov, L))) { if (!$.b($.ge($.get(m_, 0), $.add($.get(menu_t, 0), 0.5)))) continue; $r.push(m_);} return $r; })(), ahora);} })()))) {
        $t511 = $.arr(["TOCANDO", a.vidas, 0, 0], 4); estado = $t511[0]; vidas = $t511[1]; aciertos = $t511[2]; fallos = $t511[3];
        audio.loop = null;
        if ((a.desde != null)) {
          audio.ir_a(a.desde);
        } else if ($.b(NUEVAS)) {
          audio.ir_a($.add($.sub($M_daft_td.ENTRADA, $.mod($.sub($M_daft_td.ENTRADA, audio.t), $M_daft_td.COMPAS)), audio.lat));
        }
        sigue.$clear();
        hecha.$clear();
        if ($.b(NUEVAS)) {
          registro($.mod("---- empieza (retardo %.3f)", nudge));
        }
        arranca = audio.t;
        i_ev = $.next((function* () { for (const [k, e] of $.iter($.enumerate(NOTAS))) { if (!$.b($.ge($.get(e, "t"), arranca))) continue; yield k;} })(), 0);
        usados.$clear();
        for (const $t512 of $.iter(["R", "L"])) {
          L = $t512;
          $.get(hist, L).$clear();
          $t513 = $.arr(["", null], 2); $.set_(confirmada, L, $t513[0]); $.set_(sost, L, $t513[1]);
          $.get(mov, L).$clear();
        }
      }
    } else if ($.b($.eq(estado, "TOCANDO"))) {
      penalizar = $.f(function penalizar$(texto) {
        let $t514;
        fallos = $.iadd(fallos, 1);
        tot_mal = $.iadd(tot_mal, 1);
        $t514 = $.arr([ahora, texto], 2); ultimo_fallo = $t514[0]; motivo = $t514[1];
        if ((!$.b(a.sin_perder) && !($.b(NUEVAS) && $.b($.eq(modo, "WORK"))))) {
          vidas = $.isub(vidas, 1);
        }
        if (($.b($.le(vidas, 0)) && !$.b(a.sin_perder))) {
          estado = "MUERTE";
          audio.gain = 0.0;
          audio.disparar(MUERTE_S);
          muerte_hasta = $.add(ahora, 1.8);
          return true;
        }
        audio.disparar(TROPIEZO_S);
        return false;
      }, ["texto"]);
      if ($.b(NUEVAS)) {
        juzgar(penalizar, nuevas, rapida);
        nuevas = [];
      }
      for (const $t515 of $.iter(nuevas)) {
        $t516 = $.arr($t515, 3); lado_n = $t516[0]; pose_n = $t516[1]; t_n = $t516[2];
        r = rafaga.$get(lado_n);
        if (((r == null) || $.b($.gt(t_n, $.get(r, "hasta"))))) {
          r = $.D([["t0", t_n], ["hasta", $.add(t_n, $M_daft_td.SEPARACION_MINIMA)], ["ok", false]]);
          $.set_(rafaga, lado_n, r);
        }
        if ($.b($.get(r, "ok"))) {
          continue;
        }
        k = $.next((function* () { for (const [k, e] of $.iter($.enumerate(NOTAS))) { if (!(!$.in_(k, usados) && $.b($.eq($.get(e, "lado"), lado_n)) && $.b($.le($.abs($.sub($.get(e, "t"), $.get(r, "t0"))), a.tol)) && $.b($M_daft_td.coincide($M_daft_td.clave($.get(e, "dedos"), $.get(e, "cara"), a.pov), pose_n, MASC.$get([$.get(e, "cara"), $.get(e, "lado")]))))) continue; yield k;} })(), null);
        if ((k != null)) {
          usados.$add(k);
          aciertos = $.iadd(aciertos, 1);
          tot_ok = $.iadd(tot_ok, 1);
          $.set_(r, "ok", true);
          if ($.b(a.espiar)) {
            desfases.$append($.sub($.get($.get(NOTAS, k), "t"), $.get(r, "t0")));
            anotar($.mod("OK   %6.2f %s %s  dt %+.2f", [$.get(r, "t0"), lado_n, pose_n, $.sub($.get($.get(NOTAS, k), "t"), $.get(r, "t0"))]));
          }
        } else {
          $.set_(r, "ultima", pose_n);
        }
      }
      for (const $t517 of $.iter(["R", "L"])) {
        lado_n = $t517;
        r = rafaga.$get(lado_n);
        if (((r == null) || $.b($.le(tc, $.get(r, "hasta"))))) {
          continue;
        }
        $.set_(rafaga, lado_n, null);
        if (($.b($.get(r, "ok")) || $.b(a.tolera_ruido))) {
          continue;
        }
        if ($.b(a.espiar)) {
          pose_n = r.$get("ultima", "?");
          t_n = $.get(r, "t0");
          ig = $.min((function* () { for (const e of $.iter(NOTAS)) { if (!($.b($.eq($.get(e, "lado"), lado_n)) && $.b($M_daft_td.coincide($M_daft_td.clave($.get(e, "dedos"), $.get(e, "cara"), a.pov), pose_n, MASC.$get([$.get(e, "cara"), $.get(e, "lado")]))))) continue; yield e;} })(), new $.KW({"key": ((e) => ($.abs($.sub($.get(e, "t"), t_n)))), "default": null}));
          if ((ig != null)) {
            desfases.$append($.sub($.get(ig, "t"), t_n));
            anotar($.mod("MAL  %6.2f %s %-8s  la misma pose esta en %6.2f  dt %+6.2f s  -> SOLO EL TIEMPO (tol %.2f)", [t_n, lado_n, pose_n, $.get(ig, "t"), $.sub($.get(ig, "t"), t_n), a.tol]));
          } else {
            c = $.min((function* () { for (const e of $.iter(NOTAS)) { if (!$.b($.eq($.get(e, "lado"), lado_n))) continue; yield e;} })(), new $.KW({"key": ((e) => ($.abs($.sub($.get(e, "t"), t_n)))), "default": null}));
            ck = ($.b(c) ? $M_daft_td.clave($.get(c, "dedos"), $.get(c, "cara"), a.pov) : "?");
            anotar($.mod("MAL  %6.2f %s toque %-8s | cerca %6.2f pide %-8s  dt %+6.2f s  -> %s", [t_n, lado_n, pose_n, ($.b(c) ? $.get(c, "t") : 0), ck, ($.b(c) ? $.sub($.get(c, "t"), t_n) : 0), ($.b($.eq($.get(ck, $.sl(null, 5, null)), $.get(pose_n, $.sl(null, 5, null)))) ? "la cara" : ($.b($.eq($.get(ck, $.sl((-1), null, null)), $.get(pose_n, $.sl((-1), null, null)))) ? "los dedos" : "dedos y cara"))]));
          }
        }
        if ($.b(penalizar("EXTRA"))) {
          break;
        }
      }
      while ((!$.b(NUEVAS) && $.b($.eq(estado, "TOCANDO")) && $.b($.lt(i_ev, $.len(NOTAS))) && $.b($.gt(tc, $.add($.get($.get(NOTAS, i_ev), "t"), a.tol))))) {
        if ((!$.in_(i_ev, usados) && $.b(penalizar("MISSED")))) {
          i_ev = $.iadd(i_ev, 1);
          break;
        }
        i_ev = $.iadd(i_ev, 1);
      }
      if (($.b($.eq(estado, "TOCANDO")) && (($.b($.ge(i_ev, $.len(NOTAS))) && (!$.b(NUEVAS) || $.b($.gt(tc, $.add($.get($.get(NOTAS, (-1)), "t"), 1.6))))) || $.b($.ge(audio.pos, $.sub(audio.n, 2)))))) {
        estado = "FIN";
        fin_hasta = $.add(ahora, 4.0);
      }
    } else if ($.b($.eq(estado, "MUERTE"))) {
      if ($.b($.ge(ahora, muerte_hasta))) {
        a_espera();
      }
    } else if ($.b($.eq(estado, "FIN"))) {
      if ($.b($.ge(ahora, fin_hasta))) {
        a_espera();
      }
    }
    salida = estado;
    for (const $t518 of $.iter(teclas)) {
      k = $t518;
      if (($.b(CAL_MP) && $.b($.eq(k, $.ord("r"))))) {
        mpc.$update(new $.KW({"i": 0, "fase": "prepara", "t": ahora, "X": [], "datos": $.D([]), "msj": ""}));
        continue;
      }
      if ($.b($.eq(k, $.ord("r")))) {
        a_espera();
      }
      if (($.in_(k, [$.ord("i"), $.ord("l")]) && (PLACA != null))) {
        a_espera();
        audio.ir_a(0.0);
        intro.$update(new $.KW({"va": true, "u": 0.0}));
        $.set_(menu_t, 0, $.add($.add(ahora, $.get(FOCO_T, (-1))), CHANGUI));
      }
      if (($.in_(k, [$.ord("w"), $.ord("h")]) && $.b($.eq(estado, "ESPERA")))) {
        modo = ($.b($.eq(k, $.ord("w"))) ? "WORK" : "HARDER");
      }
      if ($.b($.eq(k, $.ord("n")))) {
        crudo = !$.b(crudo);
      }
      if ($.b($.eq(k, $.ord("p")))) {
        a.sin_perder = !$.b(a.sin_perder);
      }
      if ($.b($.eq(k, $.ord("[")))) {
        nudge = $.isub(nudge, 0.01);
      }
      if ($.b($.eq(k, $.ord("]")))) {
        nudge = $.iadd(nudge, 0.01);
      }
    }
  }
}, ["argv"]);

export { $M_poses_live as poses_live, $M_dedos_mp as dedos_mp, $M_juego as juego, $M_manos3d as manos3d, $M_look_td as look_td, $M_rapido as rapido, $M_daft_td as daft_td };