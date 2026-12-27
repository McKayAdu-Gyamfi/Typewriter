const DOC_KEY = 'typewriter.docs.v1';
const PREF_KEY = 'typewriter.prefs.v1';

export const DEFAULT_PREFS = {
  // the page
  stock: 'ivory',
  // the carriage
  carriage: true,
  puck: 'gunmetal',
  puckTint: 'none',
  rail: 'steel',
  flash: true,
  flashStrength: 0.7,

  sound: true,
  volume: 0.75,
  ambience: 'none',
  ambienceLevel: 0.45,
  marginBell: true,
  typeSize: 17,
  leading: 2.0,
  measure: 64, // characters per line
  anchor: 0.74, // where the live line sits, as a fraction of the window
  fade: 'soft', // the only lines you read clearly are the ones you just wrote — not a setting
  compose: false, // forward-only: the carriage will not go back
  goal: 500,
};

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode, quota, or no storage at all — the session still works */
  }
};

export const loadPrefs = () => ({ ...DEFAULT_PREFS, ...read(PREF_KEY, {}) });
export const savePrefs = (prefs) => write(PREF_KEY, prefs);

export function loadDocs() {
  const docs = read(DOC_KEY, null);
  if (Array.isArray(docs) && docs.length) return docs;
  return [newDoc()];
}

export const saveDocs = (docs) => write(DOC_KEY, docs);

export function newDoc(title = 'Untitled') {
  const now = Date.now();
  return { id: `d${now}${Math.random().toString(36).slice(2, 7)}`, title, text: '', created: now, updated: now };
}

/* ------------------------------------------------------------------ stats */

const WORD_RE = /[^\s]+/g;

export function countWords(text) {
  if (!text) return 0;
  const m = text.match(WORD_RE);
  return m ? m.length : 0;
}

export function stats(text) {
  const words = countWords(text);
  return {
    words,
    characters: text.length,
    paragraphs: text.trim() ? text.split(/\n{1,}/).filter((p) => p.trim()).length : 0,
    minutes: Math.max(1, Math.round(words / 220)),
  };
}

/** The title a piece gives itself: its first real line. */
export function deriveTitle(text) {
  const line = (text || '').split('\n').find((l) => l.trim());
  if (!line) return 'Untitled';
  const clean = line.trim().replace(/^#+\s*/, '');
  return clean.length > 48 ? `${clean.slice(0, 48).trimEnd()}…` : clean;
}

export function formatClock(ms) {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

export function formatDate(ts) {
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const sameYear = d.getFullYear() === now.getFullYear();
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function download(filename, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
