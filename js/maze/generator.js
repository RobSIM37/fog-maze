import { Grid } from './grid.js';

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateMaze(width, height, pillarDensity = 0) {
  // Tile grid dimensions: odd size where walls and cells interleave
  const W = width, H = height;
  const g = new Grid(W, H, 1);

  // Start at random odd cell
  let sx = 1 + 2 * ((Math.random() * ((W - 1) / 2)) | 0);
  let sy = 1 + 2 * ((Math.random() * ((H - 1) / 2)) | 0);

  // Carve passages using iterative DFS (recursive backtracker)
  g.set(sx, sy, 0);
  const stack = [[sx, sy]];
  while (stack.length) {
    const [cx, cy] = stack[stack.length - 1];
    const dirs = shuffle([[2,0],[-2,0],[0,2],[0,-2]]);
    let carved = false;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (nx <= 0 || ny <= 0 || nx >= W - 1 || ny >= H - 1) continue;
      if (g.get(nx, ny) === 1) {
        g.set(cx + dx/2, cy + dy/2, 0);
        g.set(nx, ny, 0);
        stack.push([nx, ny]);
        carved = true;
        break;
      }
    }
    if (!carved) stack.pop();
  }

  // Choose entrance on a border connected to a passage near start
  const entrances = [];
  for (let x = 1; x < W - 1; x += 2) { if (g.get(x,1)===0) entrances.push({x, y:0, inX:x, inY:1}); }
  for (let x = 1; x < W - 1; x += 2) { if (g.get(x,H-2)===0) entrances.push({x, y:H-1, inX:x, inY:H-2}); }
  for (let y = 1; y < H - 1; y += 2) { if (g.get(1,y)===0) entrances.push({x:0, y, inX:1, inY:y}); }
  for (let y = 1; y < H - 1; y += 2) { if (g.get(W-2,y)===0) entrances.push({x:W-1, y, inX:W-2, inY:y}); }
  const ent = entrances.length ? entrances[(Math.random()*entrances.length)|0] : { x:0, y:1, inX:1, inY:1 };
  g.set(ent.x, ent.y, 0);

  // Find farthest cell from entrance for exit
  const dist = bfsDistances(g, ent.inX, ent.inY);
  let fx = ent.inX, fy = ent.inY, maxd = 0;
  for (let y = 1; y < H - 1; y += 2) {
    for (let x = 1; x < W - 1; x += 2) {
      const d = dist[y * W + x];
      if (d > maxd) { maxd = d; fx = x; fy = y; }
    }
  }
  // Open exit strictly on the opposite wall from the entrance
  const entranceSide = ent.y === 0 ? 'top' : (ent.y === H - 1 ? 'bottom' : (ent.x === 0 ? 'left' : 'right'));
  const oppositeSide = entranceSide === 'top' ? 'bottom' : entranceSide === 'bottom' ? 'top' : entranceSide === 'left' ? 'right' : 'left';
  let oppositeCandidates = [];
  if (oppositeSide === 'top') {
    for (let x = 1; x < W - 1; x++) oppositeCandidates.push({ x, y: 0, inX: x, inY: 1 });
  } else if (oppositeSide === 'bottom') {
    for (let x = 1; x < W - 1; x++) oppositeCandidates.push({ x, y: H - 1, inX: x, inY: H - 2 });
  } else if (oppositeSide === 'left') {
    for (let y = 1; y < H - 1; y++) oppositeCandidates.push({ x: 0, y, inX: 1, inY: y });
  } else { // right
    for (let y = 1; y < H - 1; y++) oppositeCandidates.push({ x: W - 1, y, inX: W - 2, inY: y });
  }
  oppositeCandidates.sort((a, b) => Math.hypot(a.inX - fx, a.inY - fy) - Math.hypot(b.inX - fx, b.inY - fy));
  let exit = oppositeCandidates.find(s => g.get(s.inX, s.inY) === 0);
  if (!exit) {
    // If no corridor touches the opposite wall, pick nearest and open it
    exit = oppositeCandidates[0];
    g.set(exit.inX, exit.inY, 0);
  }
  g.set(exit.x, exit.y, 0);

  // Optionally remove additional interior walls to create loops (higher pillarDensity -> fewer walls)
  // After generating a normal maze, optionally thin interior walls.
  // For each interior wall (non-border), remove it with independent probability = pillarDensity.
  // This matches: generate baseline maze → each interior wall has x% chance to be removed.
  if (pillarDensity > 0) {
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        if (g.get(x, y) !== 1) continue; // only interior walls
        if (Math.random() < pillarDensity) g.set(x, y, 0);
      }
    }
  }

  // Compute optimal path length after modifications
  const path = shortestPath(g, ent.inX, ent.inY, exit.x, exit.y);

  return {
    grid: g,
    entrance: { x: ent.inX, y: ent.inY },
    exit: { x: exit.x, y: exit.y },
    perfectSteps: path.length,
  };
}

function bfsDistances(g, sx, sy) {
  const W = g.w, H = g.h;
  const dist = new Int32Array(W * H).fill(-1);
  const q = [[sx, sy]]; dist[sy * W + sx] = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const [x, y] = q[qi];
    const d = dist[y * W + x] + 1;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, i = ny * W + nx;
      if (!g.inBounds(nx, ny) || g.get(nx, ny) === 1 || dist[i] !== -1) continue;
      dist[i] = d; q.push([nx, ny]);
    }
  }
  return dist;
}

function shortestPath(g, sx, sy, tx, ty) {
  const W = g.w, H = g.h;
  const prev = new Int32Array(W * H).fill(-1);
  const q = [[sx, sy]]; prev[sy * W + sx] = -2;
  for (let qi = 0; qi < q.length; qi++) {
    const [x, y] = q[qi];
    if (x === tx && y === ty) break;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, i = ny * W + nx;
      if (!g.inBounds(nx, ny) || g.get(nx, ny) === 1 || prev[i] !== -1) continue;
      prev[i] = y * W + x; q.push([nx, ny]);
    }
  }
  const mask = new Uint8Array(W * H);
  let length = -1;
  let i = ty * W + tx;
  if (prev[i] !== -1) {
    length = 0;
    while (i !== -2 && i !== -1) { mask[i] = 1; i = prev[i]; length++; }
    if (i === -2) { mask[sy * W + sx] = 1; }
    // length currently counts nodes; minimal steps equals nodes-1
    if (length > 0) length -= 1;
  }
  return { mask, length };
}

function isReachable(g, sx, sy, tx, ty) {
  const W = g.w;
  const seen = new Uint8Array(g.w * g.h);
  const stack = [[sx, sy]]; seen[sy * W + sx] = 1;
  while (stack.length) {
    const [x, y] = stack.pop();
    if (x === tx && y === ty) return true;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, i = ny * W + nx;
      if (!g.inBounds(nx, ny) || g.get(nx, ny) === 1 || seen[i]) continue;
      seen[i] = 1; stack.push([nx, ny]);
    }
  }
  return false;
}
