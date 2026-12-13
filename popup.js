'use strict';


const $ = (id) => document.getElementById(id);
let tick;

function render(state) {
  clearInterval(tick);
  const status = state?.status ?? 'idle';
  // A run that should have ended long ago was interrupted (e.g. extension reloaded).
  const stale = (status === 'recording' || status === 'analyzing')
    && Date.now() - state.updatedAt > ((state.duration ?? 30) + 60) * 1000;
  const busy = !stale && (status === 'recording' || status === 'analyzing');

  $('analyze').disabled = busy;
  $('progress').hidden = !busy;
  $('error').hidden = status !== 'error' && !stale;
  $('error').textContent = stale ? "L'analyse précédente a été interrompue. Relance-la." : state?.message ?? '';

  if (status === 'recording' && !stale) {
    const update = () => {
      const elapsed = (Date.now() - state.startedAt) / 1000;
      const left = Math.max(0, Math.ceil(state.duration - elapsed));
      $('progress-label').textContent = `Écoute en cours… ${left} s`;
      $('progress-bar').value = Math.min(1, elapsed / state.duration);
    };
    update();
    tick = setInterval(update, 250);
  } else if (status === 'analyzing' && !stale) {
    $('progress-label').textContent = 'Analyse…';
    $('progress-bar').removeAttribute('value'); // indeterminate
  }

  const result = status === 'done' ? state.result : null;
  $('result').hidden = !result;
  if (result) showResult(result);

  const track = (busy || status === 'done') ? state.track : null;
  $('track').hidden = !track;
  if (track) {
    $('track').replaceChildren(track.title);
    if (track.artist) $('track').append(el('span', 'artist', ` · ${track.artist}`));
    $('track').title = track.artist ? `${track.title} · ${track.artist}` : track.title;
  }
}

function showResult(r) {
  $('bpm').textContent = r.bpm;
  // multifeature confidence: 0–5.32, below ~1.5 the tempo is unreliable.
  const bpmUnsure = r.bpmConfidence < 1.5;
  $('bpm-alt').innerHTML = '';
  if (bpmUnsure) $('bpm-alt').append(Object.assign(document.createElement('span'), {
    className: 'uncertain', textContent: 'Incertain · ',
  }));
  // Half/double-tempo is the typical error; offer only plausible alternatives.
  const alts = [Math.round(r.bpm / 2), r.bpm * 2].filter((b) => b >= 60 && b <= 200);
  $('bpm-alt').append(alts.length ? `Si ça sonne faux : ${alts.join(' ou ')}` : '');

  const scaleFr = r.scale === 'minor' ? 'mineur' : 'majeur';
  $('key').textContent = `${NOTE_FR[r.key] ?? r.key} ${scaleFr}`;
  $('camelot').textContent = r.camelot ?? '';
  $('camelot').hidden = !r.camelot;
  $('key-en').textContent = `${r.key} ${r.scale}` + (r.keyStrength < 0.5 ? ' · incertain' : '');
}

// Track playing in the tab: from SoundCloud's player bar, else the tab's title and address.
async function currentTrack(tab) {
  let bar = null;
  try {
    const [injection] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: readPlayerBar });
    bar = injection?.result ?? null;
  } catch {
    // Not scriptable (chrome:// page…).
  }
  return normalizeTrack(bar, tab);
}

$('analyze').addEventListener('click', async () => {
  $('analyze').disabled = true;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const track = await currentTrack(tab);
  await chrome.runtime.sendMessage({ target: 'background', type: 'start', tabId: tab.id, track });
});

// --- History tab ---

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function historyItem(entry) {
  const li = el('li');

  // Grey square, with the cover shown only once it has loaded (never a broken image).
  const art = el('div', 'artwork');
  const artwork = safeUrl(entry.artwork);
  if (artwork) {
    const img = el('img');
    img.alt = '';
    img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
    img.src = artwork;
    art.append(img);
  }
  li.append(art);

  const info = el('div', 'info');
  const url = safeUrl(entry.url);
  const title = el(url ? 'a' : 'span', 'title', entry.title);
  if (url) {
    title.href = url;
    title.target = '_blank';
    title.rel = 'noopener noreferrer';
  }
  title.title = entry.title;
  const sub = [entry.artist, dateFormat.format(entry.analyzedAt)].filter(Boolean).join(' · ');
  info.append(title, el('span', 'sub', sub));
  li.append(info);

  const stats = el('div', 'stats');
  const bpmLine = el('div');
  bpmLine.append(el('span', 'bpm', `${entry.bpm} BPM`));
  const remove = el('button', 'remove', '×');
  remove.type = 'button';
  remove.setAttribute('aria-label', `Retirer ${entry.title} de l'historique`);
  remove.addEventListener('click', () => removeFromHistory(entry.id));
  bpmLine.append(remove);
  const keyLine = el('div', 'keyline');
  if (entry.key) {
    keyLine.append(shortKey(entry.key, entry.scale));
    if (entry.camelot) keyLine.append(el('span', 'badge', entry.camelot));
  }
  stats.append(bpmLine, keyLine);
  li.append(stats);
  return li;
}

function renderHistory(history = []) {
  $('history-count').textContent = history.length ? `(${history.length})` : '';
  $('history-empty').hidden = history.length > 0;
  $('history-clear').hidden = history.length === 0;
  $('history-list').replaceChildren(...history.map(historyItem));
}

async function removeFromHistory(id) {
  const { history = [] } = await chrome.storage.local.get('history');
  await chrome.storage.local.set({ history: history.filter((h) => h.id !== id) });
}

$('history-clear').addEventListener('click', async () => {
  if (confirm("Effacer tout l'historique ?")) await chrome.storage.local.set({ history: [] });
});

// --- Tabs ---

const tabs = [$('tab-analyze'), $('tab-history')];

function selectTab(tab) {
  for (const t of tabs) {
    const selected = t === tab;
    t.setAttribute('aria-selected', String(selected));
    t.tabIndex = selected ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !selected;
  }
}

for (const tab of tabs) {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = tabs[(tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    selectTab(next);
    next.focus();
  });
}

chrome.storage.session.get('state').then(({ state }) => render(state));
chrome.storage.local.get('history').then(({ history }) => renderHistory(history));
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'session' && changes.state) render(changes.state.newValue);
  if (area === 'local' && changes.history) renderHistory(changes.history.newValue);
});
