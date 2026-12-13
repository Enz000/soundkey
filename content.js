'use strict';
// SoundCloud page: a small button above the player bar. It shows the BPM and
// key of the track playing when it is in the history, otherwise starts an analysis.

(() => {
  const STYLE = `
    :host { all: initial; }
    .widget {
      position: fixed; right: 16px; bottom: 64px; z-index: 2147483000;
      display: flex; align-items: center; gap: 8px; max-width: 300px;
      padding: 8px 12px; border: 0; border-radius: 999px;
      font: 600 13px/1.3 system-ui, -apple-system, sans-serif;
      background: #ff5500; color: #fff; cursor: pointer;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
    }
    .widget:hover:not(:disabled) { filter: brightness(1.08); }
    .widget:focus-visible { outline: 2px solid #111; outline-offset: 2px; }
    .widget:disabled { cursor: default; }
    .widget.result { background: #1b1b1d; }
    .widget.error { background: #fff; color: #b3261e; border-radius: 12px; text-align: left; font-weight: 500; }
    .bpm { font-variant-numeric: tabular-nums; }
    .badge { padding: 1px 6px; border-radius: 999px; background: #ff5500; color: #fff; font-size: 11px; }
    .muted { opacity: 0.7; font-weight: 500; }
  `;

  const host = document.createElement('div');
  host.id = 'bpm-key-extension';
  const root = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = STYLE;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'widget';
  root.append(style, button);

  let myTabId = null;
  let state = null;
  let history = [];
  let track = null; // track in the player bar
  let tick = null;

  const alive = () => Boolean(chrome.runtime?.id); // false once the extension is reloaded

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text;
    return node;
  }

  function isMine(s) {
    return s && s.tabId === myTabId;
  }

  function isBusy(s) {
    if (!s || (s.status !== 'recording' && s.status !== 'analyzing')) return false;
    // A run that should have ended long ago was interrupted.
    return Date.now() - s.updatedAt < ((s.duration ?? 30) + 60) * 1000;
  }

  function render() {
    clearInterval(tick);
    if (!track) {
      host.remove();
      return;
    }
    if (!host.isConnected) document.documentElement.append(host);

    button.className = 'widget';
    button.disabled = false;
    button.title = '';

    if (isBusy(state)) {
      button.disabled = true;
      if (!isMine(state)) {
        button.replaceChildren(el('span', 'muted', 'Analyse en cours dans un autre onglet'));
      } else if (state.status === 'analyzing') {
        button.replaceChildren('Analyse…');
      } else {
        const update = () => {
          const left = Math.max(0, Math.ceil(state.duration - (Date.now() - state.startedAt) / 1000));
          button.replaceChildren(`Écoute… ${left} s`);
        };
        update();
        tick = setInterval(update, 500);
      }
      return;
    }

    if (isMine(state) && state.status === 'error' && state.track?.url === track.url) {
      button.classList.add('error');
      button.title = 'Cliquer pour relancer';
      button.replaceChildren(state.message);
      return;
    }

    const known = history.find((h) => h.url && h.url === track.url);
    if (known) {
      button.classList.add('result');
      button.title = "Relancer l'analyse de ce morceau";
      const parts = [el('span', 'bpm', `${known.bpm} BPM`)];
      if (known.key) {
        parts.push(el('span', 'muted', '·'), el('span', '', shortKey(known.key, known.scale)));
        if (known.camelot) parts.push(el('span', 'badge', known.camelot));
      }
      button.replaceChildren(...parts);
      return;
    }

    button.replaceChildren('BPM & gamme');
    button.title = 'Écouter 30 s pour trouver le BPM et la gamme';
  }

  button.addEventListener('click', () => {
    if (!alive() || !track) return;
    button.disabled = true;
    chrome.runtime.sendMessage({ target: 'background', type: 'start', track });
  });

  // The player bar has no event for track changes: check it once a second.
  function watchPlayerBar() {
    if (!alive()) {
      host.remove();
      return;
    }
    const bar = readPlayerBar();
    const next = bar ? normalizeTrack(bar) : null;
    if (next?.url !== track?.url || next?.title !== track?.title) {
      track = next;
      render();
    } else if (track && !host.isConnected) {
      render(); // the page replaced the DOM around us
    }
    setTimeout(watchPlayerBar, 1000);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'session' && changes.state) state = changes.state.newValue;
    else if (area === 'local' && changes.history) history = changes.history.newValue ?? [];
    else return;
    render();
  });

  Promise.all([
    chrome.runtime.sendMessage({ target: 'background', type: 'whoami' }),
    chrome.storage.session.get('state'),
    chrome.storage.local.get('history'),
  ]).then(([me, s, h]) => {
    myTabId = me?.tabId ?? null;
    state = s.state ?? null;
    history = h.history ?? [];
    watchPlayerBar();
  });
})();
