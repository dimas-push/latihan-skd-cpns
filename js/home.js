import { MODES } from './config.js';
import { history, session, preferences } from './storage.js';
import { $ } from './ui.js';

const toNumber = (v) => (v === null || v === '' || !Number.isFinite(+v) ? '' : Math.round(+v));

export function renderHistory() {
  const entries = history.list();
  if (!entries.length) {
    $('history').innerHTML = '<p class="note">Belum ada. Nilai delapan latihan terakhir muncul di sini.</p>';
    return;
  }
  const rows = entries.map((e) => `<tr>
      <td>${new Date(+e.d || 0).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</td>
      <td>${MODES[e.m]?.name || ''}</td>
      <td class="num">${toNumber(e.r?.TWK)}</td><td class="num">${toNumber(e.r?.TIU)}</td><td class="num">${toNumber(e.r?.TKP)}</td>
      <td class="num"><b class="${e.l ? 'text-pass' : 'text-fail'}">${toNumber(e.t)}</b></td></tr>`).join('');
  $('history').innerHTML = `<table class="stack"><thead><tr><th>Tanggal</th><th>Mode</th><th class="num">TWK</th><th class="num">TIU</th><th class="num">TKP</th><th class="num">Total</th></tr></thead><tbody>${rows}</tbody></table>`;
}

/** Kotak "ujian belum selesai" di beranda. */
export function renderResumeBanner({ onResume }) {
  const saved = session.load();
  const box = $('resume');
  if (!saved || !MODES[saved.mode]) {
    box.innerHTML = '';
    return;
  }
  const left = saved.endsAt - Date.now();
  const answered = saved.answers.filter((a) => a >= 0).length;
  const detail = `${MODES[saved.mode].name}, ${answered}/${saved.questions.length} terjawab`;
  box.innerHTML = `<div class="resume">
    <p><b>${left > 0 ? 'Ujian belum selesai.' : 'Waktu ujian sudah habis.'}</b> ${detail}${left > 0 ? `, sisa ${Math.floor(left / 60000)} menit` : ''}.</p>
    <div class="actions"><button class="btn" id="resume-go">${left > 0 ? 'Lanjutkan' : 'Lihat hasil'}</button><button class="btn-ghost" id="resume-drop">Buang</button></div></div>`;
  $('resume-go').onclick = () => onResume(saved);
  $('resume-drop').onclick = () => { session.clear(); renderResumeBanner({ onResume }); };
}

export function bindNameInput() {
  const input = $('participant-name');
  input.value = preferences.rawName();
  input.addEventListener('input', () => preferences.setName(input.value));
}

export function renderFormatMap() {
  $('format-map').innerHTML = Array.from({ length: 110 }, (_, i) =>
    `<i class="${i < 30 ? 'twk' : i < 65 ? 'tiu' : 'tkp'}" style="animation-delay:${i * 8}ms"></i>`).join('');
}
