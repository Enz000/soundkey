// BPM + key analysis with Essentia.js. Plain script: used by sandbox.html
// (global `analyzeAudio`) and by the Node test (module.exports).
(function (root) {
  'use strict';

  // RhythmExtractor2013 has no sampleRate parameter: it assumes 44100 Hz.
  const ANALYSIS_RATE = 44100;
  // Detected tempos outside this range are halved/doubled into it.
  const MIN_BPM = 75;
  const MAX_BPM = 180;

  const PITCH_CLASS = {
    C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6,
    G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
  };
  // Camelot number for each pitch class (index = pitch class).
  const CAMELOT_MAJOR = [8, 3, 10, 5, 12, 7, 2, 9, 4, 11, 6, 1];
  const CAMELOT_MINOR = [5, 12, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10];

  function camelot(key, scale) {
    const pc = PITCH_CLASS[key];
    if (pc === undefined) return null;
    return scale === 'minor' ? CAMELOT_MINOR[pc] + 'A' : CAMELOT_MAJOR[pc] + 'B';
  }

  function foldTempo(bpm) {
    if (!(bpm > 0)) return bpm;
    while (bpm < MIN_BPM) bpm *= 2;
    while (bpm >= MAX_BPM) bpm /= 2;
    return bpm;
  }

  // The extractor's bpm is quantized to its onset-frame grid (~2 BPM steps
  // near 170). A least-squares fit of the beat positions is much finer.
  function refineTempo(bpm, ticks) {
    if (!(bpm > 0) || ticks.length < 8) return bpm;
    const period = 60 / bpm;
    // Number each tick by beat index so a missed beat doesn't skew the fit.
    const idx = [0];
    for (let i = 1; i < ticks.length; i++) {
      idx.push(idx[i - 1] + Math.max(1, Math.round((ticks[i] - ticks[i - 1]) / period)));
    }
    const n = ticks.length;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (let i = 0; i < n; i++) {
      sx += idx[i]; sy += ticks[i]; sxx += idx[i] * idx[i]; sxy += idx[i] * ticks[i];
    }
    const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    const refined = 60 / slope;
    // Keep the extractor's value if the fit disagrees by more than 4 %.
    return Math.abs(refined - bpm) / bpm < 0.04 ? refined : bpm;
  }

  function resample(samples, fromRate, toRate) {
    if (fromRate === toRate) return samples;
    const ratio = fromRate / toRate;
    const out = new Float32Array(Math.floor(samples.length / ratio));
    for (let i = 0; i < out.length; i++) {
      const pos = i * ratio;
      const i0 = Math.floor(pos);
      const i1 = Math.min(i0 + 1, samples.length - 1);
      const t = pos - i0;
      out[i] = samples[i0] * (1 - t) + samples[i1] * t;
    }
    return out;
  }

  function rms(samples) {
    let sum = 0;
    for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
    return Math.sqrt(sum / samples.length);
  }

  // samples: mono Float32Array. Returns {bpm, rawBpm, bpmConfidence, key, scale, keyStrength, camelot}.
  function analyzeAudio(essentia, samples, sampleRate) {
    const audio = resample(samples, sampleRate, ANALYSIS_RATE);
    if (audio.length < ANALYSIS_RATE * 5) throw new Error('Pas assez de son enregistré (moins de 5 s).');
    if (rms(audio) < 1e-4) throw new Error("Aucun son capté : le morceau est-il bien en train de jouer ?");

    const signal = essentia.arrayToVector(audio);
    try {
      const rhythm = essentia.RhythmExtractor2013(signal, 208, 'multifeature', 40);
      const ticks = rhythm.ticks.size() > 0 ? essentia.vectorToArray(rhythm.ticks) : new Float32Array(0);
      for (const name of ['ticks', 'estimates', 'bpmIntervals']) {
        if (rhythm[name] && rhythm[name].delete) rhythm[name].delete();
      }
      const bpm = refineTempo(rhythm.bpm, ticks);
      // 'edma' profile: tuned for electronic music, the bulk of SoundCloud.
      const key = essentia.KeyExtractor(
        signal, true, 4096, 4096, 12, 3500, 60, 25, 0.2, 'edma', ANALYSIS_RATE
      );
      return {
        bpm: Math.round(foldTempo(bpm)),
        rawBpm: bpm,
        bpmConfidence: rhythm.confidence,
        key: key.key,
        scale: key.scale,
        keyStrength: key.strength,
        camelot: camelot(key.key, key.scale),
      };
    } finally {
      signal.delete();
    }
  }

  const api = { analyzeAudio, camelot, foldTempo, resample, ANALYSIS_RATE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BpmKey = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
