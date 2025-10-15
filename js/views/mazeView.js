import { el } from '../utils/dom.js';
import { appState } from '../core/state.js';
import { visibleTiles } from '../maze/los.js';
import { renderMaze } from '../maze/renderer.js';
import { bindControls } from '../player/controller.js';
import { showModal } from '../ui/modal.js';
import { generateMaze } from '../maze/generator.js';

export class MazeView {
  constructor() {
    this.el = el('div', { class: 'col', style: { gap: '8px' } }, [
      el('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'center' } }, [
        el('div', { class: 'stats' }, [
          this.stepsEl = el('div', {}, 'Steps: 0'),
          this.timeEl = el('div', {}, 'Time: 0.0s'),
        ]),
        el('div', { class: 'row' }, [
          el('button', { class: 'secondary', onclick: () => this._runAgain() }, 'Run Again'),
          el('button', { class: 'secondary', onclick: () => this._newMaze() }, 'New Maze'),
          el('button', { class: 'secondary', onclick: () => appState.router.go('setup') }, 'Back to Setup'),
        ])
      ]),
      this.canvasWrap = el('div', { class: 'canvas-wrap center panel' }, [
        this.canvas = el('canvas', { width: 300, height: 150 })
      ]),
      el('div', { style: { color: 'var(--muted)' } }, 'Use arrow keys or WASD to move'),
      this.notesPanel = el('div', { class: 'panel col', style: { gap: '8px' } }, [
        this.noteLabel = el('label', {}, 'Notes'),
        this.noteArea = el('textarea', { rows: '4', placeholder: 'Notes for this cell…' })
      ]),
    ]);
    this.ctx = this.canvas.getContext('2d');
    this.revealAll = false;

    this.noteArea.addEventListener('input', () => this._saveNote());
  }

  init() {
    this._resizeCanvas();
    this.unbind = bindControls((dx, dy) => this._move(dx, dy));
    this._startTimer();
    this._render();
    this._loadNote();
    window.addEventListener('resize', this._onResize);
  }

  destroy() {
    this.unbind?.();
    cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResize);
  }

  _onResize = () => this._resizeCanvas();

  _resizeCanvas() {
    const { grid } = appState.maze;
    const ts = appState.params.tileSize;
    this.canvas.width = grid.w * ts;
    this.canvas.height = grid.h * ts;
  }

  _startTimer() {
    const tick = () => {
      const now = performance.now();
      const t0 = appState.stats.startedAt || now;
      const elapsed = ((appState.stats.finishedAt || now) - t0) / 1000;
      this.timeEl.textContent = `Time: ${elapsed.toFixed(1)}s`;
      this._rafId = requestAnimationFrame(tick);
    };
    tick();
  }

  _move(dx, dy) {
    const { grid } = appState.maze; const p = appState.player;
    const nx = p.x + dx, ny = p.y + dy;
    if (!grid.inBounds(nx, ny) || grid.get(nx, ny) === 1) return;
    p.x = nx; p.y = ny; appState.stats.steps += 1; this.stepsEl.textContent = `Steps: ${appState.stats.steps}`;
    this._render();
    this._loadNote();
    this._checkWin();
  }

  _visible() {
    const radius = 10; // tiles
    const { grid } = appState.maze; const p = appState.player;
    if (this.revealAll) {
      const vis = new Uint8Array(grid.w * grid.h);
      vis.fill(1);
      return vis;
    }
    return visibleTiles(grid, p.x, p.y, radius);
  }

  _render() {
    const vis = this._visible();
    renderMaze(this.ctx, appState.maze, appState.player, vis, appState.params.tileSize);
  }

  _checkWin() {
    const { exit } = appState.maze; const p = appState.player;
    if (p.x === exit.x && p.y === exit.y && !appState.stats.finishedAt) {
      appState.stats.finishedAt = performance.now();
      const elapsed = ((appState.stats.finishedAt - appState.stats.startedAt) / 1000).toFixed(1);
      const steps = appState.stats.steps;
      const optimal = appState.maze.perfectSteps;
      const isPerfect = steps === optimal;
      const m = showModal({
        title: 'You escaped the maze! 🎉',
        body: el('div', {}, [
          el('div', {}, `Time: ${elapsed}s`),
          el('div', {}, `Steps: ${steps}`),
          isPerfect ? el('div', { style: { color: 'var(--accent)', fontWeight: '700', marginTop: '6px' } }, 'Perfect run!') : null,
        ]),
        actions: [
          { label: 'View Maze', variant: 'secondary', onClick: () => { m.close(); } },
          { label: 'Run Again', variant: 'secondary', onClick: () => { m.close(); this._runAgain(); } },
          { label: 'New Maze', variant: 'secondary', onClick: () => { m.close(); this._newMaze(); } },
          { label: 'Back to Setup', variant: 'danger', onClick: () => { m.close(); appState.router.go('setup'); } },
        ],
        onClose: () => { this.revealAll = true; this._render(); },
      });
    }
  }

  _runAgain() {
    const start = appState.maze.entrance;
    appState.player = { x: start.x, y: start.y };
    appState.stats = { steps: 0, startedAt: performance.now(), finishedAt: 0 };
    this.stepsEl.textContent = 'Steps: 0';
    this.revealAll = false;
    this._render();
    this._loadNote();
  }

  _newMaze() {
    const { width, height, pillar } = appState.params;
    appState.maze = generateMaze(width, height, pillar);
    const start = appState.maze.entrance;
    appState.player = { x: start.x, y: start.y };
    appState.stats = { steps: 0, startedAt: performance.now(), finishedAt: 0 };
    appState.notes = {};
    this._resizeCanvas();
    this.stepsEl.textContent = 'Steps: 0';
    this.revealAll = false;
    this._render();
    this._loadNote();
  }

  _tileIndex() {
    const { grid } = appState.maze; const p = appState.player;
    return p.y * grid.w + p.x;
  }

  _loadNote() {
    const i = this._tileIndex();
    const val = appState.notes[i] || '';
    this.noteLabel.textContent = `Notes — (${appState.player.x}, ${appState.player.y})`;
    if (this.noteArea.value !== val) this.noteArea.value = val;
  }

  _saveNote() {
    const i = this._tileIndex();
    appState.notes[i] = this.noteArea.value;
  }
}
