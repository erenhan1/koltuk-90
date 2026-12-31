// The press photograph: drawn in greys, then broken into printing dots.
import { SCENES } from "./sahneler.ts";
export const W = 760, H = 500;
const rnd = (s: number) => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export type C = CanvasRenderingContext2D;
export const g = (v: number) => `rgb(${v},${v},${v})`;
export function box(c: C, x: number, y: number, w: number, h: number, v: number) { c.fillStyle = g(v); c.fillRect(x, y, w, h); }
export function poly(c: C, p: number[], v: number) { c.fillStyle = g(v); c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); }
export function line(c: C, p: number[], w: number, v: number) { c.strokeStyle = g(v); c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
export function oval(c: C, x: number, y: number, a: number, b: number, r: number, f: string | CanvasGradient) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); }

function dish(c: C, x: number, y: number, s: number, tilt = -.5) {
  line(c, [x, y, x + 6 * s, y + 62 * s], 7 * s, 40); line(c, [x + 5 * s, y + 38 * s, x - 18 * s, y + 62 * s], 4 * s, 50); line(c, [x + 5 * s, y + 38 * s, x + 28 * s, y + 62 * s], 4 * s, 50);
  oval(c, x + 5 * s, y + 3 * s, 47 * s, 35 * s, tilt, g(70)); const f = c.createLinearGradient(x - 40 * s, y - 34 * s, x + 34 * s, y + 34 * s); f.addColorStop(0, g(170)); f.addColorStop(.45, g(240)); f.addColorStop(1, g(255)); oval(c, x, y, 46 * s, 33 * s, tilt, f);
  c.save(); c.globalAlpha = .35; oval(c, x + 8 * s, y + 7 * s, 30 * s, 19 * s, tilt, g(150)); c.restore();
  const hx = x - 34 * s, hy = y - 46 * s; line(c, [x + 26 * s, y + 20 * s, hx, hy], 3 * s, 30); line(c, [x - 34 * s, y + 14 * s, hx, hy], 3 * s, 30); box(c, hx - 7 * s, hy - 6 * s, 14 * s, 11 * s, 25);
}
export function man(c: C, x: number, y: number, s: number, arm: number[], coat = 60, cap = false, shaven = false) {
  line(c, [x - 7 * s, y - 44 * s, x - 10 * s, y], 12 * s, 42); line(c, [x + 7 * s, y - 44 * s, x + 11 * s, y], 12 * s, 36); poly(c, [x - 16 * s, y - 92 * s, x + 16 * s, y - 92 * s, x + 18 * s, y - 40 * s, x - 18 * s, y - 40 * s], coat);
  poly(c, [x - 16 * s, y - 92 * s, x - 5 * s, y - 92 * s, x - 7 * s, y - 40 * s, x - 18 * s, y - 40 * s], coat + 34); line(c, [x - 13 * s, y - 86 * s, x + arm[0] * s, y - arm[1] * s, x + arm[2] * s, y - arm[3] * s], 9 * s, coat + 22); line(c, [x + 14 * s, y - 86 * s, x + arm[4] * s, y - arm[5] * s, x + arm[6] * s, y - arm[7] * s], 9 * s, coat + 8);
  oval(c, x + arm[2] * s, y - arm[3] * s, 5.5 * s, 5.5 * s, 0, g(200)); oval(c, x + arm[6] * s, y - arm[7] * s, 5.5 * s, 5.5 * s, 0, g(200)); box(c, x - 4 * s, y - 99 * s, 8 * s, 9 * s, 165); oval(c, x - 10 * s, y - 108 * s, 2.4 * s, 3.4 * s, 0, g(160)); oval(c, x + 10 * s, y - 108 * s, 2.4 * s, 3.4 * s, 0, g(160)); oval(c, x, y - 108 * s, 10 * s, 12.5 * s, 0, g(196)); oval(c, x + 4 * s, y - 104 * s, 5 * s, 8 * s, 0, g(178));
  c.fillStyle = g(22); c.beginPath(); c.ellipse(x, y - 113 * s, 11 * s, 9.5 * s, 0, Math.PI, 0); c.fill(); if (cap) box(c, x - 18 * s, y - 115 * s, 20 * s, 4 * s, 22); if (shaven) line(c, [x - 3 * s, y - 101 * s, x + 3 * s, y - 101 * s], 1.4 * s, 90); else line(c, [x - 4.5 * s, y - 102.5 * s, x, y - 104 * s, x + 4.5 * s, y - 102.5 * s], 2.4 * s, 48); oval(c, x - 4 * s, y - 109.5 * s, 1.3 * s, 1.5 * s, 0, g(20)); oval(c, x + 4 * s, y - 109.5 * s, 1.3 * s, 1.5 * s, 0, g(20)); line(c, [x, y - 109 * s, x + .8 * s, y - 106 * s], 1 * s, 140);
}
function city(c: C, r: () => number) {
  const s = c.createLinearGradient(0, 0, 0, 330); s.addColorStop(0, g(150)); s.addColorStop(1, g(236)); c.fillStyle = s; c.fillRect(0, 0, W, H);
  c.save(); c.filter = "blur(14px)"; for (let k = 0; k < 16; k++) oval(c, r() * W, 20 + r() * 150, 70 + r() * 90, 10 + r() * 16, 0, g(180 + r() * 70 | 0)); c.restore();
  for (const [row, base, tone] of [[0, 190, 178], [1, 232, 140], [2, 282, 104]]) for (let x = -20; x < W;) { const w = 54 + r() * 50, t = base - r() * 60, v = tone + r() * 22 | 0; box(c, x, t, w, 400, v); box(c, x + w * .78, t, w * .22, 400, v - 26); box(c, x - 2, t - 4, w + 4, 5, v - 40); for (let y = t + 12; y < 340; y += 21) for (let q = 7; q < w * .7; q += 17) box(c, x + q, y, 9, 11, r() < .15 ? 235 : v - 52); if (r() < .6) line(c, [x + w / 2, t, x + w / 2, t - 24 + row * 2], 2, 60), line(c, [x + w / 2 - 10, t - 20, x + w / 2 + 10, t - 20], 2, 60); x += w + r() * 6; }
}
function roof(c: C, y: number) { box(c, 0, y, W, H - y, 92); for (let k = 0; k < 14; k++) for (let x = -20 - k * 9; x < W; x += 30 + k * 2.4) { const yy = y + k * 13 + k * k * .55; c.fillStyle = g(104 + (x * 7 + k * 31 & 31)); c.beginPath(); c.ellipse(x + 15, yy + 12, 13 + k, 8 + k * .5, 0, 0, 7); c.fill(); } box(c, 0, y - 6, W, 9, 58); }

