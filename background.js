'use strict';
// Service worker: owns the offscreen document and the shared state that the
// popup displays (chrome.storage.session, so reopening the popup shows it).

importScripts('shared.js');

const OFFSCREEN_URL = 'offscreen.html';
const HISTORY_LIMIT = 200;
const DURATION = 30; // seconds of audio to record

// The SoundCloud content script reads the state to show progress and errors.
chrome.storage.session.setAccessLevel({ accessLevel: 'TRUSTED_AND_UNTRUSTED_CONTEXTS' });

function setState(state) {
  return chrome.storage.session.set({ state: { ...state, updatedAt: Date.now() } });
}

async function openOffscreen() {
  // A leftover document from an interrupted run would hold a stale capture.
  if (await chrome.offscreen.hasDocument()) await chrome.offscreen.closeDocument();
  await chrome.offscreen.createDocument({
    url: OFFSCREEN_URL,
    reasons: ['USER_MEDIA'],
    justification: "Enregistrer le son de l'onglet pour en mesurer le BPM et la gamme.",
  });
}

async function closeOffscreen() {
  if (await chrome.offscreen.hasDocument()) await chrome.offscreen.closeDocument();
}

// Newest first. Re-analyzing a track replaces its previous entry.
async function addToHistory(entry) {
  const { history = [] } = await chrome.storage.local.get('history');
  const others = entry.url ? history.filter((h) => h.url !== entry.url) : history;
  await chrome.storage.local.set({ history: [entry, ...others].slice(0, HISTORY_LIMIT) });
}

async function finish(result) {
  const { state } = await chrome.storage.session.get('state');
  const track = state?.track ?? null;
  await addToHistory({
    id: crypto.randomUUID(),
    analyzedAt: Date.now(),
    title: track?.title ?? 'Morceau inconnu',
    artist: track?.artist ?? '',
    url: track?.url ?? null,
    artwork: track?.artwork ?? null,
    bpm: result.bpm,
    bpmConfidence: result.bpmConfidence,
    key: result.key,
    scale: result.scale,
    keyStrength: result.keyStrength,
    camelot: result.camelot,
  });
  await setState({ status: 'done', result, track, tabId: state?.tabId });
  await closeOffscreen();
}

// Started from the popup or from the button on the SoundCloud page. Chrome
// only allows capturing a tab once the user has clicked the extension's icon
// in it (activeTab); the grant then lasts while the tab stays on the site.
async function start(tabId, track) {
  const base = { tabId, track, duration: DURATION };
  await setState({ ...base, status: 'recording', startedAt: Date.now() });
  try {
    let streamId;
    try {
      streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabId });
    } catch (e) {
      const notInvoked = /not been invoked/i.test(e.message);
      await setState({
        ...base,
        status: 'error',
        code: notInvoked ? 'not-invoked' : 'capture',
        message: notInvoked
          ? "Chrome demande d'abord un clic sur l'icône de l'extension (une fois par onglet), puis relance."
          : `Impossible d'écouter cet onglet : ${e.message}`,
      });
      return;
    }
    await openOffscreen();
    await chrome.runtime.sendMessage({ target: 'offscreen', type: 'start', streamId, duration: DURATION });
  } catch (e) {
    await setState({ ...base, status: 'error', message: e.message || String(e) });
    await closeOffscreen();
  }
}

async function fail(message) {
  const { state } = await chrome.storage.session.get('state');
  await setState({ tabId: state?.tabId, track: state?.track, status: 'error', message });
  await closeOffscreen();
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target !== 'background') return;
  if (message.type === 'whoami') {
    sendResponse({ tabId: sender.tab?.id ?? null });
    return;
  }
  sendResponse(); // acknowledge, so the sender's promise resolves instead of rejecting
  switch (message.type) {
    case 'start': {
      // A content script may only start a capture of its own tab.
      const tabId = sender.tab ? sender.tab.id : message.tabId;
      if (Number.isInteger(tabId)) start(tabId, normalizeTrack(message.track, sender.tab ?? {}));
      break;
    }
    case 'analyzing':
      chrome.storage.session.get('state').then(({ state }) => setState({ ...state, status: 'analyzing' }));
      break;
    case 'result':
      finish(message.result);
      break;
    case 'error':
      fail(message.message);
      break;
  }
});
