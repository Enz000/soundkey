'use strict';
let essentia;
try {
  essentia = new Essentia(exports.EssentiaWASM);
  parent.postMessage({ type: 'ready' }, '*');
} catch (e) {
  parent.postMessage({ type: 'error', message: "Échec du chargement d'Essentia : " + e }, '*');
}

window.addEventListener('message', (event) => {
  if (event.source !== parent || event.data?.type !== 'analyze') return;
  try {
    const result = BpmKey.analyzeAudio(essentia, event.data.samples, event.data.sampleRate);
    parent.postMessage({ type: 'result', result }, '*');
  } catch (e) {
    parent.postMessage({ type: 'error', message: e.message || String(e) }, '*');
  }
});
