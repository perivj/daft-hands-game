// py.js - lo que Python y numpy le dan al juego, en JavaScript. Lo usa motor.js, que sale solo de los .py (py2js.py).
export const $ = {};
$.ELLIPSIS = { e: 1 };
export class KW { constructor(o) { Object.assign(this, o); } }
$.KW = KW;
const kwde = (a) => (a.length && a[a.length - 1] instanceof KW ? a.pop() : {});

// ------------------------------------------------------------------ arreglos (numpy)
const TA = { f8: Float64Array, f4: Float32Array, i4: Int32Array, i8: Float64Array, u1: Uint8Array, i1: Int8Array, b: Uint8Array };
const FLOT = { f8: 1, f4: 1 };
const nom = (d) => (d == null ? 'f8' : typeof d === 'string' ? ({ float32: 'f4', float64: 'f8', int32: 'i4', uint8: 'u1' })[d] || d : d.dt || (d === $.float ? 'f8' : d === $.int ? 'i8' : d === $.bool ? 'b' : 'f8'));
const prod = (s) => { let p = 1; for (let i = 0; i < s.length; i++) p *= s[i]; return p; };
const pasos = (s) => { const r = new Array(s.length); let p = 1; for (let i = s.length - 1; i >= 0; i--) { r[i] = p; p *= s[i]; } return r; };
const listin = (n, m) => n - m;

export class ND {
  constructor(d, shape, dt, st, o) { this.d = d; this.shape = shape; this.dtype = dt; this.st = st || pasos(shape); this.o = o || 0; }
  get ndim() { return this.shape.length; }
  get size() { return prod(this.shape); }
  get T() { return new ND(this.d, [...this.shape].reverse(), this.dtype, [...this.st].reverse(), this.o); }
  get flags() { return { c_contiguous: this.cont() }; }
  get ctypes() { return { data: $ctypes.dir(this) }; }
  cont() { let p = 1; for (let i = this.shape.length - 1; i >= 0; i--) { if (this.shape[i] !== 1 && this.st[i] !== p) return false; p *= this.shape[i]; } return true; }
  // los datos seguidos (sin copiar si ya lo estan)
  sec() { if (this.cont()) { const n = this.size; return this.o === 0 && this.d.length === n ? this.d : this.d.subarray(this.o, this.o + n); } return copia(this).d; }
  *[Symbol.iterator]() { const n = this.shape[0]; if (this.shape.length === 1) { const b = this.dtype === 'b'; for (let i = 0; i < n; i++) { const v = this.d[this.o + i * this.st[0]]; yield b ? !!v : v; } } else for (let i = 0; i < n; i++) yield new ND(this.d, this.shape.slice(1), this.dtype, this.st.slice(1), this.o + i * this.st[0]); }
  get length() { return this.shape[0]; }
}
const nuevo = (shape, dt) => new ND(new TA[dt](prod(shape)), shape, dt);
function recorre(a, f) {              // f(valor) en orden C
  const s = a.shape, n = s.length, d = a.d;
  if (n === 0) { f(d[a.o]); return; }
  if (n === 1) { let p = a.o; const t = a.st[0]; for (let i = 0; i < s[0]; i++, p += t) f(d[p]); return; }
  if (n === 2) { for (let i = 0; i < s[0]; i++) { let p = a.o + i * a.st[0]; const t = a.st[1]; for (let j = 0; j < s[1]; j++, p += t) f(d[p]); } return; }
  for (let i = 0; i < s[0]; i++) recorre(new ND(d, s.slice(1), a.dtype, a.st.slice(1), a.o + i * a.st[0]), f);
}
function copia(a, dt) {
  dt = dt || a.dtype; const r = nuevo([...a.shape], dt), d = r.d;
  if (a.cont()) { const n = r.d.length; if (dt === 'b' && a.dtype !== 'b') { for (let i = 0; i < n; i++) d[i] = a.d[a.o + i] ? 1 : 0; } else if (dt === 'i8' && FLOT[a.dtype]) { for (let i = 0; i < n; i++) d[i] = Math.trunc(a.d[a.o + i]); } else d.set(a.o === 0 && a.d.length === n ? a.d : a.d.subarray(a.o, a.o + n)); return r; }
  let i = 0; if (dt === 'i8' && FLOT[a.dtype]) recorre(a, (v) => { d[i++] = Math.trunc(v); }); else recorre(a, (v) => { d[i++] = v; }); return r;
}
function formaDe(x) { if (x instanceof ND) return [...x.shape]; if (Array.isArray(x)) return x.length ? [x.length, ...formaDe(x[0])] : [0]; return []; }
function llena(x, d, p) { if (x instanceof ND) { recorre(x, (v) => { d[p++] = v; }); return p; } if (Array.isArray(x)) { for (let i = 0; i < x.length; i++) p = llena(x[i], d, p); return p; } d[p] = x === true ? 1 : x === false ? 0 : x; return p + 1; }
function tipoDe(x) { if (x instanceof ND) return x.dtype; if (Array.isArray(x)) { let t = null; for (const v of x) { const q = tipoDe(v); if (t === null) t = q; else if (t !== q) t = FLOT[t] || FLOT[q] ? 'f8' : 'i8'; if (t === 'f8') break; } return t || 'f8'; } return typeof x === 'boolean' ? 'b' : Number.isInteger(x) ? 'i8' : 'f8'; }
function arr(x, dt, cop) {
  if (x instanceof ND) return dt && dt !== x.dtype ? copia(x, dt) : cop ? copia(x) : x;
  if (x != null && typeof x === 'object' && !Array.isArray(x)) x = [...$.iter(x)];
  const s = formaDe(x), t = dt || tipoDe(x), r = nuevo(s, t);
  if (t === 'i8' || t === 'i4') { const q = new Float64Array(r.d.length); llena(x, q, 0); for (let i = 0; i < q.length; i++) r.d[i] = Math.trunc(q[i]); } else llena(x, r.d, 0);
  return r;
}
const esn = (x) => typeof x === 'number' || typeof x === 'boolean';
const junta = (a, b) => { if (a === b) return a; const n = Math.max(a.length, b.length), r = new Array(n); for (let i = 0; i < n; i++) { const x = a[a.length - n + i] ?? 1, y = b[b.length - n + i] ?? 1; if (x !== y && x !== 1 && y !== 1) throw new Error('formas ' + a + ' y ' + b); r[i] = x === 1 ? y : x; } return r; };
const estira = (a, s) => { const n = s.length, k = n - a.shape.length, st = new Array(n); for (let i = 0; i < n; i++) st[i] = i < k || a.shape[i - k] === 1 ? 0 : a.st[i - k]; return st; };
const pf = (a, b, div) => { if (a === 'f8' || b === 'f8') return 'f8'; if (a === 'f4' || b === 'f4') return (a === 'i8' || b === 'i8' || a === 'i4' || b === 'i4') ? 'f8' : 'f4'; if (div) return 'f8'; if (a === b) return a === 'b' ? 'i8' : a; return a === 'b' ? b : b === 'b' ? a : 'i8'; };
function bin(a, b, f, dt, sal) {      // elemento a elemento, con las reglas de numpy
  const an = esn(a), bn = esn(b);
  if (!an && !(a instanceof ND)) a = arr(a); if (!bn && !(b instanceof ND)) b = arr(b);
  if (!an && !bn && a.shape.length === 0) return bin(+a.d[a.o], b, f, dt, sal); if (!an && !bn && b.shape.length === 0) return bin(a, +b.d[b.o], f, dt, sal);
  const s = an ? b.shape : bn ? a.shape : junta(a.shape, b.shape);
  const r = sal || nuevo([...s], dt), d = r.d;
  if (s.length === 0) { d[r.o] = f(an ? +a : a.d[a.o], bn ? +b : b.d[b.o]); return r; }
  const ri = r.cont();
  if (ri && (an || (a.cont() && a.shape.length === s.length && prod(a.shape) === prod(s))) && (bn || (b.cont() && b.shape.length === s.length && prod(b.shape) === prod(s)))) {
    const n = prod(s), o = r.o;
    if (an) { const x = +a, bd = b.d, bo = b.o; for (let i = 0; i < n; i++) d[o + i] = f(x, bd[bo + i]); } else if (bn) { const y = +b, ad = a.d, ao = a.o; for (let i = 0; i < n; i++) d[o + i] = f(ad[ao + i], y); } else { const ad = a.d, ao = a.o, bd = b.d, bo = b.o; for (let i = 0; i < n; i++) d[o + i] = f(ad[ao + i], bd[bo + i]); }
    return r;
  }
  const as = an ? null : estira(a, s), bs = bn ? null : estira(b, s), rs = r.st, n = s.length, x = +a, y = +b;
  const va = (k, ao, bo, ro) => { const m = s[k], ta = an ? 0 : as[k], tb = bn ? 0 : bs[k], tr = rs[k]; if (k === n - 1) { for (let i = 0; i < m; i++, ao += ta, bo += tb, ro += tr) d[ro] = f(an ? x : a.d[ao], bn ? y : b.d[bo]); } else for (let i = 0; i < m; i++, ao += ta, bo += tb, ro += tr) va(k + 1, ao, bo, ro); };
  va(0, an ? 0 : a.o, bn ? 0 : b.o, r.o); return r;
}
// una version de bin y de uno por operacion, con la cuenta escrita adentro del bucle
const hazBin = (e) => new Function('ND', 'arr', 'esn', 'junta', 'prod', 'nuevo', 'estira', `const f = (x, y) => (${e}); return function b(a, b_, dt, sal) {
  let b = b_; const an = esn(a), bn = esn(b); if (!an && !(a instanceof ND)) a = arr(a); if (!bn && !(b instanceof ND)) b = arr(b);
  if (!an && !bn && a.shape.length === 0) a = +a.d[a.o]; else if (!an && !bn && b.shape.length === 0) b = +b.d[b.o];
  const A = typeof a === 'number' || an, B = typeof b === 'number' || bn, s = A ? b.shape : B ? a.shape : junta(a.shape, b.shape), r = sal || nuevo([...s], dt), d = r.d;
  if (s.length === 0) { d[r.o] = f(A ? +a : a.d[a.o], B ? +b : b.d[b.o]); return r; }
  const n = prod(s);
  if (r.cont() && (A || (a.cont() && a.shape.length === s.length && prod(a.shape) === n)) && (B || (b.cont() && b.shape.length === s.length && prod(b.shape) === n))) {
    const o = r.o;
    if (A) { const x = +a, bd = b.d, bo = b.o; for (let i = 0; i < n; i++) { const y = bd[bo + i]; d[o + i] = ${e}; } }
    else if (B) { const y = +b, ad = a.d, ao = a.o; for (let i = 0; i < n; i++) { const x = ad[ao + i]; d[o + i] = ${e}; } }
    else { const ad = a.d, ao = a.o, bd = b.d, bo = b.o; for (let i = 0; i < n; i++) { const x = ad[ao + i], y = bd[bo + i]; d[o + i] = ${e}; } }
    return r;
  }
  const as = A ? null : estira(a, s), bs = B ? null : estira(b, s), rs = r.st, D = s.length, xa = A ? +a : 0, yb = B ? +b : 0, ad = A ? null : a.d, bd = B ? null : b.d;
  const va = (k, ao, bo, ro) => { const m = s[k], ta = A ? 0 : as[k], tb = B ? 0 : bs[k], tr = rs[k]; if (k === D - 1) { for (let i = 0; i < m; i++, ao += ta, bo += tb, ro += tr) { const x = A ? xa : ad[ao], y = B ? yb : bd[bo]; d[ro] = ${e}; } } else for (let i = 0; i < m; i++, ao += ta, bo += tb, ro += tr) va(k + 1, ao, bo, ro); };
  va(0, A ? 0 : a.o, B ? 0 : b.o, r.o); return r; };`)(ND, arr, esn, junta, prod, nuevo, estira);
