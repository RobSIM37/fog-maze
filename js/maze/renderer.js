export function renderMaze(ctx, maze, player, vis, tileSize) {
  const { grid, exit } = maze;
  const W = grid.w, H = grid.h;
  const ts = tileSize;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!vis[i]) continue;
      const isWall = grid.get(x, y) === 1;
      ctx.fillStyle = isWall ? getVar('--wall') : getVar('--floor');
      ctx.fillRect(x * ts, y * ts, ts, ts);
    }
  }

  // Exit
  if (vis[exit.y * W + exit.x]) {
    ctx.fillStyle = getVar('--exit');
    fillCircle(ctx, exit.x * ts + ts/2, exit.y * ts + ts/2, ts * 0.25);
  }

  // Player
  ctx.fillStyle = getVar('--player');
  fillCircle(ctx, player.x * ts + ts/2, player.y * ts + ts/2, ts * 0.35);

  // Darkness overlay for non-visible
  ctx.fillStyle = 'rgba(0,0,0,0.9)';
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillRect(0, 0, W * ts, H * ts);
  ctx.globalCompositeOperation = 'source-over';
}

function fillCircle(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function getVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name) || '#fff';
}

