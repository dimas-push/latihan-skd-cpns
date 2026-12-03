import { loadBank, buildExam } from './bank.js';
import * as exam from './exam.js';
import { showResult, setFilter, finishedMode } from './result.js';
import { renderHistory, renderResumeBanner, bindNameInput, renderFormatMap } from './home.js';
import { session, preferences } from './storage.js';
import { $, showView, isVisible, confirmDialog, isDialogOpen, applyTextSize } from './ui.js';

const HASH = { exam: '#ujian', result: '#hasil' };
let bank = null;

// ---------- Navigasi riwayat browser ----------
const setHash = (hash, replace = false) => {
  try { history[replace ? 'replaceState' : 'pushState'](null, '', hash || location.pathname); } catch { /* abaikan */ }
};

function goHome() {
  setHash('', true);
  renderHistory();
  renderResumeBanner({ onResume: resume });
  showView('home');
}

// ---------- Alur ujian ----------
function start(mode) {
  exam.startExam(mode, buildExam(bank, mode));
  setHash(HASH.exam);
}

function resume(saved) {
  if (location.hash !== HASH.exam) setHash(HASH.exam);
  exam.resumeExam(saved);
}

function finish() {
  const state = exam.finishExam();
  setHash(HASH.result, true);
  showResult(state);
}

async function askToFinish(early) {
  const empty = exam.unansweredCount();
  const ok = early
    ? await confirmDialog('Hentikan latihan?', `${empty} soal masih kosong dan bernilai 0.`, 'Ya, hentikan')
    : await confirmDialog('Selesai ujian?', 'Jawaban tidak bisa diubah lagi.', 'Ya, selesai');
  if (ok) finish();
}

// ---------- Event ----------
function bindEvents() {
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-mode],[data-text-size],[data-option],[data-goto],[data-filter]');
    if (!target) return;
    const { mode, textSize, option, goto, filter } = target.dataset;
    if (mode) start(mode);
    else if (textSize) applyTextSize(textSize);
    else if (option !== undefined) exam.select(+option);
    else if (goto !== undefined) exam.goTo(+goto);
    else if (filter) setFilter(filter);
  });

  $('btn-save').onclick = () => exam.next(true);
  $('btn-skip').onclick = () => exam.next(false);
  $('btn-finish').onclick = () => askToFinish(false);
  $('btn-quit').onclick = () => askToFinish(true);
  $('btn-again').onclick = () => start(finishedMode());
  $('btn-home').onclick = goHome;
  exam.setTimeUpHandler(finish);

  document.addEventListener('keydown', (e) => {
    if (!exam.isRunning() || !isVisible('exam') || isDialogOpen() || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return;
    const letter = 'ABCDE'.indexOf(e.key.toUpperCase());
    if (e.key.length === 1 && letter >= 0) { exam.select(letter); e.preventDefault(); }
    else if (e.key === 'Enter') { exam.next(true); e.preventDefault(); }
    else if (e.key === 'ArrowRight') exam.next(false);
  });

  // Tombol Back saat ujian: tetap di ujian dan minta konfirmasi
  window.addEventListener('popstate', () => {
    if (exam.isRunning() && isVisible('exam')) {
      setHash(HASH.exam);
      if (!isDialogOpen()) askToFinish(true);
    } else if (location.hash !== HASH.result) goHome();
  });

  window.addEventListener('beforeunload', (e) => {
    if (exam.isRunning()) e.preventDefault();
  });
}

async function init() {
  applyTextSize(preferences.textSize());
  renderFormatMap();
  bindNameInput();
  renderHistory();
  bindEvents();
  try {
    bank = await loadBank();
  } catch {
    $('load-error').hidden = false;
    return;
  }
  for (const b of document.querySelectorAll('[data-mode]')) b.disabled = false;
  const saved = session.load();
  if (location.hash === HASH.exam && saved) resume(saved);
  else goHome();
}

init();
