// Simple LOS via Bresenham line per target cell
export function visibleTiles(grid, ox, oy, radius) {
  const vis = new Uint8Array(grid.w * grid.h);
  const r = Math.max(1, radius|0);
  for (let y = oy - r; y <= oy + r; y++) {
    for (let x = ox - r; x <= ox + r; x++) {
      if (!grid.inBounds(x, y)) continue;
      if (Math.hypot(x - ox, y - oy) > r + 0.0001) continue;
      if (hasLineOfSight(grid, ox, oy, x, y)) vis[y * grid.w + x] = 1;
    }
  }
  return vis;
}

function hasLineOfSight(grid, x0, y0, x1, y1) {
  if (x0 === x1 && y0 === y1) return true;

  let x = x0 + 0.5, y = y0 + 0.5;
  const tx = x1 + 0.5, ty = y1 + 0.5;
  const dx = tx - x, dy = ty - y;
  const stepX = Math.sign(dx) || 0;
  const stepY = Math.sign(dy) || 0;
  const invDx = stepX !== 0 ? 1 / Math.abs(dx) : Infinity;
  const invDy = stepY !== 0 ? 1 / Math.abs(dy) : Infinity;

  let ix = x0, iy = y0;
  let tMaxX = stepX > 0 ? (Math.floor(x + 1) - x) * invDx : (x - Math.floor(x)) * invDx;
  let tMaxY = stepY > 0 ? (Math.floor(y + 1) - y) * invDy : (y - Math.floor(y)) * invDy;
  const tDeltaX = invDx;
  const tDeltaY = invDy;

  while (ix !== x1 || iy !== y1) {
    if (tMaxX < tMaxY) {
      ix += stepX; tMaxX += tDeltaX;
      if (!(ix === x1 && iy === y1) && grid.get(ix, iy) === 1) return false;
    } else if (tMaxY < tMaxX) {
      iy += stepY; tMaxY += tDeltaY;
      if (!(ix === x1 && iy === y1) && grid.get(ix, iy) === 1) return false;
    } else {
      // Crossing a corner: guard against peeking through diagonal gaps
      const nx = ix + stepX, ny = iy + stepY;
      const side1 = grid.get(nx, iy) === 1;
      const side2 = grid.get(ix, ny) === 1;
      // If both side tiles are walls, vision is blocked at the corner
      if (side1 && side2) return false;
      // Advance across the corner
      ix = nx; iy = ny; tMaxX += tDeltaX; tMaxY += tDeltaY;
      if (!(ix === x1 && iy === y1) && grid.get(ix, iy) === 1) return false;
    }
  }
  return true;
}
