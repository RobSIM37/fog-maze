export function bindControls(onMove) {
  function handler(e) {
    // Ignore when typing in editable elements
    const t = e.target;
    const tag = (t?.tagName || '').toUpperCase();
    const isEditable = t?.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (isEditable) return;

    const key = e.key.toLowerCase();
    let dx = 0, dy = 0;
    if (key === 'arrowup' || key === 'w') dy = -1;
    else if (key === 'arrowdown' || key === 's') dy = 1;
    else if (key === 'arrowleft' || key === 'a') dx = -1;
    else if (key === 'arrowright' || key === 'd') dx = 1;
    else return;
    e.preventDefault();
    onMove(dx, dy);
  }
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}