const OP = { add: hazBin('x + y'), sub: hazBin('x - y'), mul: hazBin('x * y'), div: hazBin('x / y'), y: hazBin('x'), lt: hazBin('x < y ? 1 : 0'), le: hazBin('x <= y ? 1 : 0'), gt: hazBin('x > y ? 1 : 0'), ge: hazBin('x >= y ? 1 : 0'), eq: hazBin('x === y ? 1 : 0'), ne: hazBin('x !== y ? 1 : 0'), min: hazBin('x < y ? x : y'), max: hazBin('x > y ? x : y'), hyp: hazBin('Math.sqrt(x * x + y * y)'), pw2: hazBin('x * x') };
// los valores de v en u (u ya tiene su forma; v se estira)
function pone(u, v) { if (esn(v)) { if (u.cont()) u.d.fill(+v, u.o, u.o + u.size); else OP.y(+v, u, null, u); return; } if (!(v instanceof ND)) v = arr(v); if (v.shape.length === 0) { pone(u, +v.d[v.o]); return; } if (u.cont() && v.cont() && v.size === u.size) { u.d.set(v.o === 0 && v.d.length === u.size ? v.d : v.d.subarray(v.o, v.o + u.size), u.o); return; } OP.y(v, u, null, u); }
const dtd = (x) => (x instanceof ND ? x.dtype : null);
// con un numero suelto manda el tipo del arreglo, como en numpy
const tdos = (a, b, div) => { const x = a instanceof ND ? a.dtype : esn(a) ? null : tipoDe(a), y = b instanceof ND ? b.dtype : esn(b) ? null : tipoDe(b); if (x === null) return FLOT[y] ? y : (div || !Number.isInteger(+a)) ? 'f8' : y === 'b' ? 'i8' : y; if (y === null) return FLOT[x] ? x : (div || !Number.isInteger(+b)) ? 'f8' : x === 'b' ? 'i8' : x; return pf(x, y, div); };
const uno = (a, f, dt) => { if (esn(a)) return f(+a); a = arr(a); const r = nuevo([...a.shape], dt || (FLOT[a.dtype] ? a.dtype : 'f8')); let i = 0; const d = r.d; if (a.cont()) { const n = d.length, x = a.d, o = a.o; for (; i < n; i++) d[i] = f(x[o + i]); } else recorre(a, (v) => { d[i++] = f(v); }); return r; };
const esc = (r) => (r instanceof ND && r.shape.length === 0 ? (r.dtype === 'b' ? !!r.d[r.o] : r.d[r.o]) : r);
const numerico = (x) => x instanceof ND;

// ------------------------------------------------------------------ operadores
const cad = (x) => typeof x === 'string';
$.add = (a, b) => { if (typeof a === 'number' && typeof b === 'number') return a + b; if (cad(a) && cad(b)) return a + b; if (numerico(a) || numerico(b)) return OP.add(a, b, tdos(a, b)); if (Array.isArray(a) && Array.isArray(b)) return a.concat(b); return a + b; };
$.sub = (a, b) => { if (typeof a === 'number' && typeof b === 'number') return a - b; if (a instanceof PS) { const r = new PS(a.fijo); for (const [k, v] of a.m) if (!b.m.has(k)) r.m.set(k, v); return r; } if (numerico(a) || numerico(b)) return OP.sub(a, b, tdos(a, b)); return a - b; };
$.mul = (a, b) => { if (typeof a === 'number' && typeof b === 'number') return a * b; if (numerico(a) || numerico(b)) return OP.mul(a, b, tdos(a, b)); if (cad(a)) return a.repeat(Math.max(0, b)); if (cad(b)) return b.repeat(Math.max(0, a)); if (a && (a.ctipo || a._fields_)) return $ctypes.varias(a, b); if (a && a.sonido) return a.por(b); if (Array.isArray(a)) { let r = []; for (let i = 0; i < b; i++) r = r.concat(a); return r; } if (Array.isArray(b)) return $.mul(b, a); return a * b; };
$.div = (a, b) => { if (numerico(a) || numerico(b)) return OP.div(a, b, tdos(a, b, true)); if (+b === 0) throw $.exc($.ZeroDivisionError, 'division por cero'); return a / b; };
$.fdiv = (a, b) => (numerico(a) || numerico(b) ? bin(a, b, (x, y) => Math.floor(x / y), tdos(a, b)) : Math.floor(a / b));
const mod = (x, y) => { const r = x % y; return r !== 0 && (r < 0) !== (y < 0) ? r + y : r; };
$.mod = (a, b) => (cad(a) ? sprintf(a, b) : numerico(a) || numerico(b) ? bin(a, b, mod, tdos(a, b)) : mod(a, b));
$.pow = (a, b) => (b === 2 && numerico(a) ? OP.pw2(a, 0, a.dtype) : numerico(a) || numerico(b) ? bin(a, b, (x, y) => (y === 2 ? x * x : Math.pow(x, y)), tdos(a, b)) : Math.pow(a, b));
$.neg = (a) => (typeof a === 'number' ? -a : numerico(a) ? uno(a, (x) => -x, a.dtype) : -a);
$.inv = (a) => (numerico(a) ? (a.dtype === 'b' ? uno(a, (x) => (x ? 0 : 1), 'b') : uno(a, (x) => ~x, a.dtype)) : ~a);
$.and_ = (a, b) => { if (a instanceof PS) { const r = new PS(a.fijo); for (const [k, v] of a.m) if (b.m.has(k)) r.m.set(k, v); return r; } if (numerico(a) || numerico(b)) return bin(a, b, (x, y) => x & y, dtd(a) === 'b' || dtd(b) === 'b' ? 'b' : tdos(a, b)); return typeof a === 'boolean' && typeof b === 'boolean' ? a && b : a & b; };
$.or_ = (a, b) => { if (a instanceof PS) { const r = new PS(a.fijo); for (const [k, v] of a.m) r.m.set(k, v); for (const [k, v] of b.m) if (!r.m.has(k)) r.m.set(k, v); return r; } if (numerico(a) || numerico(b)) return bin(a, b, (x, y) => x | y, dtd(a) === 'b' && dtd(b) === 'b' ? 'b' : tdos(a, b)); return typeof a === 'boolean' && typeof b === 'boolean' ? a || b : a | b; };
$.xor = (a, b) => a ^ b; $.shl = (a, b) => a * 2 ** b; $.shr = (a, b) => Math.floor(a / 2 ** b);
$.matmul = (a, b) => {
  a = arr(a); b = arr(b); const dt = pf(a.dtype, b.dtype); const v1 = a.ndim === 1, v2 = b.ndim === 1;
  if (a.ndim > 2 || b.ndim > 2) throw new Error('matmul de mas de dos dimensiones');
  const A = v1 ? new ND(a.d, [1, a.shape[0]], a.dtype, [0, a.st[0]], a.o) : a, B = v2 ? new ND(b.d, [b.shape[0], 1], b.dtype, [b.st[0], 0], b.o) : b;
  const n = A.shape[0], m = A.shape[1], p = B.shape[1]; if (m !== B.shape[0]) throw new Error('matmul ' + a.shape + ' ' + b.shape);
  const r = new TA[dt](n * p), ad = A.d, bd = B.d, a0 = A.st[0], a1 = A.st[1], b0 = B.st[0], b1 = B.st[1];
  for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) { let s = 0, x = A.o + i * a0, y = B.o + j * b1; for (let k = 0; k < m; k++, x += a1, y += b0) s += ad[x] * bd[y]; r[i * p + j] = s; }
  if (v1 && v2) return r[0]; return new ND(r, v1 ? [p] : v2 ? [n] : [n, p], dt);
};
const cmpn = (f, o) => (a, b) => (numerico(a) || numerico(b) ? OP[o](a, b, 'b') : typeof a === 'number' && typeof b === 'number' ? f(a, b) : f(orden(a, b), 0));
$.lt = cmpn((x, y) => x < y, 'lt'); $.le = cmpn((x, y) => x <= y, 'le'); $.gt = cmpn((x, y) => x > y, 'gt'); $.ge = cmpn((x, y) => x >= y, 'ge');
{ const o = { lt: $.lt, le: $.le, gt: $.gt, ge: $.ge }; const sub = (a, b) => { for (const k of a.m.keys()) if (!b.m.has(k)) return false; return true; };
  $.le = (a, b) => (typeof a === 'number' && typeof b === 'number' ? a <= b : a instanceof PS ? sub(a, b) : o.le(a, b)); $.ge = (a, b) => (typeof a === 'number' && typeof b === 'number' ? a >= b : a instanceof PS ? sub(b, a) : o.ge(a, b));
  $.lt = (a, b) => (typeof a === 'number' && typeof b === 'number' ? a < b : a instanceof PS ? sub(a, b) && a.m.size < b.m.size : o.lt(a, b)); $.gt = (a, b) => (typeof a === 'number' && typeof b === 'number' ? a > b : a instanceof PS ? sub(b, a) && a.m.size > b.m.size : o.gt(a, b)); }
function orden(a, b) { if (esn(a) && esn(b)) return a - b; if (cad(a) && cad(b)) return a < b ? -1 : a > b ? 1 : 0; if (Array.isArray(a) && Array.isArray(b)) { for (let i = 0; i < Math.min(a.length, b.length); i++) if (!igual(a[i], b[i])) return orden(a[i], b[i]); return a.length - b.length; } throw $.exc($.TypeError, 'no se pueden ordenar'); }
function igual(a, b) { if (a === b) return true; if (a == null || b == null) return a == null && b == null; if (esn(a) && esn(b)) return +a === +b; if (typeof a !== 'object' || typeof b !== 'object') return false; if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!igual(a[i], b[i])) return false; return true; } if (a instanceof PS) { if (!(b instanceof PS) || a.m.size !== b.m.size) return false; for (const k of a.m.keys()) if (!b.m.has(k)) return false; return true; } if (a instanceof PD) { if (!(b instanceof PD) || a.m.size !== b.m.size) return false; for (const [k, v] of a.m) { const w = b.m.get(k); if (!w || !igual(v[1], w[1])) return false; } return true; } return false; }
$.eq = (a, b) => (numerico(a) || numerico(b) ? (a == null || b == null || cad(a) || cad(b) ? false : OP.eq(a, b, 'b')) : igual(a, b));
$.ne = (a, b) => (numerico(a) || numerico(b) ? (a == null || b == null ? true : OP.ne(a, b, 'b')) : !igual(a, b));
$.b = (x) => { if (typeof x === 'boolean') return x; if (x == null) return false; if (typeof x === 'number') return x !== 0; if (cad(x)) return x.length > 0; if (Array.isArray(x)) return x.length > 0; if (x instanceof PD || x instanceof PS) return x.m.size > 0; if (x instanceof ND) { if (x.size === 1) return !!x.sec()[0]; if (x.size === 0) return false; throw $.exc($.ValueError, 'arreglo como condicion'); } return true; };
$.and = (a, f) => ($.b(a) ? f() : a); $.or = (a, f) => ($.b(a) ? a : f());
for (const o of ['add', 'sub', 'mul', 'div', 'fdiv', 'mod', 'pow', 'matmul', 'and_', 'or_', 'xor', 'shl', 'shr']) $['i' + o] = $[o];
{ const enSi = { add: (x, y) => x + y, sub: (x, y) => x - y, mul: (x, y) => x * y, div: (x, y) => x / y, and_: (x, y) => x & y, or_: (x, y) => x | y };
  for (const o in enSi) { const f = enSi[o], g = $[o]; $['i' + o] = (a, b) => (typeof a === 'number' ? g(a, b) : a instanceof ND ? (OP[o] ? OP[o](a, b, a.dtype, a) : bin(a, b, f, a.dtype, a)) : o === 'add' && Array.isArray(a) ? (a.push(...$.iter(b)), a) : g(a, b)); } }

