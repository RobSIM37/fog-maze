import { el } from '../utils/dom.js';

export function showModal({ title, body, actions, onClose }) {
  const backdrop = el('div', { class: 'modal-backdrop' });
  const modal = el('div', { class: 'modal panel' }, [
    el('h2', {}, title || 'Modal'),
    el('div', {}, body || ''),
    el('div', { class: 'actions' }, actions?.map(a => btn(a)) || [])
  ]);
  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    backdrop.remove();
    try { onClose?.(); } catch (_) {}
  }
  // Close when clicking outside the modal content
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  return { close, el: backdrop };
}

function btn({ label, variant, onClick }) {
  return el('button', { class: variant || '', onclick: (e) => onClick?.(e) }, label);
}