export function photo(canvas: HTMLCanvasElement, id: string, option: number) {
  const src = document.createElement("canvas"); src.width = W; src.height = H; const c = src.getContext("2d")!, r = rnd(option + 4);
  if (SCENES[id]) SCENES[id](c, r, option); else city(c, r);
  if (SCENES[id]) { /* drawn */ }
  else if (!option) {
    for (const [x, y, s] of [[70, 216, .42], [168, 190, .38], [300, 214, .45], [430, 184, .36], [560, 206, .44], [690, 190, .4]]) dish(c, x, y, s);
    roof(c, 352); dish(c, 96, 278, 1.18); dish(c, 650, 268, 1.3); dish(c, 262, 316, .74); dish(c, 512, 322, .66); dish(c, 330, 244, 1.1, -.6); man(c, 424, 440, 1.95, [-30, 98, -44, 116, 30, 66, 20, 48], 70, true);
  } else {
    // an apartment front: the dish is under a blanket, and everyone knows
    box(c, 0, 96, W, H, 186); box(c, 0, 88, W, 12, 90); for (let k = 0; k < 900; k++) box(c, r() * W, 100 + r() * 400, 3 + r() * 9, 2, 176 + r() * 22 | 0);
    const flat = (x: number, y: number) => { box(c, x, y, 190, 112, 52); box(c, x + 12, y + 8, 78, 104, 34); box(c, x + 100, y + 8, 78, 104, 40); poly(c, [x + 12, y + 8, x + 40, y + 8, x + 24, y + 112, x + 12, y + 112], 150); };
    const rail = (x: number, y: number) => { box(c, x - 16, y + 176, 222, 14, 120); for (let q = 0; q < 222; q += 12) box(c, x - 16 + q, y + 112, 3, 66, 48); box(c, x - 18, y + 108, 226, 7, 36); };
    for (const [x, y] of [[48, 128], [284, 128], [520, 128], [48, 350], [284, 350], [520, 350]]) flat(x, y);
    man(c, 326, 316, 1.3, [-26, 62, -30, 40, 30, 88, 52, 100], 66); dish(c, 424, 236, 1.05);
    poly(c, [386, 196, 424, 182, 470, 198, 484, 306, 372, 306], 212); for (let k = 0; k < 5; k++) poly(c, [380 - k, 214 + k * 20, 478 + k, 210 + k * 20, 480 + k, 218 + k * 20, 379 - k, 222 + k * 20], k % 2 ? 90 : 60);
    dish(c, 596, 256, .8); poly(c, [556, 226, 640, 220, 648, 306, 552, 306], 90); for (let k = 0; k < 40; k++) box(c, 558 + (k * 37) % 82, 230 + (k * 23) % 72, 5, 5, 190);
    for (const [x, y] of [[48, 128], [284, 128], [520, 128], [48, 350], [284, 350], [520, 350]]) rail(x, y);
    line(c, [60, 214, 226, 220], 2, 30); for (const [k, v] of [240, 120, 225, 70, 235].entries()) poly(c, [68 + k * 32, 215, 94 + k * 32, 216, 92 + k * 32, 268 - k * 5, 70 + k * 32, 266 - k * 5], v);
    line(c, [472, 188, 500, 96], 3, 25); line(c, [636, 224, 660, 96], 3, 25);
  }
  // grain, contrast, then the 45-degree dot screen
  const d = c.getImageData(0, 0, W, H).data, z = 2, o = canvas.getContext("2d")!; canvas.width = W * z; canvas.height = H * z; o.fillStyle = "#efe6cb"; o.fillRect(0, 0, W * z, H * z); o.fillStyle = "#1d1815";
  const p = 4.5, q = Math.SQRT1_2; for (let a = -190; a < 300; a++) for (let b = -190; b < 300; b++) { const x = (a - b) * p * q, y = (a + b) * p * q; if (x < 0 || y < 0 || x >= W || y >= H) continue; let s = 0, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const xx = x + i | 0, yy = y + j | 0; if (xx >= 0 && yy >= 0 && xx < W && yy < H) { s += d[(yy * W + xx) * 4]; n++; } } let k = 1 - s / n / 255 + (r() - .5) * .05; k = Math.max(0, Math.min(1, (k - .05) * 1.12)); o.beginPath(); o.arc(x * z, y * z, Math.sqrt(k) * p * (.53 + .18 * k ** 4) * z, 0, 7); o.fill(); }
}
