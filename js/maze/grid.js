export class Grid {
  constructor(w, h, fill = 1) { // 1 = wall, 0 = floor
    this.w = w; this.h = h;
    this.cells = new Uint8Array(w * h).fill(fill);
  }
  idx(x, y) { return y * this.w + x; }
  inBounds(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) { return this.inBounds(x, y) ? this.cells[this.idx(x, y)] : 1; }
  set(x, y, v) { if (this.inBounds(x, y)) this.cells[this.idx(x, y)] = v; }
  forEach(fn) { for (let y=0;y<this.h;y++) for (let x=0;x<this.w;x++) fn(x,y,this.get(x,y)); }
}

