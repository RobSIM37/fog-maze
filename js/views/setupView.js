import { el } from '../utils/dom.js';
import { appState } from '../core/state.js';
import { generateMaze } from '../maze/generator.js';

export class SetupView {
  constructor() {
    this.el = el('div', { class: 'panel' }, [
      el('h1', {}, 'Fog Maze — Setup'),
      this._form(),
    ]);
  }

  _form() {
    const widthInput = el('input', { type: 'number', min: '5', max: '199', step: '2', value: String(appState.params.width) });
    const heightInput = el('input', { type: 'number', min: '5', max: '199', step: '2', value: String(appState.params.height) });
    const pillarInput = el('input', { type: 'range', min: '0', max: '1', step: '0.01', value: String(appState.params.pillar) });
    const pillarVal = el('div', { style: { color: 'var(--muted)', fontSize: '0.9rem' } }, `${Math.round(appState.params.pillar*100)}% open`);
    pillarInput.addEventListener('input', () => pillarVal.textContent = `${Math.round(parseFloat(pillarInput.value)*100)}% open`);

    const tileSizeInput = el('input', { type: 'number', min: '8', max: '48', step: '2', value: String(appState.params.tileSize) });

    const buildBtn = el('button', { onclick: () => this._onBuild(widthInput, heightInput, pillarInput, tileSizeInput) }, 'Build Maze');

    return el('div', { class: 'col', style: { gap: '12px' } }, [
      el('div', { class: 'row' }, [
        el('div', { class: 'col', style: { flex: 1 } }, [ el('label', {}, 'Width (odd)'), widthInput ]),
        el('div', { class: 'col', style: { flex: 1 } }, [ el('label', {}, 'Height (odd)'), heightInput ]),
      ]),
      el('div', { class: 'col' }, [ el('label', {}, 'Openness'), pillarInput, pillarVal ]),
      el('div', { class: 'col' }, [ el('label', {}, 'Tile size (px)'), tileSizeInput ]),
      el('div', { class: 'row mt-2' }, [ buildBtn ])
    ]);
  }

  _onBuild(wEl, hEl, pEl, tEl) {
    let w = parseInt(wEl.value, 10) || 21;
    let h = parseInt(hEl.value, 10) || 15;
    if (w % 2 === 0) w += 1;
    if (h % 2 === 0) h += 1;
    const pillar = Math.max(0, Math.min(1, parseFloat(pEl.value)));
    const tileSize = Math.max(8, Math.min(48, parseInt(tEl.value, 10) || 24));

    appState.params = { width: w, height: h, pillar, tileSize };
    appState.stats = { steps: 0, startedAt: performance.now(), finishedAt: 0 };
    appState.maze = generateMaze(w, h, pillar);
    appState.player = { x: appState.maze.entrance.x, y: appState.maze.entrance.y };
    appState.notes = {};
    appState.router.go('maze');
  }

  get elRoot() { return this.el; }
}
