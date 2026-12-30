// Tiny software painter. Shapes store a colour ramp and a tone; light is applied at the end,
// so every picture in the game shares one palette and one way of shading.

export const RAMPS = [
  ["#140d0f", "#26161a", "#3a2118", "#5c3622", "#7f4f2e", "#a8713f", "#cf9d5c"], // wood
  ["#0d1a1a", "#143029", "#1e4a3d", "#2f6a54", "#54906c", "#92c08f"], // green
  ["#220b11", "#4a1118", "#7e1a1f", "#b92b28", "#e0563f", "#f6a27c"], // red
  ["#2f2828", "#5f544b", "#93866f", "#c4b590", "#e8dcb8", "#fbf6e0"], // cream
  ["#10161e", "#22323f", "#3c5665", "#67868f", "#a3bdb8", "#dcebdd"], // blue
  ["#3d2512", "#7a5120", "#b5822d", "#e3b548", "#f8e08a"], // brass
  ["#140d0f", "#1c1518", "#2a2226", "#40363a", "#5d5253"], // black
].map(r => r.map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16))));
export const WOOD = 0, GREEN = 1, RED = 2, CREAM = 3, BLUE = 4, BRASS = 5, BLACK = 6;

export type Tone = number | ((x: number, y: number) => number);
type Pt = [number, number];
export interface Layer { i: Uint32Array; r: Uint8Array; t: Float32Array; g: Uint8Array; o: Uint8Array }

export const hash = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const smooth = (x: number, y: number) => {
  const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = (p: number, q: number, s: number) => p + (q - p) * s;
  return f(f(hash(a, b), hash(a + 1, b), u), f(hash(a, b + 1), hash(a + 1, b + 1), u), v);
};
export const grain = (x: number, y: number) => (smooth(x * .4, y * .035) - .5) * .17;

// 3x5 capitals for lettering that belongs to the picture itself
const FONT: Record<string, string> = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111", F: "111100110100100",
  G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101", L: "100100100100111", M: "101111111101101",
  N: "110101101101101", O: "111101101101111", R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111",
  V: "101101101101010", Y: "101101010010010", Z: "111001010100111",
  0: "111101101101111", 1: "010110010010111", 2: "110001010100111", 3: "110001010001110", 4: "101101111001001", 5: "111100110001110",
  6: "011100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001110",
};
const MARK: Record<string, [string, Pt[]]> = { "İ": ["I", [[1, -2]]], "Ş": ["S", [[1, 5]]], "Ğ": ["G", [[0, -2], [1, -2], [2, -2]]], "Ü": ["U", [[0, -2], [2, -2]]] };

export class Raster {
  readonly W: number; readonly H: number; readonly N: number;
  R: Uint8Array; T: Float32Array; G: Uint8Array; O: Uint8Array;
  private K: Uint8Array; private img: ImageData;
  obj = 0; glow = 0; // current object id, self-lit flag
  readonly canvas: HTMLCanvasElement; private ctx: CanvasRenderingContext2D;

