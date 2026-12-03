// Semua akses localStorage lewat sini agar aman saat penyimpanan diblokir browser
const KEYS = { history: 'skd-hist', session: 'skd-sesi-v2', seen: 'skd-seen', name: 'skd-nama', textSize: 'skd-zoom' };
const MAX_HISTORY = 8;
const MAX_SEEN = 500;

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, value); } catch { /* penyimpanan tidak tersedia */ }
}
function readJson(key, fallback) {
  try { return JSON.parse(read(key)) ?? fallback; } catch { return fallback; }
}
const writeJson = (key, value) => write(key, JSON.stringify(value));
function remove(key) {
  try { localStorage.removeItem(key); } catch { /* abaikan */ }
}

export const history = {
  list: () => readJson(KEYS.history, []).filter((e) => e && typeof e === 'object'),
  add: (entry) => writeJson(KEYS.history, [entry, ...history.list()].slice(0, MAX_HISTORY)),
};

// Format sesi versi satu file (kunci lama "skd-sesi") diterjemahkan sekali ke format baru
const LEGACY_SESSION_KEY = 'skd-sesi';
function migrateLegacySession() {
  const old = readJson(LEGACY_SESSION_KEY, null);
  if (!old) return;
  remove(LEGACY_SESSION_KEY);
  if (!Array.isArray(old.qs) || !Array.isArray(old.ans)) return;
  writeJson(KEYS.session, {
    mode: old.m,
    questions: old.qs.map((q) => ({
      subtest: q.s,
      topic: q.c || q.asp || 'Lainnya',
      text: q.q,
      figure: q.fig || '',
      explanation: q.exp,
      options: q.o.map((o) => (o.svg ? { svg: o.svg, score: o.sc } : { text: o.t, score: o.sc })),
    })),
    answers: old.ans,
    current: old.cur || 0,
    endsAt: old.end,
    participantNo: old.nop || 'SIM' + String(Date.now()).slice(-8),
  });
}

export const session = {
  load() {
    migrateLegacySession();
    const s = readJson(KEYS.session, null);
    const valid = s && Array.isArray(s.questions) && Array.isArray(s.answers) && s.questions.length === s.answers.length;
    return valid ? s : null;
  },
  save: (state) => writeJson(KEYS.session, state),
  clear: () => remove(KEYS.session),
};

export const seen = {
  load: () => new Set(readJson(KEYS.seen, [])),
  save: (set) => writeJson(KEYS.seen, [...set].slice(-MAX_SEEN)),
};

export const preferences = {
  name: () => read(KEYS.name) || 'Peserta Latihan',
  rawName: () => read(KEYS.name) || '',
  setName: (v) => write(KEYS.name, v.trim()),
  textSize: () => read(KEYS.textSize) || '1',
  setTextSize: (v) => write(KEYS.textSize, v),
};
