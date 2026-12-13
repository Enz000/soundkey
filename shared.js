'use strict';
// Shared by the popup (script tag), the SoundCloud content script and the
// service worker (importScripts).

const NOTE_FR = {
  C: 'Do', 'C#': 'Do♯', Db: 'Ré♭', D: 'Ré', 'D#': 'Ré♯', Eb: 'Mi♭', E: 'Mi', F: 'Fa',
  'F#': 'Fa♯', Gb: 'Sol♭', G: 'Sol', 'G#': 'Sol♯', Ab: 'La♭', A: 'La', 'A#': 'La♯', Bb: 'Si♭', B: 'Si',
};

// "La min", "Fa♯ maj"…
function shortKey(key, scale) {
  return `${NOTE_FR[key] ?? key} ${scale === 'minor' ? 'min' : 'maj'}`;
}

// Runs in a SoundCloud page: reads the track shown in the player bar.
// Self-contained, so the popup can also inject it with chrome.scripting.
function readPlayerBar() {
  const link = document.querySelector('.playbackSoundBadge__titleLink');
  if (!link) return null;
  const artist = document.querySelector('.playbackSoundBadge__lightLink');
  const art = document.querySelector('.playbackSoundBadge__avatar .image span, .playbackSoundBadge .sc-artwork');
  const bg = art ? getComputedStyle(art).backgroundImage.match(/url\(["']?(.*?)["']?\)/) : null;
  return {
    title: link.title || link.textContent.trim(),
    url: link.href,
    artist: artist ? (artist.title || artist.textContent.trim()) : '',
    artwork: bg ? bg[1] : null,
  };
}

// Data read from a web page: keep only plain http(s) links.
function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

function cleanText(text, max = 200) {
  return typeof text === 'string' ? text.trim().slice(0, max) : '';
}

// Track info as stored in the state and the history. `fallback` (tab title and
// address) fills in when the page has no SoundCloud player bar.
function normalizeTrack(track, fallback = {}) {
  return {
    title: cleanText(track?.title) || cleanText(fallback.title) || 'Morceau inconnu',
    artist: cleanText(track?.artist),
    url: safeUrl(track?.url) ?? safeUrl(fallback.url),
    artwork: safeUrl(track?.artwork),
  };
}
