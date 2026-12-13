'use strict';
// Offscreen document: captures the tab's audio, keeps it audible, records it,
// then hands the samples to the sandboxed analyzer. Survives the popup closing.

// RhythmExtractor2013 assumes 44100 Hz; Chrome resamples the tab stream for us.
const SAMPLE_RATE = 44100;

const analyzer = document.getElementById('analyzer');
const analyzerReady = new Promise((resolve, reject) => {
  window.addEventListener('message', function onReady(event) {
    if (event.source !== analyzer.contentWindow) return;
    window.removeEventListener('message', onReady);
    if (event.data.type === 'ready') resolve();
    else reject(new Error(event.data.message));
  });
});

function report(message) {
  chrome.runtime.sendMessage({ target: 'background', ...message });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.target !== 'offscreen' || message.type !== 'start') return;
  sendResponse();
  run(message.streamId, message.duration).catch((e) => {
    report({ type: 'error', message: e.message || String(e) });
  });
});

async function run(streamId, duration) {
  const samples = await record(streamId, duration);
  report({ type: 'analyzing' });
  await analyzerReady;
  const result = await analyze(samples);
  report({ type: 'result', result });
}

async function record(streamId, duration) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: streamId } },
    video: false,
  });
  const ctx = new AudioContext({ sampleRate: SAMPLE_RATE });
  try {
    const source = ctx.createMediaStreamSource(stream);
    // Capturing mutes the tab: play the stream back so the user still hears it.
    source.connect(ctx.destination);
    await ctx.audioWorklet.addModule('recorder-worklet.js');
    const recorder = new AudioWorkletNode(ctx, 'recorder', { numberOfOutputs: 0 });
    source.connect(recorder);

    const target = duration * SAMPLE_RATE;
    const out = new Float32Array(target);
    let filled = 0;
    await new Promise((resolve) => {
      recorder.port.onmessage = ({ data }) => {
        const n = Math.min(data.length, target - filled);
        out.set(data.subarray(0, n), filled);
        filled += n;
        if (filled >= target) resolve();
      };
    });
    recorder.port.onmessage = null;
    return out;
  } finally {
    stream.getTracks().forEach((t) => t.stop());
    await ctx.close();
  }
}

function analyze(samples) {
  return new Promise((resolve, reject) => {
    window.addEventListener('message', function onResult(event) {
      if (event.source !== analyzer.contentWindow) return;
      window.removeEventListener('message', onResult);
      if (event.data.type === 'result') resolve(event.data.result);
      else reject(new Error(event.data.message));
    });
    analyzer.contentWindow.postMessage(
      { type: 'analyze', samples, sampleRate: SAMPLE_RATE }, '*', [samples.buffer]
    );
  });
}
