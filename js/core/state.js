export const appState = {
  params: { width: 21, height: 15, pillar: 0.0, tileSize: 24 },
  maze: null,
  player: null,
  stats: { steps: 0, startedAt: 0, finishedAt: 0 },
  router: null,
  notes: {}, // key: tile index (y*w+x) -> string
};