// ------------------------------------------------------------------ diccionarios y conjuntos
const clave = (k) => { const t = typeof k; if (t === 'string') return k; if (t === 'number') return k; if (t === 'boolean') return k ? 1 : 0; if (k == null) return '\u0001N'; if (Array.isArray(k)) return '\u0001(' + k.map(clave).join('\u0002') + ')'; if (k instanceof PS) return '\u0001{' + [...k.m.keys()].map(String).sort().join('\u0002') + '}'; return k; };
export class PD {
  constructor(p) { this.m = new Map(); if (p) for (const [k, v] of p) this.m.set(clave(k), [k, v]); }
  set(k, v) { const c = clave(k), e = this.m.get(c); if (e) e[1] = v; else this.m.set(c, [k, v]); }
  *[Symbol.iterator]() { for (const e of [...this.m.values()]) yield e[0]; }
  get length() { return this.m.size; }
}
export class PS { constructor(fijo) { this.m = new Map(); this.fijo = !!fijo; } *[Symbol.iterator]() { yield* [...this.m.values()]; } get length() { return this.m.size; } }
$.D = (p) => new PD(p);
$.set = (x) => { const r = new PS(); if (x != null) for (const v of $.iter(x)) r.m.set(clave(v), v); return r; };
$.frozenset = (x) => { const r = $.set(x); r.fijo = true; return r; };
$.items = (d) => (d instanceof PD ? [...d.m.values()].map((e) => [e[0], e[1]]) : Object.entries(d));
$.obj = (d) => { const o = {}; for (const [k, v] of $.items(d)) o[k] = v; return o; };
$.deJson = (x) => (Array.isArray(x) ? x.map($.deJson) : x !== null && typeof x === 'object' ? new PD(Object.entries(x).map(([k, v]) => [k, $.deJson(v)])) : x);
export class Cola extends Array { static get [Symbol.species]() { return Array; } }
$.in_ = (x, c) => { if (c instanceof PD || c instanceof PS) return c.m.has(clave(x)); if (cad(c)) return c.includes(x); if (Array.isArray(c)) { for (let i = 0; i < c.length; i++) if (igual(c[i], x)) return true; return false; } for (const v of $.iter(c)) if (igual(v, x)) return true; return false; };

// ------------------------------------------------------------------ indices
class Tajo { constructor(a, b, c) { this.a = a; this.b = b; this.c = c; } }
$.sl = (a, b, c) => new Tajo(a, b, c);
const tajar = (t, n) => { const p = t.c == null ? 1 : t.c; let a = t.a, b = t.b; if (p > 0) { a = a == null ? 0 : a < 0 ? Math.max(0, a + n) : Math.min(a, n); b = b == null ? n : b < 0 ? Math.max(0, b + n) : Math.min(b, n); return [a, Math.max(0, Math.ceil((b - a) / p)), p]; } a = a == null ? n - 1 : a < 0 ? a + n : Math.min(a, n - 1); b = b == null ? -1 : b < 0 ? Math.max(-1, b + n) : b; return [a, Math.max(0, Math.ceil((b - a) / p)), p]; };
class Ix { constructor(v) { this.v = v; } }
$.ix = (...v) => new Ix(v);
const avanzado = (x) => Array.isArray(x) || x instanceof ND;
function ubicar(a, ix) {              // una vista, o {forma, posiciones} si hay listas o mascaras
  ix = ix instanceof Ix ? ix.v : [ix];
  let n = 0; for (const x of ix) if (x != null && x !== $.ELLIPSIS) n += x instanceof ND && x.dtype === 'b' ? x.ndim : 1;
  const k = ix.findIndex((x) => x === $.ELLIPSIS), r = a.shape.length - n;
  if (k >= 0) ix = [...ix.slice(0, k), ...Array(r).fill(new Tajo()), ...ix.slice(k + 1)]; else if (r > 0) ix = [...ix, ...Array(r).fill(new Tajo())];
  if (!ix.some(avanzado)) {
    const s = [], st = []; let o = a.o, e = 0;
    for (const x of ix) { if (x === null || x === undefined) { s.push(1); st.push(0); continue; } const m = a.shape[e], t = a.st[e]; if (x instanceof Tajo) { const [p, c, q] = tajar(x, m); o += p * t; s.push(c); st.push(q * t); } else { const i = x < 0 ? x + m : +x; if (!(i >= 0 && i < m)) throw $.exc($.IndexError, 'indice ' + x + ' de ' + m); o += i * t; } e++; }
    return new ND(a.d, s, a.dtype, st, o);
  }
  // listas y mascaras: se arma la lista de posiciones
  const ej = []; let e = 0;
  for (const x of ix) {
    if (x == null) { ej.push({ t: 0, n: 1, s: 0, b: 0 }); continue; }
    if (x instanceof ND && x.dtype === 'b') { const pos = donde(x); for (const p of pos) ej.push({ t: 1, v: p, forma: [p.length], e: e++ }); continue; }
    if (Array.isArray(x) && x.length && x.every((v) => typeof v === 'boolean')) { const p = []; x.forEach((v, i) => { if (v) p.push(i); }); ej.push({ t: 1, v: p, forma: [p.length], e: e++ }); continue; }
    if (avanzado(x)) { const q = arr(x); ej.push({ t: 1, v: q.sec(), forma: q.shape, e: e++ }); continue; }
    if (x instanceof Tajo) { const [p, c, q] = tajar(x, a.shape[e]); ej.push({ t: 0, n: c, s: q * a.st[e], b: p * a.st[e] }); e++; continue; }
    ej.push({ t: 1, v: [x], forma: [], e: e++ });
  }
  let F = []; for (const q of ej) if (q.t) F = junta(F, q.forma);
  const nF = prod(F), base = new Float64Array(nF);
  for (const q of ej) if (q.t) { const m = a.shape[q.e], t = a.st[q.e], est = estira({ shape: q.forma, st: pasos(q.forma) }, F), cu = new Array(F.length).fill(0); let p = 0; for (let i = 0; i < nF; i++) { let v = q.v[p]; if (v < 0) v += m; if (!(v >= 0 && v < m)) throw $.exc($.IndexError, 'indice ' + v + ' de ' + m); base[i] += v * t; for (let j = F.length - 1; j >= 0; j--) { p += est[j]; if (++cu[j] < F[j]) break; p -= est[j] * F[j]; cu[j] = 0; } } }
  const ia = ej.map((q, i) => (q.t ? i : -1)).filter((i) => i >= 0), seguidos = ia[ia.length - 1] - ia[0] === ia.length - 1, ant = seguidos ? ej.slice(0, ia[0]) : [], des = seguidos ? ej.slice(ia[ia.length - 1] + 1) : ej.filter((q) => !q.t);
  const forma = [...ant.map((q) => q.n), ...F, ...des.map((q) => q.n)], pos = new Float64Array(prod(forma)); let p = 0;
  const va = (l, i, o, f) => { if (i === l.length) { f(o); return; } const q = l[i]; o += q.b; for (let j = 0; j < q.n; j++, o += q.s) va(l, i + 1, o, f); };
  va(ant, 0, a.o, (o1) => { for (let i = 0; i < nF; i++) va(des, 0, o1 + base[i], (o2) => { pos[p++] = o2; }); });
  return { forma, pos };
}
function donde(m) { const n = m.ndim, r = Array.from({ length: n }, () => []), cu = new Array(n).fill(0), s = m.shape; if (!m.size) return r; recorre(m, (v) => { if (v) for (let i = 0; i < n; i++) r[i].push(cu[i]); for (let j = n - 1; j >= 0; j--) { if (++cu[j] < s[j]) break; cu[j] = 0; } }); return r; }
$.get = (x, i) => {
  if (Array.isArray(x)) { if (typeof i === 'number') { const v = i < 0 ? i + x.length : i; if (!(v >= 0 && v < x.length)) throw $.exc($.IndexError, 'indice ' + i + ' de ' + x.length); return x[v]; } if (i instanceof Tajo) { const [a, n, p] = tajar(i, x.length); if (p === 1) return Array.prototype.slice.call(x, a, a + n); const r = []; for (let k = 0; k < n; k++) r.push(x[a + k * p]); return r; } if (typeof i === 'boolean') return x[+i]; }
  if (x instanceof PD) { const e = x.m.get(clave(i instanceof Ix ? i.v : i)); if (e === undefined) throw $.exc($.KeyError, String(i)); return e[1]; }
  if (x instanceof ND) { if (typeof i === 'number' && x.shape.length === 1) { const v = i < 0 ? i + x.shape[0] : i; if (!(v >= 0 && v < x.shape[0])) throw $.exc($.IndexError, 'indice ' + i + ' de ' + x.shape[0]); const q = x.d[x.o + v * x.st[0]]; return x.dtype === 'b' ? !!q : q; } const u = ubicar(x, i); if (u instanceof ND) return esc(u); const r = nuevo(u.forma, x.dtype), d = r.d, p = u.pos, s = x.d; for (let k = 0; k < p.length; k++) d[k] = s[p[k]]; return esc(r); }
  if (cad(x)) { if (typeof i === 'number') { const v = i < 0 ? i + x.length : i; if (!(v >= 0 && v < x.length)) throw $.exc($.IndexError, 'letra ' + i); return x[v]; } const [a, n, p] = tajar(i, x.length); if (p === 1) return x.substr(a, n); let r = ''; for (let k = 0; k < n; k++) r += x[a + k * p]; return r; }
  if (x && x.$get) return x.$get(i);
  throw $.exc($.TypeError, 'no se puede indexar ' + (x === null ? 'None' : typeof x));
};
$.set_ = (x, i, v) => {
  if (Array.isArray(x)) { if (i instanceof Tajo) { const [a, n] = tajar(i, x.length); x.splice(a, n, ...$.iter(v)); return; } const k = i < 0 ? i + x.length : +i; if (!(k >= 0 && k < x.length)) throw $.exc($.IndexError, 'asignar ' + i); x[k] = v; return; }
  if (x instanceof PD) { x.set(i instanceof Ix ? i.v : i, v); return; }
  if (x instanceof ND) { if (typeof i === 'number' && x.shape.length === 1 && esn(v)) { x.d[x.o + (i < 0 ? i + x.shape[0] : i) * x.st[0]] = +v; return; } const u = ubicar(x, i); if (u instanceof ND) { if (v instanceof ND && v.d === u.d) v = copia(v); if (!esn(v) && !(v instanceof ND)) v = arr(v); while (v instanceof ND && v.shape.length > u.shape.length && v.shape[0] === 1) v = new ND(v.d, v.shape.slice(1), v.dtype, v.st.slice(1), v.o); pone(u.shape.length ? u : new ND(u.d, [1], u.dtype, [1], u.o), v); return; } const p = u.pos, d = x.d; if (esn(v)) { for (let k = 0; k < p.length; k++) d[p[k]] = +v; return; } const q = nuevo(u.forma, 'f8'); pone(q, v); for (let k = 0; k < p.length; k++) d[p[k]] = q.d[k]; return; }
  if (x && x.$set) { x.$set(i, v); return; }
  throw $.exc($.TypeError, 'no se puede asignar');
};
$.del = (x, i) => { if (x instanceof PD) x.m.delete(clave(i instanceof Ix ? i.v : i)); else if (i instanceof Tajo) { const [a, n] = tajar(i, x.length); x.splice(a, n); } else x.splice(i < 0 ? i + x.length : i, 1); };

