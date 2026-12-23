// lector.js - MediaPipe leyendo las manos, aparte de la pagina para que el dibujo no se trabe. Nada sale de esta computadora
let L = null;
onmessage = async ({ data: m }) => {
  try {
    if (m.arma) {
      const { FilesetResolver, HandLandmarker } = await import(m.arma + '/vision_bundle.mjs'), F = await FilesetResolver.forVisionTasks(m.arma + '/wasm', true);
      const op = (delegate) => ({ baseOptions: { modelAssetPath: m.modelo, delegate }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: 0.5, minHandPresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
      const prueba = new OffscreenCanvas(320, 240); prueba.getContext('2d').fillRect(0, 0, 320, 240); let quien = m.quien || 'GPU';
      try { L = await HandLandmarker.createFromOptions(F, op(quien)); L.detectForVideo(prueba, 1); } catch (e) { if (quien === 'CPU') throw e; quien = 'CPU'; L = await HandLandmarker.createFromOptions(F, op('CPU')); L.detectForVideo(prueba, 1); }
      postMessage({ listo: quien });
    } else if (m.img) { const t = performance.now(), r = L.detectForVideo(m.img, m.t), w = m.img.width, h = m.img.height; m.img.close(); postMessage({ lee: 1, landmarks: r.landmarks, worldLandmarks: r.worldLandmarks, handedness: r.handedness || r.handednesses, w, h, t: m.t, ms: performance.now() - t }); }
  } catch (e) { if (m.img && m.img.close) m.img.close(); postMessage({ error: String((e && e.message) || e), en: m.arma ? 'arma' : 'lee' }); }
};