  constructor(W: number, H: number, canvas = document.createElement("canvas")) {
    this.W = W; this.H = H; const N = this.N = W * H;
    this.R = new Uint8Array(N); this.T = new Float32Array(N); this.G = new Uint8Array(N); this.O = new Uint8Array(N); this.K = new Uint8Array(N);
    canvas.width = W; canvas.height = H; this.canvas = canvas; this.ctx = canvas.getContext("2d")!; this.img = this.ctx.createImageData(W, H);
  }
  px = (x: number, y: number, r: number, t: number) => {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.W || y >= this.H) return;
    const i = y * this.W + x; this.R[i] = r; this.T[i] = t; this.G[i] = this.glow; this.O[i] = this.obj;
  };
  rect = (x: number, y: number, w: number, h: number, r: number, t: Tone) => {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, r, typeof t === "number" ? t : t(i, j));
  };
  ell = (cx: number, cy: number, rx: number, ry: number, r: number, t: Tone) => {
    for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) {
      const a = (i - cx) / rx, b = (j - cy) / ry; if (a * a + b * b <= 1) this.px(i, j, r, typeof t === "number" ? t : t(i, j));
    }
  };
  poly = (p: number[][], r: number, t: Tone) => {
    let y0 = 1e9, y1 = -1e9; p.forEach(q => { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(this.H - 1, y1); y++) {
      const xs: number[] = [], Y = y + .01;
      for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.px(x, y, r, typeof t === "number" ? t : t(x, y));
    }
  };
  line = (x0: number, y0: number, x1: number, y1: number, r: number, t: number) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) this.px(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, t);
  };
  text = (s: string, x: number, y: number, r: number, t: number) => {
    for (const ch of s) {
      const m = MARK[ch], f = FONT[m ? m[0] : ch];
      if (f) for (let k = 0; k < 15; k++) if (f[k] === "1") this.px(x + k % 3, y + (k / 3 | 0), r, t);
      if (m) m[1].forEach(([a, b]) => this.px(x + a, y + b, r, t));
      x += 4;
    }
  };
  shade = (cx: number, cy: number, rx: number, ry: number) => {
    for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(this.H - 1, cy + ry); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(this.W - 1, cx + rx); x++) {
      const a = (x - cx) / rx, b = (y - cy) / ry; if (a * a + b * b <= 1) this.T[y * this.W + x] *= .52;
    }
  };
  /** Paint once, keep the result, stamp it cheaply every frame */
  record(draw: () => void): Layer {
    const keep = [this.R, this.T, this.G, this.O] as const, N = this.N;
    this.R = new Uint8Array(N).fill(255); this.T = new Float32Array(N); this.G = new Uint8Array(N); this.O = new Uint8Array(N);
    draw();
    const ix: number[] = []; for (let i = 0; i < N; i++) if (this.R[i] !== 255) ix.push(i);
    const L: Layer = { i: Uint32Array.from(ix), r: Uint8Array.from(ix, i => this.R[i]), t: Float32Array.from(ix, i => this.T[i]), g: Uint8Array.from(ix, i => this.G[i]), o: Uint8Array.from(ix, i => this.O[i]) };
    [this.R, this.T, this.G, this.O] = keep;
    return L;
  }
  stamp(L: Layer) { const { i, r, t, g, o } = L; for (let k = 0; k < i.length; k++) { const p = i[k]; this.R[p] = r[k]; this.T[p] = t[k]; this.G[p] = g[k]; this.O[p] = o[k]; } }
  /** Light the tones, snap them to the palette, tidy stray pixels, put it on screen */
  flush(light: (i: number) => number, keepDetail?: (i: number) => boolean) {
    const { W, H, N, R, T, K } = this, D = this.img.data;
    for (let i = 0; i < N; i++) { const n = RAMPS[R[i]].length, k = Math.round(T[i] * light(i) * (n - 1)); K[i] = k < 0 ? 0 : k >= n ? n - 1 : k; }
    for (let pass = 0; pass < 2; pass++) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, k = K[i], r = R[i]; if (K[i - 1] === k && K[i + 1] === k || keepDetail?.(i)) continue;
      let up = 0, dn = 0;
      if (R[i - 1] === r) K[i - 1] === k + 1 ? up++ : K[i - 1] === k - 1 && dn++;
      if (R[i + 1] === r) K[i + 1] === k + 1 ? up++ : K[i + 1] === k - 1 && dn++;
      if (R[i - W] === r) K[i - W] === k + 1 ? up++ : K[i - W] === k - 1 && dn++;
      if (R[i + W] === r) K[i + W] === k + 1 ? up++ : K[i + W] === k - 1 && dn++;
      if (up > 2) K[i] = k + 1; else if (dn > 2) K[i] = k - 1;
    }
    for (let i = 0, p = 0; i < N; i++, p += 4) { const c = RAMPS[R[i]][K[i]]; D[p] = c[0]; D[p + 1] = c[1]; D[p + 2] = c[2]; D[p + 3] = 255; }
    this.ctx.putImageData(this.img, 0, 0);
  }
}