// ------------------------------------------------------------------ funciones de Python
$.iter = (x) => { if (Array.isArray(x)) return x; if (x == null) throw $.exc($.TypeError, 'None no se puede recorrer'); if (x[Symbol.iterator]) return x; throw $.exc($.TypeError, 'no se puede recorrer'); };
$.it = (x) => [...$.iter(x)];
$.arr = (x, n) => { const r = Array.isArray(x) ? (x instanceof Cola ? [...x] : x) : [...$.iter(x)]; if (n >= 0 && r.length !== n) throw $.exc($.ValueError, 'esperaba ' + n + ' valores y hay ' + r.length); return r; };
$.len = (x) => { if (x == null) throw $.exc($.TypeError, 'len de None'); return x instanceof ND ? x.shape[0] : x.length; };
$.range = (a, b, c) => { if (b === undefined) { b = a; a = 0; } c = c ?? 1; const r = []; if (c > 0) for (let i = a; i < b; i += c) r.push(i); else for (let i = a; i > b; i += c) r.push(i); return r; };
$.enumerate = (x, s = 0) => { if (s instanceof KW) s = s.start; const r = []; let i = s; for (const v of $.iter(x)) r.push([i++, v]); return r; };
$.zip = (...xs) => { const q = xs.map((x) => (Array.isArray(x) ? x : [...$.iter(x)])), n = Math.min(...q.map((x) => x.length)), r = []; for (let i = 0; i < n; i++) r.push(q.map((x) => x[i])); return r; };
$.list = (x) => (x === undefined ? [] : [...$.iter(x)]); $.tuple = $.list;
$.dict = (...a) => { const k = kwde(a), r = new PD(); if (a.length) { if (a[0] instanceof PD) for (const [x, y] of $.items(a[0])) r.set(x, y); else for (const e of $.iter(a[0])) { const [x, y] = $.arr(e); r.set(x, y); } } for (const x of Object.keys(k)) r.set(x, k[x]); return r; };
$.any = (x) => { for (const v of $.iter(x)) if ($.b(v)) return true; return false; };
$.all = (x) => { for (const v of $.iter(x)) if (!$.b(v)) return false; return true; };
$.sum = (x, s = 0) => { for (const v of $.iter(x)) s = typeof v === 'number' && typeof s === 'number' ? s + v : typeof v === 'boolean' ? s + (v ? 1 : 0) : $.add(s, v); return s; };
const extremo = (g) => (...a) => { const k = kwde(a); let r, rk, hay = false; const f = k.key; for (const v of a.length === 1 ? $.iter(a[0]) : a) { const c = f ? f(v) : v; if (!hay || (typeof c === 'number' && typeof rk === 'number' ? (g > 0 ? c > rk : c < rk) : orden(c, rk) * g > 0)) { r = v; rk = c; hay = true; } } if (!hay) { if ('default' in k) return k.default; throw $.exc($.ValueError, 'min o max de nada'); } return r; };
$.max = extremo(1); $.min = extremo(-1);
$.sorted = (x, k = {}) => { const f = k.key, r = [...$.iter(x)].map((v, i) => [f ? f(v) : v, i, v]); const s = k.reverse ? -1 : 1; r.sort((a, b) => s * orden(a[0], b[0]) || a[1] - b[1]); return r.map((v) => v[2]); };
$.reversed = (x) => [...$.iter(x)].reverse(); $.map = (f, ...x) => (x.length === 1 ? [...$.iter(x[0])].map((v) => f(v)) : $.zip(...x).map((v) => f(...v))); $.filter = (f, x) => [...$.iter(x)].filter((v) => $.b(f ? f(v) : v));
$.next = (it, d) => { const r = it.next ? it.next() : it[Symbol.iterator]().next(); if (r.done) { if (d !== undefined) return d; throw $.exc($.StopIteration, ''); } return r.value; };
$.iter_ = (x) => $.iter(x)[Symbol.iterator]();
$.abs = (x) => (typeof x === 'number' ? Math.abs(x) : numerico(x) ? uno(x, Math.abs, x.dtype) : Math.abs(x));
$.float = (x) => { if (typeof x === 'number') return x; if (x instanceof ND) return +x.sec()[0]; if (cad(x)) { const t = x.trim().toLowerCase(); if (t === 'inf') return Infinity; if (t === 'nan') return NaN; const v = Number(t); if (t === '' || Number.isNaN(v)) throw $.exc($.ValueError, 'float ' + x); return v; } if (x == null) throw $.exc($.TypeError, 'float de None'); return +x; };
$.int = (x) => { if (x === undefined) return 0; if (x == null) throw $.exc($.TypeError, 'int de None'); const v = cad(x) ? parseInt(x, 10) : Math.trunc(x instanceof ND ? x.sec()[0] : +x); if (Number.isNaN(v)) throw $.exc($.ValueError, 'int'); return v + 0; };
$.bool = (x) => $.b(x);
$.str = (x) => (x === undefined ? '' : texto(x)); $.repr = (x) => (cad(x) ? "'" + x + "'" : texto(x));
const texto = (x) => (x == null ? 'None' : x === true ? 'True' : x === false ? 'False' : Array.isArray(x) ? '[' + x.map($.repr).join(', ') + ']' : String(x));
$.ord = (c) => c.codePointAt(0); $.chr = (n) => String.fromCodePoint(n);
$.round = (x, n) => { if (x instanceof ND) return $np.round(x, n); if (n == null) { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r; } const f = +(+x).toFixed(Math.max(0, n)); return n < 0 ? Math.round(x / 10 ** -n) * 10 ** -n : f; };
$.isinstance = (x, t) => { if (Array.isArray(t)) return t.some((q) => $.isinstance(x, q)); if (t === $.list || t === $.tuple) return Array.isArray(x); if (t === $.dict) return x instanceof PD; if (t === $.str) return cad(x); if (t === $.int) return typeof x === 'number' && Number.isInteger(x) || typeof x === 'boolean'; if (t === $.float) return typeof x === 'number'; if (t === $.bool) return typeof x === 'boolean'; if (t === $np.ndarray) return x instanceof ND; if (t && t.$C) return x instanceof t.$C; return false; };
let ids = 0; const IDS = new WeakMap(); $.id = (x) => { if (typeof x !== 'object' && typeof x !== 'function' || x === null) return x; let v = IDS.get(x); if (v === undefined) { v = ++ids; IDS.set(x, v); } return v; };
$.getattr = (o, a, d) => { const v = o == null ? undefined : o[a]; if (v === undefined) { if (d !== undefined) return d; throw $.exc($.AttributeError, a); } return v; };
$.setattr = (o, a, v) => { o[a] = v; }; $.hasattr = (o, a) => o != null && o[a] !== undefined; $.type = (x) => (x == null ? null : x.constructor);
$.print = (...a) => { if ($.habla) console.log(...a.filter((x) => !(x instanceof KW)).map((x) => (cad(x) ? x : texto(x)))); };
$.nodef = (n) => { throw new Error('nombre sin definir: ' + n); }; $.falta = (n) => new Proxy({}, { get: (o, k) => (typeof k === 'symbol' ? undefined : () => { throw new Error('falta ' + n + '.' + String(k)); }) });
$.open = (r, m) => { if (m && /[wa]/.test(m)) return { escribe: 1, nombre: limpia(r), write() {}, read: () => '', flush() {}, close() {} }; const t = $.archivos[limpia(r)]; if (t === undefined) throw $.exc($.FileNotFoundError, r); return { read: () => t, texto: t, [Symbol.iterator]: () => t.split('\n')[Symbol.iterator](), close() {} }; };
$.entra = (x) => x; $.archivos = {};
const limpia = (r) => String(r).split(/[\\/]/).pop();
class PyError extends Error { constructor(t, m) { super((t && t.n || 'Error') + ': ' + m); this.t = t; } }
for (const [n, p] of [['Exception', null], ['LookupError', 'Exception'], ['KeyError', 'LookupError'], ['IndexError', 'LookupError'], ['ValueError', 'Exception'], ['TypeError', 'Exception'], ['OSError', 'Exception'], ['FileNotFoundError', 'OSError'], ['RuntimeError', 'Exception'], ['SystemExit', null], ['ImportError', 'Exception'], ['AttributeError', 'Exception'], ['ZeroDivisionError', 'Exception'], ['StopIteration', 'Exception']]) { const t = (...a) => new PyError(t, a.join(' ')); t.n = n; t.padre = p && $[p]; $[n] = t; }
$.exc = (t, m) => (t instanceof Error ? t : new PyError(typeof t === 'function' ? t : null, m ?? '')); $.esexc = (e, t) => { if (t == null) return true; if (Array.isArray(t)) return t.some((q) => $.esexc(e, q)); if (!(e instanceof PyError)) return t === $.Exception; for (let q = e.t; q; q = q.padre) if (q === t) return true; return false; };
$.f = (f, p) => { f.$p = p; return f; };
$.ckw = (f, a, k) => { const p = f.$p; if (!p) return f(...a, new KW(k)); const r = [...a]; for (const n of Object.keys(k)) { const i = p.indexOf(n); if (i < 0) throw new Error('parametro ' + n + ' en ' + f.name); r[i] = k[n]; } for (let i = 0; i < r.length; i++) if (!(i in r)) r[i] = undefined; return f(...r); };
$.met = (o, n) => (o['$' + n] ? (...a) => o['$' + n](...a) : o[n]);
$.Objeto = class {};
$.clase = (C, P, S) => {
  for (const n of Object.keys(P)) { const m = C.prototype[n]; if (m) { m.$p = P[n]; if (!C.prototype['$' + n]) C.prototype['$' + n] = m; } }
  for (const n of Object.getOwnPropertyNames(C)) if (typeof C[n] === 'function' && n !== 'prototype') { C.prototype[n] = C[n]; S[n] = C[n]; }
  const f = (...a) => { let o; if (C.prototype.__call__) { o = function (...b) { return C.prototype.__call__.apply(o, b); }; Object.setPrototypeOf(o, C.prototype); for (const q of ['name', 'length']) Object.defineProperty(o, q, { writable: true, configurable: true, value: undefined }); } else o = Object.create(C.prototype); if (o.$nace) o.$nace(f); if (C.prototype.__init__) C.prototype.__init__.apply(o, a); return o; };
  f.$C = C; f.$p = P.__init__ || (C.prototype.__init__ && C.prototype.__init__.$p); for (const n of Object.keys(S)) { f[n] = S[n]; C.prototype[n] = S[n]; } return f;
};
$.base = (x) => x.$C || x;

