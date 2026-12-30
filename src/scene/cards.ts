// Close-up pictures for the top of a card (160x56): anchor desk, doorway, handset
import { BLACK, BLUE, BRASS, CREAM, GREEN, RED, WOOD, Raster, grain } from "./raster.ts";
import type { GameEvent } from "../engine.ts";

const W = 160, H = 56;
let g: Raster | null = null;
const vig = new Float32Array(W * H).map((_, i) => 1.12 - .3 * Math.pow(Math.hypot((i % W - 80) / 84, ((i / W | 0) - 26) / 36), 2));

export const cardCanvas = () => (g ??= new Raster(W, H)).canvas;
export const hasArt = (e: GameEvent) => e.ch === "tv" || e.ch === "kapi" || e.ch === "tel";

export function drawCard(e: GameEvent, t: number) {
  cardCanvas(); const s = g!; s.obj = 0; s.glow = 0;
  if (e.ch === "tv") anchor(s, t, e.heavy, e.id.charCodeAt(e.id.length - 1) % 2 === 0);
  else if (e.ch === "kapi") visitor(s, t);
  else handset(s, t);
  s.flush(i => vig[i]);
}

function anchor(s: Raster, t: number, heavy: boolean, woman: boolean) {
  const { rect, ell, poly, line, px } = s, b = heavy ? 0 : Math.round(Math.sin(t * 1.6) * .6);
  rect(0, 0, W, H, BLUE, heavy ? .2 : .4);
  if (heavy) rect(0, 0, W, 14, BLUE, .1);
  else {
    // studio wall: globe and slanted panels
    for (let k = 0; k < 3; k++) poly([[10 + k * 13, 0], [18 + k * 13, 0], [2 + k * 13, H], [-6 + k * 13, H]], BLUE, .55);
    const spin = (t * .25) % 1;
    for (let a = 0; a < 90; a++) { const q = a / 90 * 6.283; for (const rx of [22, 22 * Math.abs(Math.cos((spin + .0) * 3.14)), 22 * Math.abs(Math.cos((spin + .33) * 3.14)), 22 * Math.abs(Math.cos((spin + .66) * 3.14))]) px(126 + Math.cos(q) * rx, 23 + Math.sin(q) * 20, BLUE, .8); }
    for (const y of [12, 23, 34]) { const w = Math.sqrt(1 - ((y - 23) / 20) ** 2) * 22; line(126 - w, y, 126 + w, y, BLUE, .8); }
  }
  const suit = heavy ? BLACK : woman ? RED : BLACK, st = heavy ? .3 : woman ? .42 : .55;
  poly([[44, H], [49, 41], [60, 36 + b], [84, 36 + b], [95, 41], [100, H]], suit, (x) => x < 54 ? st + .2 : x > 90 ? st - .15 : st);
  poly([[63, 36 + b], [81, 36 + b], [72, 52]], CREAM, .92);
  if (!woman) { line(72, 40 + b, 72, 51, heavy ? BLACK : RED, heavy ? .3 : .6); line(71, 40 + b, 71, 49, heavy ? BLACK : RED, heavy ? .3 : .6); }
  rect(68, 30 + b, 9, 8, WOOD, .8);
  if (woman) ell(72, 18 + b, 14, 15, WOOD, .3);
  ell(72, 20 + b, 9.5, 12, WOOD, x => x > 77 ? .82 : .97);
  // hair
  if (woman) { poly([[62, 20 + b], [63, 8 + b], [72, 4 + b], [82, 8 + b], [83, 20 + b], [78, 12 + b], [67, 12 + b]], WOOD, .32); line(66, 6 + b, 76, 5 + b, WOOD, .5); }
  else { poly([[62, 18 + b], [62, 9 + b], [68, 5 + b], [79, 5 + b], [83, 10 + b], [83, 18 + b], [80, 12 + b], [65, 12 + b]], BLACK, .15); rect(66, 6 + b, 8, 1, BLACK, .7); }
  const blink = t % 3.7 < .14;
  for (const x of [67, 76]) { rect(x, 19 + b, 3, blink ? 1 : 2, BLACK, .05); rect(x - 1, 16 + b, 5, 1, WOOD, .3); }
  line(72, 21 + b, 72, 24 + b, WOOD, .75);
  const talk = Math.sin(t * 11) + Math.sin(t * 7.3) > (heavy ? .9 : 0);
  rect(69, 27 + b, 7, talk ? 2 : 1, RED, talk ? .2 : .5);
  // desk with papers and a microphone
  rect(0, 50, W, 6, WOOD, (x, y) => y === 50 ? .85 : .45 + grain(y * 3, x * .4)); rect(58, 48, 26, 3, CREAM, .95); line(100, 50, 96, 42, BLACK, .6); rect(94, 40, 4, 3, BLACK, .3);
}

