// letras.js - el texto arriba de la imagen, igual que en TouchDesigner: serif blanca con su sombrita, centrada
const FU = 'Constantia, Gelasio, Georgia, serif';
export class Letras {
  constructor(lienzo, placa) { this.l = lienzo; this.c = lienzo.getContext('2d'); this.placa = placa; this.ult = null; this.zonas = []; }
  medida(w, h) { w = Math.round(w); h = Math.round(h); if (this.l.width !== w || this.l.height !== h) { this.l.width = w; this.l.height = h; this.pinta(this.ult); } }
  // lineas: [texto, tamano, lugar desde el centro (y), corrimiento (x)], todo en altos de la imagen
  lineas(L, k = 1) {
    if (k <= 0.02) return; const c = this.c, H = this.l.height, W = this.l.width;
    for (const [txt, px, dy, dx = 0] of L) {
      c.font = `400 ${px * H}px ${FU}`; const m = c.measureText(txt), x = W / 2 + dx * H - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, y = H / 2 + dy * H + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      c.save(); c.globalAlpha = 0.55 * k; c.fillStyle = '#000'; c.shadowColor = '#000'; c.shadowBlur = 0.0267 * H; for (let i = 0; i < 3; i++) c.fillText(txt, x, y); c.restore();
      c.globalAlpha = k; c.fillStyle = 'rgb(235,235,235)'; c.fillText(txt, x, y); c.globalAlpha = 1;
      if (k > 0.2) this.zonas.push([txt, W / 2 / H + dx, 0.5 + dy, (m.width / H) * 0.5 + 0.03, px * 0.5 + 0.03]);
    }
  }
  toca(x, y) { const z = this.zonas.find((q) => Math.abs(x - q[1]) < q[3] && Math.abs(y - q[2]) < q[4]); return z ? z[0] : null; }        // que texto hay ahi (x e y en altos)
  pinta(t) {
    this.ult = t; const c = this.c, W = this.l.width, H = this.l.height, dedo = this.dedo; c.clearRect(0, 0, W, H); this.zonas = []; if (!t) return; const q = t.clave, AN = 4 / 3;
    if (q[0] === 'placa') { const k = (0.95 * q[1]) / 40; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.globalAlpha = k; c.drawImage(this.placa, (W - H * AN) / 2, 0, H * AN, H); c.globalAlpha = 1; return; }
    if (t.estado === 'ESPERA') {
      const k = q[1] / 24; this.lineas([['Daft Hands Game', 0.085, -0.045], ['Harder, Better, Faster, Stronger', 0.04, 0.035]], k);
      for (const [n, s, dx, e] of [['WORK', 'practice', -0.21, 0], ['HARDER', t.vidas + ' lives', 0.21, 0.004]]) this.lineas([[n, 0.05, 0.265, dx * AN], [s, 0.028, 0.312 - e, dx * AN]], k * (t.modo === n ? 1 : 0.3));
      this.lineas([[t.punos ? 'Now shake them' : 'Left or right index up to choose, shake both fists to start', 0.032, 0.435]], k);
    } else if (t.estado === 'TOCANDO') { if (q[1]) this.lineas([[q[1], 0.034, 0.435]]); if (q[2] > 0) this.lineas([[dedo ? 'Tap here to reset' : 'R - to reset', 0.034, -0.434, -0.75 + (dedo ? 0.19 : 0.14)]], (0.85 * q[2]) / 9);
    } else if (t.estado === 'MUERTE') this.lineas([['Game Over', 0.085, 0]]);
    else if (t.estado === 'FIN') this.lineas([[t.fallos ? 'Keep working' : 'You did it', 0.085, -0.045], [`${t.aciertos} / ${t.aciertos + t.fallos}`, 0.04, 0.035]]);
  }
}