function sprintf(f, a) {
  let i = 0; const v = Array.isArray(a) ? a : [a];
  return f.replace(/%(?:\((\w+)\))?([-+ 0#]*)(\*|\d+)?(?:\.(\d+))?([diufFeEgGsrxXc%])/g, (_, n, fl, w, p, t) => {
    if (t === '%') return '%'; const x = n ? $.get(a, n) : v[i++]; let s;
    if (t === 's') s = texto(x); else if (t === 'r') s = $.repr(x); else if (t === 'c') s = cad(x) ? x : String.fromCharCode(x); else if (t === 'x') s = Math.trunc(x).toString(16);
    else if (t === 'd' || t === 'i' || t === 'u') s = String(Math.trunc(+x)); else if (t === 'e') s = (+x).toExponential(p ?? 6); else if (t === 'g') s = String(+(+x).toPrecision(p ?? 6)); else s = Number.isFinite(+x) ? (+x).toFixed(p ?? 6) : String(+x).toLowerCase();
    if (fl.includes('+') && t !== 's' && !s.startsWith('-')) s = '+' + s; if (w) { const k = +w; if (fl.includes('-')) s = s.padEnd(k); else if (fl.includes('0') && t !== 's') s = (/^[-+]/.test(s) ? s[0] : '') + s.replace(/^[-+]/, '').padStart(k - (/^[-+]/.test(s) ? 1 : 0), '0'); else s = s.padStart(k); } return s;
  });
}
$.fmt = (x, e) => (e ? sprintf('%' + e.replace(/^>/, '').replace(/^</, '-'), [x]).replace(/^%/, '') : texto(x));

// ------------------------------------------------------------------ metodos
const mete = (P, o) => { for (const k of Object.keys(o)) Object.defineProperty(P, '$' + k, { value: o[k], writable: true, configurable: true, enumerable: false }); };
mete(Array.prototype, { append(x) { this.push(x); if (this.maxlen != null) while (this.length > this.maxlen) this.shift(); }, extend(x) { for (const v of $.it(x)) this.$append(v); }, insert(i, x) { this.splice(i, 0, x); }, remove(x) { const i = this.findIndex((v) => igual(v, x)); if (i < 0) throw $.exc($.ValueError, 'no esta'); this.splice(i, 1); }, pop(i) { if (!this.length) throw $.exc($.IndexError, 'pop de vacia'); return i === undefined ? this.pop() : this.splice(i < 0 ? i + this.length : i, 1)[0]; }, popleft() { if (!this.length) throw $.exc($.IndexError, 'pop de vacia'); return this.shift(); }, appendleft(x) { this.unshift(x); if (this.maxlen != null) while (this.length > this.maxlen) this.pop(); }, index(x) { const i = this.findIndex((v) => igual(v, x)); if (i < 0) throw $.exc($.ValueError, 'no esta'); return i; }, count(x) { return this.filter((v) => igual(v, x)).length; }, sort(k = {}) { const r = $.sorted(this, k); for (let i = 0; i < r.length; i++) this[i] = r[i]; }, reverse() { this.reverse(); }, clear() { this.length = 0; }, copy() { return [...this]; } });
mete(String.prototype, { join(x) { return $.it(x).join(this); }, split(s, n) { let r; if (s === undefined) { r = this.trim().split(/\s+/); return r.length === 1 && r[0] === '' ? [] : r; } r = this.split(s); if (n !== undefined && r.length > n + 1) r = [...r.slice(0, n), r.slice(n).join(s)]; return r; }, strip(c) { if (c === undefined) return this.trim(); let a = 0, b = this.length; while (a < b && c.includes(this[a])) a++; while (b > a && c.includes(this[b - 1])) b--; return this.slice(a, b); }, lstrip(c) { let a = 0; while (a < this.length && (c === undefined ? /\s/.test(this[a]) : c.includes(this[a]))) a++; return this.slice(a); }, rstrip(c) { let b = this.length; while (b > 0 && (c === undefined ? /\s/.test(this[b - 1]) : c.includes(this[b - 1]))) b--; return this.slice(0, b); }, upper() { return this.toUpperCase(); }, lower() { return this.toLowerCase(); }, startswith(x) { return Array.isArray(x) ? x.some((q) => this.startsWith(q)) : this.startsWith(x); }, endswith(x) { return Array.isArray(x) ? x.some((q) => this.endsWith(q)) : this.endsWith(x); }, replace(a, b) { return this.split(a).join(b); }, find(x) { return this.indexOf(x); }, index(x) { const i = this.indexOf(x); if (i < 0) throw $.exc($.ValueError, 'no esta'); return i; }, count(x) { return this.split(x).length - 1; }, isdigit() { return /^\d+$/.test(this); }, format(...a) { let i = 0; return this.replace(/\{\}/g, () => texto(a[i++])); }, encode() { return new TextEncoder().encode(this); }, zfill(n) { return this.padStart(n, '0'); } });
mete(PD.prototype, { get(k, d) { const e = this.m.get(clave(k)); return e === undefined ? (d === undefined ? null : d) : e[1]; }, items() { const r = []; for (const e of this.m.values()) r.push([e[0], e[1]]); return r; }, keys() { return [...this]; }, values() { const r = []; for (const e of this.m.values()) r.push(e[1]); return r; }, update(...a) { const k = kwde(a); if (a.length) for (const [x, y] of a[0] instanceof PD ? $.items(a[0]) : $.it(a[0])) this.set(x, y); for (const x of Object.keys(k)) this.set(x, k[x]); }, setdefault(k, v) { const c = clave(k), e = this.m.get(c); if (e) return e[1]; if (v === undefined) v = null; this.m.set(c, [k, v]); return v; }, pop(k, d) { const c = clave(k), e = this.m.get(c); if (!e) { if (d === undefined) throw $.exc($.KeyError, String(k)); return d; } this.m.delete(c); return e[1]; }, clear() { this.m.clear(); }, copy() { return new PD($.items(this)); } });
mete(PS.prototype, { add(x) { const c = clave(x); if (!this.m.has(c)) this.m.set(c, x); }, discard(x) { this.m.delete(clave(x)); }, remove(x) { if (!this.m.delete(clave(x))) throw $.exc($.KeyError, String(x)); }, clear() { this.m.clear(); }, copy() { return $.set(this); }, update(x) { for (const v of $.iter(x)) this.$add(v); }, union(x) { return $.or_(this, x instanceof PS ? x : $.set(x)); } });
mete(Number.prototype, { item() { return +this; }, copy() { return +this; }, astype() { return +this; }, tolist() { return +this; }, max() { return +this; }, min() { return +this; }, sum() { return +this; }, any() { return +this !== 0; }, all() { return +this !== 0; }, mean() { return +this; }, reshape(...s) { return arr(+this).$reshape(...s); } });
mete(Boolean.prototype, { any() { return this.valueOf(); }, all() { return this.valueOf(); }, copy() { return this.valueOf(); } });
const eje = (a, k) => { const o = kwde(a); return [a[0] !== undefined ? a[0] : o.axis, o]; };
function reduce(a, ax, ini, f, fin, dt, kd) {
  if (ax == null) { let r = ini, n = 0; recorre(a, (v) => { r = f(r, v); n++; }); r = fin ? fin(r, n) : r; if (kd) return new ND(new TA[dt]([r]), a.shape.map(() => 1), dt); return dt === 'b' ? !!r : r; }
  if (Array.isArray(ax)) { let r = a; for (const e of [...ax].map((x) => (x < 0 ? x + a.ndim : x)).sort((x, y) => y - x)) r = reduce(r, e, ini, f, fin, dt, kd); return r; }
  if (ax < 0) ax += a.ndim; const n = a.shape[ax], s = a.shape.filter((_, i) => i !== ax), st = a.st.filter((_, i) => i !== ax), t = a.st[ax], r = nuevo(s, dt); let i = 0; const cab = new ND(a.d, s, a.dtype, st, a.o);
  const po = []; { const cu = new Array(s.length).fill(0); let p = a.o; const N = prod(s); for (let q = 0; q < N; q++) { po.push(p); for (let j = s.length - 1; j >= 0; j--) { p += st[j]; if (++cu[j] < s[j]) break; p -= st[j] * s[j]; cu[j] = 0; } } }
  for (; i < po.length; i++) { let q = ini, p = po[i]; for (let k = 0; k < n; k++, p += t) q = f(q, a.d[p]); r.d[i] = fin ? fin(q, n) : q; }
  if (kd) { const s2 = [...a.shape]; s2[ax] = 1; return new ND(r.d, s2, dt); } return esc(r);
}
const nf = (t) => (FLOT[t] ? t : 'f8');
mete(ND.prototype, {
  sum(...a) { const [x, k] = eje(a); return reduce(this, x, 0, (p, v) => p + v, null, this.dtype === 'b' ? 'i8' : this.dtype === 'u1' ? 'i8' : this.dtype, k.keepdims); },
  mean(...a) { const [x, k] = eje(a); return reduce(this, x, 0, (p, v) => p + v, (r, n) => r / n, nf(this.dtype), k.keepdims); },
  max(...a) { const [x, k] = eje(a); if (!this.size) throw $.exc($.ValueError, 'max de nada'); return reduce(this, x, -Infinity, (p, v) => (v > p || v !== v ? v : p), null, this.dtype, k.keepdims); },
  min(...a) { const [x, k] = eje(a); if (!this.size) throw $.exc($.ValueError, 'min de nada'); return reduce(this, x, Infinity, (p, v) => (v < p || v !== v ? v : p), null, this.dtype, k.keepdims); },
  any(...a) { const [x, k] = eje(a); return reduce(this, x, 0, (p, v) => (p || v ? 1 : 0), null, 'b', k.keepdims); },
  all(...a) { const [x, k] = eje(a); return reduce(this, x, 1, (p, v) => (p && v ? 1 : 0), null, 'b', k.keepdims); },
  std(...a) { const m = this.$mean(...a); return $np.sqrt($.pow($.sub(this, m), 2).$mean(...a)); },
  argmax(x) { return argext(this, x, 1); }, argmin(x) { return argext(this, x, -1); }, argsort(...a) { return $np.argsort(this, ...a); },
  copy() { return copia(this); }, astype(t) { return copia(this, nom(t)); }, tolist() { return this.ndim === 0 ? this.d[this.o] : [...this].map((v) => (v instanceof ND ? v.$tolist() : v)); }, item() { return this.sec()[0]; },
  reshape(...s) { if (s.length === 1 && Array.isArray(s[0])) s = s[0]; s = [...s]; const n = this.size, k = s.indexOf(-1); if (k >= 0) { s[k] = 1; s[k] = n / prod(s); } if (prod(s) !== n) throw $.exc($.ValueError, 'reshape'); return this.cont() ? new ND(this.d, s, this.dtype, null, this.o) : new ND(copia(this).d, s, this.dtype); },
  ravel() { return this.$reshape(-1); }, flatten() { return copia(this).$reshape(-1); }, dot(b) { return $.matmul(this, b); }, fill(v) { pone(this, +v); }, round(n) { return $np.round(this, n); }, clip(a, b) { return $np.clip(this, a, b); }, cumsum(x) { return $np.cumsum(this, x); }, nonzero() { return $np.nonzero(this); }, ptp(...a) { return $.sub(this.$max(...a), this.$min(...a)); }, squeeze() { const s = [], t = []; this.shape.forEach((v, i) => { if (v !== 1) { s.push(v); t.push(this.st[i]); } }); return esc(new ND(this.d, s, this.dtype, t, this.o)); }, transpose() { return this.T; },
});
function argext(a, x, g) { if (x instanceof KW) x = x.axis; const f = (v) => { let k = 0, m = g > 0 ? -Infinity : Infinity, i = 0; recorre(v, (q) => { if (g > 0 ? q > m : q < m) { m = q; k = i; } i++; }); return k; }; if (x == null) return f(a); if (x < 0) x += a.ndim; if (a.ndim !== 2) throw new Error('argmax'); const b = x === 1 ? a : a.T, r = nuevo([b.shape[0]], 'i8'); let i = 0; for (const v of b) r.d[i++] = f(v); return r; }

// ------------------------------------------------------------------ numpy
export const $np = { pi: Math.PI, ndarray: { nd: 1 }, inf: Infinity, nan: NaN, newaxis: null };
for (const [n, d] of [['float64', 'f8'], ['float32', 'f4'], ['int32', 'i4'], ['int64', 'i8'], ['uint8', 'u1'], ['int8', 'i1'], ['bool_', 'b'], ['float16', 'f4'], ['uint32', 'i8']]) { const f = (x) => (x instanceof ND || Array.isArray(x) ? arr(x, d) : d === 'f4' ? Math.fround(+x) : d[0] === 'i' || d === 'u1' ? Math.trunc(+x) : +x); f.dt = d; $np[n] = f; }
const opdt = (a) => { const k = kwde(a); return [k.dtype !== undefined ? nom(k.dtype) : undefined, k]; };
Object.assign($np, {
  array(...a) { const [d] = opdt(a); return arr(a[0], a[1] !== undefined ? nom(a[1]) : d, true); }, asarray(...a) { const [d] = opdt(a); return arr(a[0], a[1] !== undefined ? nom(a[1]) : d); },
  ascontiguousarray(...a) { const [d] = opdt(a); const r = arr(a[0], a[1] !== undefined ? nom(a[1]) : d); return r.cont() ? r : copia(r); },
  zeros(...a) { const [d] = opdt(a); return nuevo(Array.isArray(a[0]) ? [...a[0]] : [a[0]], a[1] !== undefined ? nom(a[1]) : d || 'f8'); }, ones(...a) { const r = $np.zeros(...a); r.d.fill(1); return r; }, full(s, v, t) { const r = $np.zeros(s, t instanceof KW ? t : t); r.d.fill(v); return r; },
  zeros_like(...a) { const [d] = opdt(a); const x = arr(a[0]); return nuevo([...x.shape], d || (a[1] !== undefined ? nom(a[1]) : x.dtype)); }, ones_like(...a) { const r = $np.zeros_like(...a); r.d.fill(1); return r; },
  eye(n) { const r = nuevo([n, n], 'f8'); for (let i = 0; i < n; i++) r.d[i * n + i] = 1; return r; }, diag(x) { x = arr(x); if (x.ndim === 1) { const n = x.shape[0], r = nuevo([n, n], 'f8'); for (let i = 0; i < n; i++) r.d[i * n + i] = x.d[x.o + i * x.st[0]]; return r; } const n = Math.min(...x.shape), r = nuevo([n], x.dtype); for (let i = 0; i < n; i++) r.d[i] = x.d[x.o + i * (x.st[0] + x.st[1])]; return r; },
  arange(...a) { const [d] = opdt(a); return arr($.range(...a), d || (a.every(Number.isInteger) ? 'i8' : 'f8')); }, linspace(a, b, n, k = {}) { if (n instanceof KW) { k = n; n = 50; } const e = k.endpoint === false ? n : n - 1, r = nuevo([n], k.dtype ? nom(k.dtype) : 'f8'); for (let i = 0; i < n; i++) r.d[i] = e ? a + ((b - a) * i) / e : a; if (n > 1 && k.endpoint !== false) r.d[n - 1] = b; return r; },
  isscalar: (x) => esn(x) || cad(x), isfinite: (x) => (esn(x) ? Number.isFinite(+x) : uno(x, (v) => (Number.isFinite(v) ? 1 : 0), 'b')), isnan: (x) => (esn(x) ? Number.isNaN(+x) : uno(x, (v) => (v !== v ? 1 : 0), 'b')),
  sqrt: (x) => uno(x, Math.sqrt), exp: (x) => uno(x, Math.exp), log: (x) => uno(x, Math.log), sin: (x) => uno(x, Math.sin), cos: (x) => uno(x, Math.cos), tan: (x) => uno(x, Math.tan), abs: (x) => $.abs(arr2(x)), absolute: (x) => $.abs(arr2(x)), floor: (x) => uno(x, Math.floor), ceil: (x) => uno(x, Math.ceil), arccos: (x) => uno(x, Math.acos), arcsin: (x) => uno(x, Math.asin), tanh: (x) => uno(x, Math.tanh),
  sign: (x) => (esn(x) ? Math.sign(x) : uno(x, Math.sign, arr(x).dtype)), radians: (x) => uno(x, (v) => (v * Math.PI) / 180), degrees: (x) => uno(x, (v) => (v * 180) / Math.PI), deg2rad: (x) => $np.radians(x),
  round(x, n) { if (n instanceof KW) n = n.decimals; const f = 10 ** (n || 0), g = (v) => { const y = v * f, r = Math.round(y); return (Math.abs(y % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r) / f; }; return uno(x, g, x instanceof ND ? x.dtype : undefined); },
  clip(x, a, b, k = {}) { if (esn(x) && esn(a ?? 0) && esn(b ?? 0)) return Math.min(b ?? Infinity, Math.max(a ?? -Infinity, x)); const s = k.out; let r = arr(x); if (a != null) r = OP.max(r, a, FLOT[r.dtype] ? r.dtype : tdos(r, a), s); if (b != null) r = OP.min(r, b, r.dtype, s); return r === x ? copia(r) : r; },
  minimum: (a, b) => (esn(a) && esn(b) ? Math.min(a, b) : OP.min(a, b, tdos(a, b))), maximum: (a, b) => (esn(a) && esn(b) ? Math.max(a, b) : OP.max(a, b, tdos(a, b))), hypot: (a, b) => (esn(a) && esn(b) ? Math.sqrt(a * a + b * b) : OP.hyp(a, b, nf(tdos(a, b)))), arctan2: (a, b) => (esn(a) && esn(b) ? Math.atan2(a, b) : bin(a, b, Math.atan2, nf(tdos(a, b)))), subtract: (a, b) => $.sub(a, b), add: (a, b) => $.add(a, b), power: (a, b) => $.pow(a, b), logical_and: (a, b) => bin(a, b, (x, y) => (x && y ? 1 : 0), 'b'), logical_or: (a, b) => bin(a, b, (x, y) => (x || y ? 1 : 0), 'b'), logical_not: (a) => uno(a, (x) => (x ? 0 : 1), 'b'),
  sum: (x, ...a) => arr(x).$sum(...a), mean: (x, ...a) => arr(x).$mean(...a), max: (x, ...a) => arr(x).$max(...a), min: (x, ...a) => arr(x).$min(...a), any: (x, ...a) => arr(x).$any(...a), all: (x, ...a) => arr(x).$all(...a), std: (x, ...a) => arr(x).$std(...a), ptp: (x, ...a) => arr(x).$ptp(...a), argmax: (x, ...a) => arr(x).$argmax(...a), argmin: (x, ...a) => arr(x).$argmin(...a), ravel: (x) => arr(x).$ravel(), reshape: (x, ...s) => arr(x).$reshape(...s), copy: (x) => copia(arr(x)), squeeze: (x) => arr(x).$squeeze(), transpose: (x) => arr(x).T,
  dot: (a, b) => (esn(a) || esn(b) ? $.mul(a, b) : $.matmul(a, b)), outer(a, b) { a = arr(a).$ravel(); b = arr(b).$ravel(); return $.mul($.get(a, $.ix($.sl(null, null, null), null)), b); }, count_nonzero: (x) => { let n = 0; recorre(arr(x), (v) => { if (v) n++; }); return n; },
  cross(a, b) { a = arr(a); b = arr(b); const s = junta(a.shape, b.shape), r = nuevo([...s], nf(pf(a.dtype, b.dtype))), g = (x, i) => $.get(x, $.ix($.ELLIPSIS, i)); const [a0, a1, a2] = [0, 1, 2].map((i) => g(a, i)), [b0, b1, b2] = [0, 1, 2].map((i) => g(b, i)); $.set_(r, $.ix($.ELLIPSIS, 0), $.sub($.mul(a1, b2), $.mul(a2, b1))); $.set_(r, $.ix($.ELLIPSIS, 1), $.sub($.mul(a2, b0), $.mul(a0, b2))); $.set_(r, $.ix($.ELLIPSIS, 2), $.sub($.mul(a0, b1), $.mul(a1, b0))); return r; },
  concatenate(xs, x = 0) { if (x instanceof KW) x = x.axis ?? 0; const q = $.it(xs).map((v) => arr(v)); let t = q[0].dtype; for (const v of q) t = pf(t, v.dtype); const n = q[0].ndim; if (x < 0) x += n; const s = [...q[0].shape]; s[x] = q.reduce((p, v) => p + v.shape[x], 0); const r = nuevo(s, t); let p = 0; for (const v of q) { const ix = Array(n).fill($.sl(null, null, null)); ix[x] = $.sl(p, p + v.shape[x], null); if (v.size) $.set_(r, new Ix(ix), v); p += v.shape[x]; } return r; },
  stack(xs, x = 0) { if (x instanceof KW) x = x.axis ?? 0; const q = $.it(xs).map((v) => arr(v)), n = q[0].ndim + 1; if (x < 0) x += n; return $np.concatenate(q.map((v) => { const s = [...v.shape], st = [...v.st]; s.splice(x, 0, 1); st.splice(x, 0, 0); return new ND(v.d, s, v.dtype, st, v.o); }), x); }, vstack: (xs) => $np.concatenate($.it(xs).map((v) => { v = arr(v); return v.ndim === 1 ? v.$reshape(1, -1) : v; }), 0), hstack: (xs) => { const q = $.it(xs).map((v) => arr(v)); return $np.concatenate(q, q[0].ndim === 1 ? 0 : 1); }, column_stack: (xs) => $np.stack(xs, 1),
  where(c, a, b) { c = arr(c); if (a === undefined) return $np.nonzero(c); const A = esn(a) ? null : arr(a), B = esn(b) ? null : arr(b); let s = c.shape; if (A) s = junta(s, A.shape); if (B) s = junta(s, B.shape); const t = A && B ? pf(A.dtype, B.dtype) : A ? tdos(A, b) : B ? tdos(a, B) : Number.isInteger(a) && Number.isInteger(b) ? 'i8' : 'f8'; const r = nuevo([...s], t); pone(r, esn(b) ? +b : B); const m = nuevo([...s], 'b'); pone(m, c); const x = nuevo([...s], t); pone(x, esn(a) ? +a : A); for (let i = 0; i < r.d.length; i++) if (m.d[i]) r.d[i] = x.d[i]; return esc(r); },
  nonzero: (x) => donde(arr(x)).map((v) => arr(v, 'i8')), flatnonzero: (x) => arr(donde(arr(x).$ravel())[0], 'i8'), argwhere: (x) => $np.stack($np.nonzero(x), 1),
  argsort(x, k = {}) { x = arr(x); if (x.ndim === 1) { const v = Array.from(x.sec()), r = v.map((_, i) => i); r.sort((a, b) => v[a] - v[b] || a - b); return arr(r, 'i8'); } const e = k instanceof KW ? k.axis ?? -1 : -1; if (x.ndim === 2 && (e === -1 || e === 1)) return $np.stack([...x].map((f) => $np.argsort(f))); if (x.ndim === 2) return $np.argsort(x.T).T; throw new Error('argsort'); }, sort(x) { x = copia(arr(x)); const n = x.shape[x.ndim - 1]; for (let i = 0; i < x.d.length; i += n) x.d.subarray(i, i + n).sort(); return x; },
  unique(x) { return arr([...new Set(arr(x).sec())].sort(listin), arr(x).dtype); }, isin(x, y) { const s = new Set(arr(y).sec()); return uno(x, (v) => (s.has(v) ? 1 : 0), 'b'); }, diff(x) { x = arr(x).$ravel(); const n = Math.max(0, x.size - 1), r = nuevo([n], x.dtype), v = x.sec(); for (let i = 0; i < n; i++) r.d[i] = v[i + 1] - v[i]; return r; }, cumsum(x) { x = arr(x); const v = x.sec(), r = nuevo([v.length], x.dtype === 'b' ? 'i8' : x.dtype); let s = 0; for (let i = 0; i < v.length; i++) r.d[i] = s += v[i]; return r; },
  interp(x, xp, fp) { const X = arr(xp).sec(), Y = arr(fp).sec(), n = X.length, f = (v) => { if (v <= X[0]) return Y[0]; if (v >= X[n - 1]) return Y[n - 1]; let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (X[m] <= v) a = m; else b = m; } return Y[a] + ((Y[b] - Y[a]) * (v - X[a])) / (X[b] - X[a]); }; return uno(x, f, 'f8'); },
  median(x, k) { x = arr(x); if (k instanceof KW) k = k.axis; if (k == null) return $np.percentile(x, 50); if (k < 0) k += x.ndim; if (x.ndim !== 2) throw new Error('median'); return arr([...(k === 0 ? x.T : x)].map((v) => $np.percentile(v, 50)), 'f8'); }, percentile(x, q, k) { x = arr(x); if (k instanceof KW) k = k.axis; if (k != null) { if (k < 0) k += x.ndim; return arr([...(k === 0 ? x.T : x)].map((v) => $np.percentile(v, q)), 'f8'); } const v = Float64Array.from(x.sec()).sort(), f = (p) => { const i = (p / 100) * (v.length - 1), a = Math.floor(i), b = Math.min(a + 1, v.length - 1); return v[a] + (v[b] - v[a]) * (i - a); }; return esn(q) ? f(q) : arr([...$.iter(q)].map(f), 'f8'); },
  bincount(x, k = {}) { const v = arr(x).sec(), w = k.weights ? arr(k.weights).sec() : null; let n = k.minlength || 0; for (const q of v) if (q + 1 > n) n = q + 1; const r = nuevo([n], w ? 'f8' : 'i8'); for (let i = 0; i < v.length; i++) r.d[v[i]] += w ? w[i] : 1; return r; },
  repeat(x, n, k) { x = arr(x); if (k instanceof KW) k = k.axis; if (k == null) { const v = x.sec(), r = nuevo([v.length * n], x.dtype); for (let i = 0; i < r.d.length; i++) r.d[i] = v[Math.floor(i / n)]; return r; } const ix = Array(x.ndim).fill($.sl(null, null, null)), q = []; for (let i = 0; i < x.shape[k]; i++) for (let j = 0; j < n; j++) q.push(i); ix[k] = arr(q, 'i8'); return $.get(x, new Ix(ix)); }, tile(x, n) { x = arr(x).$ravel(); return $np.concatenate(Array(n).fill(x)); },
  empty(...a) { return $np.zeros(...a); }, empty_like(...a) { return $np.zeros_like(...a); }, atleast_2d: (x) => { x = arr(x); return x.ndim < 2 ? x.$reshape(1, -1) : x; }, broadcast_to: (x, s) => { x = arr(x); return new ND(x.d, [...s], x.dtype, estira(x, s), x.o); }, allclose: (a, b) => { let r = true; recorre($.sub(arr(a), arr(b)), (v) => { if (Math.abs(v) > 1e-8) r = false; }); return r; },
  pad(x, p, k = {}) { x = arr(x); if (x.ndim === 1) { const [a, b] = Array.isArray(p) ? p : [p, p], v = x.sec(), n = v.length, r = nuevo([n + a + b], x.dtype); for (let i = 0; i < r.d.length; i++) { const j = i - a; r.d[i] = j < 0 ? (k.mode === 'edge' ? v[0] : 0) : j >= n ? (k.mode === 'edge' ? v[n - 1] : 0) : v[j]; } return r; } const r = nuevo(x.shape.map((s, i) => s + p[i][0] + p[i][1]), x.dtype); $.set_(r, new Ix(x.shape.map((s, i) => $.sl(p[i][0], p[i][0] + s, null))), x); return r; },
  take_along_axis(x, i, e) { x = arr(x); i = arr(i); if (x.ndim !== 2 || e !== 1) throw new Error('take_along_axis'); const r = nuevo([...i.shape], x.dtype); for (let a = 0; a < i.shape[0]; a++) for (let b = 0; b < i.shape[1]; b++) r.d[a * i.shape[1] + b] = x.d[x.o + a * x.st[0] + i.d[i.o + a * i.st[0] + b * i.st[1]] * x.st[1]]; return r; },
  convolve(a, b, k = {}) { a = arr(a).sec(); b = arr(b).sec(); const n = a.length + b.length - 1, r = new Float64Array(n); for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) r[i + j] += a[i] * b[j]; const m = k.mode || 'full'; if (m === 'full') return new ND(r, [n], 'f8'); const L = m === 'same' ? Math.max(a.length, b.length) : Math.max(a.length, b.length) - Math.min(a.length, b.length) + 1, o = Math.floor((n - L) / 2); return new ND(r.slice(o, o + L), [L], 'f8'); },
  polyfit(x, y, g) { x = arr(x).sec(); y = arr(y).sec(); if (g !== 1) throw new Error('polyfit'); const n = x.length; let a = 0, b = 0, c = 0, d = 0; for (let i = 0; i < n; i++) { a += x[i]; b += y[i]; } a /= n; b /= n; for (let i = 0; i < n; i++) { c += (x[i] - a) * (y[i] - b); d += (x[i] - a) ** 2; } const m = c / d; return arr([m, b - m * a], 'f8'); }, polyval(p, x) { const c = arr(p).sec(); return uno(x, (v) => { let r = 0; for (const q of c) r = r * v + q; return r; }, 'f8'); },
  einsum(f, a, b) { if (f !== 'nij,nj->ni') throw new Error('einsum ' + f); a = arr(a); b = arr(b); const n = a.shape[0], r = nuevo([n, 3], 'f8'); for (let k = 0; k < n; k++) for (let i = 0; i < 3; i++) { let s = 0; for (let j = 0; j < 3; j++) s += a.d[a.o + k * a.st[0] + i * a.st[1] + j * a.st[2]] * b.d[b.o + k * b.st[0] + j * b.st[1]]; r.d[k * 3 + i] = s; } return r; },
  searchsorted(x, v, k = {}) { const X = arr(x).sec(), f = (q) => { let a = 0; while (a < X.length && (k.side === 'right' ? X[a] <= q : X[a] < q)) a++; return a; }; return uno(v, f, 'i8'); },
  load: (r) => { const z = $.archivos[limpia(r)]; if (!z) throw $.exc($.FileNotFoundError, r); return z; }, savez() {}, save() {}, frombuffer: () => { throw new Error('frombuffer'); }, errstate: () => ({}), seterr() {},
  r_: { $get: (i) => $np.concatenate((i instanceof Ix ? i.v : [i]).map((v) => (v instanceof ND ? v : Array.isArray(v) ? arr(v) : arr([v])))) },
  linalg: {
    norm(x, ...a) { x = arr(x); const k = kwde(a); let e = a[1] !== undefined ? a[1] : k.axis; const q = bin(x, x, (u, v) => u * v, nf(x.dtype)); return $np.sqrt(q.$sum(new KW({ axis: e, keepdims: k.keepdims }))); },
    det(m) { m = arr(m); const g = (i, j) => m.d[m.o + i * m.st[0] + j * m.st[1]]; if (m.shape[0] === 2) return g(0, 0) * g(1, 1) - g(0, 1) * g(1, 0); return g(0, 0) * (g(1, 1) * g(2, 2) - g(1, 2) * g(2, 1)) - g(0, 1) * (g(1, 0) * g(2, 2) - g(1, 2) * g(2, 0)) + g(0, 2) * (g(1, 0) * g(2, 1) - g(1, 1) * g(2, 0)); },
    svd(m) { return svd(arr(m)); }, inv(m) { m = arr(m); const n = m.shape[0], a = Array.from({ length: n }, (_, i) => Array.from({ length: 2 * n }, (_2, j) => (j < n ? m.d[m.o + i * m.st[0] + j * m.st[1]] : j - n === i ? 1 : 0))); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r; [a[c], a[p]] = [a[p], a[c]]; const q = a[c][c]; for (let j = 0; j < 2 * n; j++) a[c][j] /= q; for (let r = 0; r < n; r++) if (r !== c) { const f = a[r][c]; if (f) for (let j = 0; j < 2 * n; j++) a[r][j] -= f * a[c][j]; } } return arr(a.map((f) => f.slice(n)), 'f8'); },
  },
});
$np.add.at = (x, i, v) => { const u = ubicar(x, i); const q = nuevo(u.forma, 'f8'); pone(q, v); for (let k = 0; k < u.pos.length; k++) x.d[u.pos[k]] += q.d[k]; };
$np.add.reduceat = (x, i, k = {}) => { x = arr(x); i = arr(i).sec(); const r = nuevo([i.length, ...x.shape.slice(1)], x.dtype), m = prod(x.shape.slice(1)), v = x.sec(); for (let a = 0; a < i.length; a++) { const f = a + 1 < i.length ? i[a + 1] : x.shape[0]; for (let b = i[a]; b < f; b++) for (let c = 0; c < m; c++) r.d[a * m + c] += v[b * m + c]; } return r; };
const arr2 = (x) => (esn(x) ? x : arr(x));
// valores singulares: la matriz por su traspuesta y Jacobi (son de tres columnas)
function svd(A) {
  const m = A.shape[0], n = A.shape[1], g = (i, j) => A.d[A.o + i * A.st[0] + j * A.st[1]], S = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_2, j) => { let s = 0; for (let k = 0; k < m; k++) s += g(k, i) * g(k, j); return s; })), V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_2, j) => +(i === j)));
  for (let v = 0; v < 60; v++) { let f = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { f += S[p][q] ** 2; if (Math.abs(S[p][q]) < 1e-300) continue; const t0 = (S[q][q] - S[p][p]) / (2 * S[p][q]), t = Math.sign(t0 || 1) / (Math.abs(t0) + Math.sqrt(t0 * t0 + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c; for (let k = 0; k < n; k++) { const a = S[k][p], b = S[k][q]; S[k][p] = c * a - s * b; S[k][q] = s * a + c * b; } for (let k = 0; k < n; k++) { const a = S[p][k], b = S[q][k]; S[p][k] = c * a - s * b; S[q][k] = s * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; } } if (f < 1e-30) break; }
  const o = [...Array(n).keys()].sort((a, b) => S[b][b] - S[a][a]), w = o.map((i) => Math.sqrt(Math.max(0, S[i][i]))), Vt = o.map((i) => V.map((f) => f[i])), k = Math.min(m, n), U = Array.from({ length: m }, () => Array(k).fill(0));
  for (let j = 0; j < k; j++) { if (w[j] > 1e-12 * (w[0] || 1)) for (let i = 0; i < m; i++) { let s = 0; for (let q = 0; q < n; q++) s += g(i, q) * Vt[j][q]; U[i][j] = s / w[j]; } else if (m === 3 && j === 2) { for (let i = 0; i < 3; i++) U[i][2] = U[(i + 1) % 3][0] * U[(i + 2) % 3][1] - U[(i + 2) % 3][0] * U[(i + 1) % 3][1]; } }
  return [arr(U, 'f8'), arr(w.slice(0, k), 'f8'), arr(Vt.slice(0, m < n ? k : n), 'f8')];
}

// ------------------------------------------------------------------ math, cv2 y lo demas
export const $math = { pi: Math.PI, sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, atan2: Math.atan2, atan: Math.atan, acos: Math.acos, asin: Math.asin, exp: Math.exp, log: Math.log, hypot: (...a) => Math.sqrt(a.reduce((p, v) => p + v * v, 0)), floor: Math.floor, ceil: Math.ceil, degrees: (x) => (x * 180) / Math.PI, radians: (x) => (x * Math.PI) / 180, fabs: Math.abs, copysign: (a, b) => (b < 0 || Object.is(b, -0) ? -Math.abs(a) : Math.abs(a)), isfinite: Number.isFinite, inf: Infinity };
export const $cv2 = {
  Rodrigues(r) {
    r = arr(r);
    if (r.size === 3) { const [x, y, z] = r.sec(), t = Math.sqrt(x * x + y * y + z * z); if (t < 2.220446049250313e-16) return [$np.eye(3), null]; const c = Math.cos(t), s = Math.sin(t), k = 1 - c, a = x / t, b = y / t, d = z / t; return [arr([[c + k * a * a, k * a * b - s * d, k * a * d + s * b], [k * a * b + s * d, c + k * b * b, k * b * d - s * a], [k * a * d - s * b, k * b * d + s * a, c + k * d * d]], 'f8'), null]; }
    const [U, , Vt] = svd(r); let R = $.matmul(U, Vt); if ($np.linalg.det(R) < 0) { const u = copia(U); for (let i = 0; i < 3; i++) u.d[i * 3 + 2] *= -1; R = $.matmul(u, Vt); }
    const g = R.sec(), rx = g[7] - g[5], ry = g[2] - g[6], rz = g[3] - g[1], s = Math.sqrt((rx * rx + ry * ry + rz * rz) * 0.25), c = Math.min(1, Math.max(-1, (g[0] + g[4] + g[8] - 1) * 0.5)), t = Math.acos(c); let v;
    if (s < 1e-5) { if (c > 0) v = [0, 0, 0]; else { let q = Math.sqrt(Math.max((g[0] + 1) * 0.5, 0)), w = Math.sqrt(Math.max((g[4] + 1) * 0.5, 0)) * (g[1] < 0 ? -1 : 1), e = Math.sqrt(Math.max((g[8] + 1) * 0.5, 0)) * (g[2] < 0 ? -1 : 1); if (Math.abs(q) < Math.abs(w) && Math.abs(q) < Math.abs(e) && g[5] > 0 !== w * e > 0) e = -e; const f = t / Math.sqrt(q * q + w * w + e * e); v = [q * f, w * f, e * f]; } } else { const k = t / (2 * s); v = [rx * k, ry * k, rz * k]; }
    return [arr(v, 'f8').$reshape(3, 1), null];
  },
  convexHull(p) { p = arr(p); const P = [...p.$reshape(-1, 2)].map((v) => [...v]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (P.length < 3) return arr(P, 'f4'); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), m = (l) => { const r = []; for (const q of l) { while (r.length > 1 && c(r[r.length - 2], r[r.length - 1], q) <= 0) r.pop(); r.push(q); } r.pop(); return r; }; return arr([...m(P), ...m([...P].reverse())], 'f4').$reshape(-1, 1, 2); },
  pointPolygonTest(h, q, dist) { const P = [...arr(h).$reshape(-1, 2)].map((v) => [...v]), n = P.length, [x, y] = q; let d = Infinity, den = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [ax, ay] = P[j], [bx, by] = P[i], ux = bx - ax, uy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1))); d = Math.min(d, Math.hypot(x - ax - t * ux, y - ay - t * uy)); if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) den = !den; } return dist ? (den ? d : -d) : d === 0 ? 0 : den ? 1 : -1; },
};
export const $json = { load: (f) => $.deJson(JSON.parse(f.texto)), loads: (s) => $.deJson(cad(s) ? JSON.parse(s) : s), dump(x, f) { if ($.guarda) $.guarda(f.nombre, JSON.stringify(x instanceof PD ? Object.fromEntries($.items(x)) : x)); }, dumps: (x) => JSON.stringify(x) };
export const $os = { path: { exists: (r) => limpia(r) in $.archivos, join: (...a) => a.join('/'), dirname: (r) => r.split('/').slice(0, -1).join('/'), abspath: (r) => r, basename: limpia, isdir: () => false, isfile: (r) => limpia(r) in $.archivos }, environ: new PD(), name: 'web', listdir: () => [], getcwd: () => '.', remove() {} };
export const $sys = { argv: [], path: [], modules: new PD(), platform: 'web' };
export const $time = { time: () => Date.now() / 1000, perf_counter: () => performance.now() / 1000, strftime: () => '', sleep() {}, monotonic: () => performance.now() / 1000 };
export const $collections = { deque: (...a) => { const k = kwde(a), r = new Cola(); const m = k.maxlen !== undefined ? k.maxlen : a[1]; Object.defineProperty(r, 'maxlen', { value: m ?? null, enumerable: false }); if (a[0] != null) r.$extend(a[0]); return r; } };
export const $copy = { copy: (x) => (Array.isArray(x) ? [...x] : x instanceof PD ? x.$copy() : Object.assign(Object.create(Object.getPrototypeOf(x)), x)) };
export const $argparse = {}, $sf = {}, $platform = { system: () => 'web' }, $glob = {}, $threading = {}, $sd = {}, $types = {};

