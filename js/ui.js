import { TEXT_SIZES } from './config.js';
import { preferences } from './storage.js';

export const $ = (id) => document.getElementById(id);
const VIEWS = ['home', 'exam', 'result'];

export function showView(name) {
  for (const v of VIEWS) $(v).hidden = v !== name;
  window.scrollTo(0, 0);
}
export const isVisible = (name) => !$(name).hidden;

// Dialog konfirmasi buatan sendiri karena confirm() diblokir di sebagian browser
export function confirmDialog(title, message, okLabel) {
  const dialog = $('dialog');
  $('dialog-title').textContent = title;
  $('dialog-text').textContent = message;
  $('dialog-ok').textContent = okLabel;
  dialog.hidden = false;
  $('dialog-ok').focus();
  return new Promise((resolve) => {
    const close = (result) => {
      dialog.hidden = true;
      $('dialog-ok').onclick = $('dialog-cancel').onclick = null;
      resolve(result);
    };
    $('dialog-ok').onclick = () => close(true);
    $('dialog-cancel').onclick = () => close(false);
  });
}
export const isDialogOpen = () => !$('dialog').hidden;

export function applyTextSize(size) {
  const value = TEXT_SIZES.includes(String(size)) ? String(size) : '1';
  document.body.style.zoom = value;
  for (const b of document.querySelectorAll('[data-text-size]')) b.setAttribute('aria-pressed', String(b.dataset.textSize === value));
  preferences.setTextSize(value);
}
