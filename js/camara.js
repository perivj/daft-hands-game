// camara.js - la camara y la lectura de las manos
export const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0', MODELO = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
export class Lector {                       // en un hilo aparte; si el navegador no puede, en la pagina
  static async abre(mp = MP, modelo = MODELO) { const l = new Lector(); l.de = [mp, modelo]; try { await l.hilo(mp, modelo); } catch (e) { console.warn('manos en la pagina:', e.message); if (l.w) l.w.terminate(); l.w = null; await l.aca(mp, modelo); } return l; }
  hilo(mp, modelo) { return new Promise((ok, no) => { if (typeof OffscreenCanvas === 'undefined' || !window.createImageBitmap) return no(new Error('sin OffscreenCanvas')); const w = (this.w = new Worker(new URL('./lector.js', import.meta.url), { type: 'module' })), t = setTimeout(() => no(new Error('tarda mucho')), 60000); w.onerror = (e) => { clearTimeout(t); no(new Error(e.message || 'hilo')); }; w.onmessage = ({ data }) => { if (data.listo) { clearTimeout(t); this.quien = data.listo + ' (hilo)'; w.onmessage = (q) => this.llega(q.data); w.onerror = null; ok(); } else if (data.error) { clearTimeout(t); no(new Error(data.error)); } }; w.postMessage({ arma: mp, modelo }); }); }
  async aca(mp, modelo) { const { FilesetResolver, HandLandmarker } = await import(mp + '/vision_bundle.mjs'), F = await FilesetResolver.forVisionTasks(mp + '/wasm'); const op = (d) => ({ baseOptions: { modelAssetPath: modelo, delegate: d }, runningMode: 'VIDEO', numHands: 2 }); try { this.L = await HandLandmarker.createFromOptions(F, op('GPU')); this.quien = 'GPU'; } catch (e) { this.L = await HandLandmarker.createFromOptions(F, op('CPU')); this.quien = 'CPU'; } }
  llega(d) { this.ocupado = false; if (d.error) { this.fallas = (this.fallas || 0) + 1; if (this.fallas === 1) console.warn('lectura:', d.error); if (this.fallas === 6 && this.w) { this.w.terminate(); this.w = null; this.ocupado = true; this.aca(...this.de).then(() => { this.ocupado = false; }); } return; } this.fallas = 0; this.ms = d.ms; if (this.da) this.da(d); }
  async lee(video, t) {
    if (this.ocupado) return; this.ocupado = true;
    if (this.w) { try { const img = await createImageBitmap(video); this.w.postMessage({ img, t }, [img]); } catch (e) { this.ocupado = false; } }
    else { const a = performance.now(), r = this.L.detectForVideo(video, t); this.llega({ landmarks: r.landmarks, worldLandmarks: r.worldLandmarks, handedness: r.handedness || r.handednesses, w: video.videoWidth, h: video.videoHeight, t, ms: performance.now() - a }); }
  }
}
export class Camara {
  static async abre() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { const e = new Error('sin camara'); e.name = 'NoSePuede'; throw e; }
    const pide = (v) => navigator.mediaDevices.getUserMedia({ video: v, audio: false }); let s;
    try { s = await pide({ width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 }, facingMode: 'user' }); } catch (e) { if (e.name !== 'OverconstrainedError') throw e; s = await pide(true); }
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.srcObject = s; await v.play(); const c = new Camara(); c.v = v; c.s = s; return c;
  }
  // avisa con cada cuadro nuevo de la camara
  cada(f) { const v = this.v; let u = 0; const da = () => { const t = performance.now(); if (t > u) { u = t; f(v, t); } }; if (v.requestVideoFrameCallback) { const s = () => { da(); v.requestVideoFrameCallback(s); }; v.requestVideoFrameCallback(s); } else { let a = -1; const s = () => { if (v.currentTime !== a) { a = v.currentTime; da(); } requestAnimationFrame(s); }; s(); } }
}