// ------------------------------------------------------------------ la parte en C (rapido.wasm)
const TAM = { d: 8, i: 4, p: 4 };
export const $ctypes = { c_double: { ctipo: 'd' }, c_int32: { ctipo: 'i' }, c_int: { ctipo: 'i' }, c_void_p: { ctipo: 'p' }, byref: (x) => x, w: null, anillo: 0, sitio: 0, pend: new Map() };
const vista = (T, p, n) => new T($ctypes.w.memory.buffer, p, n);
$ctypes.cargar = async (bytes) => { const { instance } = await WebAssembly.instantiate(bytes, { wasi_snapshot_preview1: { random_get: () => 0 } }); $ctypes.w = instance.exports; if ($ctypes.w._initialize) $ctypes.w._initialize(); $ctypes.w.soltar($ctypes.w.pedir(24 << 20)); $ctypes.anillo = $ctypes.w.pedir($ctypes.TAMANIO); $ctypes.sitio = 0; };
$ctypes.TAMANIO = 6 << 20;
const bytesDe = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
$ctypes.enC = (shape, dt) => { const n = prod(shape), p = $ctypes.w.pedir(n * TA[dt].BYTES_PER_ELEMENT), r = new ND(vista(TA[dt], p, n), shape, dt); r.c = p; return r; };
$ctypes.dir = (a) => { if (a.c !== undefined) { if (a.d.buffer !== $ctypes.w.memory.buffer) a.d = vista(TA[a.dtype], a.c, a.size); return a.c; } const s = a.dtype === 'i8' ? Int32Array.from(a.sec()) : a.sec(), n = (s.byteLength + 15) & ~15; if ($ctypes.sitio + n > $ctypes.TAMANIO) $ctypes.sitio = 0; const p = $ctypes.anillo + $ctypes.sitio; $ctypes.sitio += n; vista(Uint8Array, p, s.byteLength).set(bytesDe(s)); $ctypes.pend.set(p, a); return p; };
$ctypes.fijo = (a) => { const s = a.dtype === 'i8' ? Int32Array.from(a.sec()) : a.sec(), p = $ctypes.w.pedir((s.byteLength + 15) & ~15); vista(Uint8Array, p, s.byteLength).set(bytesDe(s)); return p; };
const plano = (f) => { if (f.$plano) return f.$plano; const d = []; let o = 0, al = 4; for (const [n, t] of f._fields_) { const z = TAM[t.ctipo], k = t.n; al = Math.max(al, z); o = Math.ceil(o / z) * z; d.push([n, t.ctipo, k, o]); o += z * (k || 1); } return (f.$plano = { d, tam: Math.ceil(o / al) * al }); };
class Estructura {
  $nace(f, donde) {
    const { d, tam } = plano(f); this.$p = donde ?? $ctypes.w.pedir(tam); vista(Uint8Array, this.$p, tam).fill(0);
    for (const [n, t, k, q] of d) { const T = t === 'd' ? Float64Array : Int32Array, p = this.$p + q; if (k) { const v = { $set: (i, x) => { const a = vista(T, p, k); [...$.iter(x)].forEach((y, j) => { a[j] = y; }); }, $get: (i) => { const a = vista(T, p, k); return typeof i === 'number' ? a[i] : [...a]; } }; Object.defineProperty(this, n, { get: () => v, set: (x) => v.$set(null, x) }); } else Object.defineProperty(this, n, { get: () => vista(T, p, 1)[0], set: (x) => { vista(T, p, 1)[0] = x; } }); }
  }
}
// n seguidas: de numeros (se piden en el anillo, son para una sola llamada) o de estructuras (quedan)
$ctypes.varias = (t, n) => { if (t._fields_) return () => { const { tam } = plano(t), p = $ctypes.w.pedir(tam * n), r = []; for (let i = 0; i < n; i++) { const o = Object.create(t.$C.prototype); o.$nace(t, p + i * tam); r.push(o); } r.$p = p; return r; }; const f = (...x) => ({ $p: $ctypes.dir(arr(x, t.ctipo === 'd' ? 'f8' : 'i4')) }); f.ctipo = t.ctipo; f.n = n; return f; };
{ const f = (v) => { const p = $ctypes.w.pedir(4); vista(Int32Array, p, 1)[0] = v; return { $p: p, get value() { return vista(Int32Array, p, 1)[0]; } }; }; f.ctipo = 'i'; let uno_ = null; $ctypes.c_int32 = (v) => { if (!uno_) uno_ = f(0); vista(Int32Array, uno_.$p, 1)[0] = v; return uno_; }; $ctypes.c_int32.ctipo = 'i'; }
$ctypes.addressof = (x) => x.$p;
$ctypes.Structure = { $C: Estructura };
$ctypes.fijas = new Map();
const SALE = { r_normales: [5], r_poner: [6, 7], r_vertices: [6], r_huesos: [11], r_juntar: [0], r_detalles: [11, 12, 13, 14], r_palabra: [5] };
$ctypes.LIB = new Proxy({}, { get: (_, n) => (...a) => { const q = a.map((x) => (x != null && typeof x === 'object' && typeof x.$p === 'number' ? x.$p : x === null ? 0 : x === true ? 1 : x === false ? 0 : x)), r = $ctypes.w[n](...q); for (const i of SALE[n] || []) { const x = $ctypes.pend.get(q[i]); if (x) { const T = TA[x.dtype], v = vista(T, q[i], x.size); if (x.cont()) x.d.set(v, x.o); else throw new Error('salida salteada'); } } $ctypes.pend.clear(); return r; } });
$ctypes.util = {}; $ctypes.CDLL = () => $ctypes.LIB;
$.nuevo = nuevo; $.copia = copia; $.arreglo = arr; $.ND = ND; $.PD = PD;