function visitor(s: Raster, t: number) {
  const { rect, ell, poly, line, px } = s, b = Math.round(Math.sin(t * 1.8) * .7);
  rect(0, 0, W, H, WOOD, (x, y) => .42 + grain(x, y));
  for (const x of [8, 122]) { rect(x, 5, 30, H, WOOD, .52); line(x, 5, x + 29, 5, WOOD, .2); line(x, 5, x, H, WOOD, .2); line(x + 29, 5, x + 29, H, WOOD, .75); }
  rect(44, 0, 72, H, WOOD, x => x < 46 ? .85 : .6); rect(49, 0, 62, H, CREAM, (x, y) => .97 - Math.abs(x - 80) * .009 - (y > 48 ? .2 : 0));
  // quilted leaf, swung open
  poly([[49, 0], [60, 0], [60, H], [49, H]], RED, .42); for (let y = 0; y < H; y += 8) { line(49, y, 60, y + 6, RED, .08); line(49, y + 8, 60, y, RED, .08); px(54, y + 4, BRASS, .8); } line(60, 0, 60, H, WOOD, .85);
  ell(82, 15 + b, 9, 11, BLACK, .12); rect(77, 23 + b, 11, 9, BLACK, .12); rect(72, 14 + b, 2, 4, BLACK, .12); rect(91, 14 + b, 2, 4, BLACK, .12);
  poly([[60, H], [63, 37 + b], [74, 30 + b], [91, 30 + b], [102, 37 + b], [105, H]], BLACK, x => x > 99 ? .5 : .14);
  poly([[77, 30 + b], [88, 30 + b], [82.5, 42 + b]], CREAM, .6); line(82, 33 + b, 82, 46 + b, RED, .3); line(83, 33 + b, 83, 44 + b, RED, .3);
}

function handset(s: Raster, t: number) {
  const { rect, ell, line, px } = s, b = Math.round(Math.sin(t * 2.2));
  rect(0, 0, W, H, GREEN, (x, y) => .5 - y * .003 + (x > 110 ? -.1 : 0)); rect(0, 0, W, 4, WOOD, (_, y) => y === 3 ? .2 : .75); line(0, 9, W, 9, BRASS, .6);
  ell(80, 47, 58, 6, GREEN, .22);
  const y = 20 + b;
  for (let k = 0; k < 60; k++) { const x = 118 + k * .75, w = Math.sin(k * .95) * 3.2; px(x, 42 + b * .5 + w, RED, k % 3 ? .55 : .25); px(x, 43 + b * .5 + w, RED, .3); }
  ell(38, y + 15, 17, 14, RED, (x, q) => q > y + 22 ? .24 : x < 30 ? .62 : .5); ell(122, y + 15, 17, 14, RED, (x, q) => q > y + 22 ? .24 : x < 114 ? .6 : .42);
  rect(38, y, 85, 15, RED, (_, q) => q === y ? .95 : q < y + 5 ? .76 : q < y + 11 ? .55 : .3);
  ell(36, y + 7, 13, 8, RED, .74); ell(124, y + 7, 13, 8, RED, .62); rect(32, y + 1, 70, 1, RED, 1);
  for (const cx of [38, 122]) { rect(cx - 12, y + 26, 25, 3, BLACK, .3); for (let k = -10; k < 12; k += 4) px(cx + k, y + 27, CREAM, .6); }
  // the voice at the other end
  const n = Math.floor(t * 5) % 4; for (let k = 0; k < n; k++) for (let e = -.7; e <= .7; e += .06) px(20 - Math.cos(e) * (5 + k * 5), y + 14 + Math.sin(e) * (6 + k * 5), BRASS, .95);
}
