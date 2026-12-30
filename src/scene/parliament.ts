// The assembly: a hemicycle of benches facing the rostrum (320x160)
import type { Seat, Vote } from "../engine.ts";
import { BLACK, BRASS, CREAM, GREEN, RED, WOOD, BLUE, Raster, grain, hash } from "./raster.ts";

const W = 320, H = 160, CX = 160, CY = 137;
const RX = [58, 81, 104, 127, 150], RY = [38, 56, 74, 92, 110];
const at = (d: Seat) => ({ x: CX - RX[d.row] * Math.cos(d.a), y: CY - RY[d.row] * Math.sin(d.a) });

export function createParliament(canvas: HTMLCanvasElement) {
  const g = new Raster(W, H, canvas), { px, rect, ell, poly, line, shade } = g;
  let vote: Vote | null = null, order: Seat[] = [];
  const flash = new Map<Seat, number>();

  const chamber = g.record(() => {
    rect(0, 0, W, H, WOOD, (x, y) => .4 + grain(x, y));
    for (let x = 4; x < W; x += 24) { rect(x, 4, 20, 40, WOOD, (a, b) => .5 + grain(a, b)); line(x, 4, x + 19, 4, WOOD, .2); line(x, 4, x, 43, WOOD, .2); line(x + 19, 4, x + 19, 43, WOOD, .72); }
    // carpeted floor rising in steps towards the back rows
    ell(CX, CY, 170, 131, WOOD, .22); ell(CX, CY, 167, 128, RED, .22);
    for (let r = 4; r >= 0; r--) { ell(CX, CY, RX[r] + 11, RY[r] + 9, RED, .36 - r * .02); ell(CX, CY, RX[r] + 9, RY[r] + 7, RED, .27 - r * .015); }
    ell(CX, CY, 45, 27, GREEN, .5); ell(CX, CY, 42, 24, GREEN, .42);
    rect(0, CY + 6, W, H, RED, .2); rect(0, CY + 5, W, 1, BRASS, .5);
  });
  const rostrum = g.record(() => {
    // speaker's platform, seen from the gallery behind it
    poly([[112, 160], [118, 140], [202, 140], [208, 160]], WOOD, (x, y) => .5 + grain(y * 3, x * .4)); line(118, 140, 202, 140, WOOD, .95); line(117, 142, 203, 142, WOOD, .25);
    poly([[138, 142], [142, 126], [178, 126], [182, 142]], WOOD, (x, y) => .62 + grain(y * 3, x * .4)); line(142, 126, 178, 126, WOOD, 1); rect(146, 129, 28, 10, WOOD, .42);
    ell(160, 134, 4, 4, BRASS, .75); ell(160, 134, 2, 2, BRASS, .4);
    line(154, 126, 152, 119, BLACK, .7); line(166, 126, 168, 119, BLACK, .7); rect(151, 117, 3, 3, BLACK, .4); rect(167, 117, 3, 3, BLACK, .4);
    for (const x of [127, 191]) { rect(x, 113, 1, 28, BRASS, .8); poly([[x + 1, 115], [x + 7, 119], [x + 6, 133], [x + 1, 135]], RED, a => .5 + Math.sin(a * 1.4) * .15); }
  });
  const light = new Float32Array(W * H).map((_, i) => { const x = i % W, y = i / W | 0; return 1.18 - .38 * Math.pow(Math.hypot((x - 160) / 185, (y - 84) / 104), 2.4); });

  function member(d: Seat, t: number, now: number) {
    const { x: fx, y: fy } = at(d), x = Math.round(fx), y = Math.round(fy), n = Math.round(d.a * 1000) + d.row * 77, bob = hash(n, 7) > .7 && Math.sin(t * 2 + n) > .6 ? 1 : 0;
    const blink = d.st === "u" && Math.sin(t * 7) > -.2, since = now - (flash.get(d) ?? -9), up = d.st === "y" && since < 1.2;
    const [r, tone] = d.st === "y" ? [GREEN, .78] : d.st === "u" ? [BRASS, blink ? .9 : .5] : [BLUE, .3 + hash(n, 2) * .14];
    g.glow = d.st === "u" || up ? 1 : 0;
    if (d.st === "u") { rect(x - 6, y - 10, 12, 15, BRASS, blink ? 1 : .6); rect(x - 5, y - 9, 10, 13, RED, .2); }
    // bench back, shoulders, head
    rect(x - 4, y - 3, 8, 4, r, a => a < x - 2 ? tone + .12 : a > x + 2 ? tone - .14 : tone); rect(x - 1, y - 3, 1, 3, CREAM, .95);
    const hair = hash(n, 4) > .75 ? CREAM : BLACK;
    rect(x - 2, y - 7 + bob, 4, 4, WOOD, .92); rect(x - 2, y - 8 + bob, 4, 2, hair, hair === CREAM ? .5 : .15); px(x + 2, y - 6 + bob, hair, .2);
    if (d.st === "y") { const h = up ? 12 : 10; rect(x + 4, y - h, 1, h - 2, r, tone + .1); px(x + 4, y - h - 1, WOOD, 1); }
    g.glow = 0; rect(x - 5, y + 1, 10, 3, WOOD, (_, b) => b === y + 1 ? .85 : .5);
  }
  return {
    canvas,
    begin(v: Vote) { vote = v; flash.clear(); order = v.dots.slice().sort((a, b) => at(a).y - at(b).y); },
    end() { vote = null; },
    mark(d: Seat, now: number) { flash.set(d, now); },
    /** Nearest undecided member to a point in picture pixels, so a rough tap still counts */
    pick(x: number, y: number): Seat | undefined {
      let best: Seat | undefined, bd = 20;
      vote?.dots.forEach(d => { if (d.st !== "u") return; const p = at(d), q = Math.hypot(p.x - x, p.y - 3 - y); if (q < bd) { bd = q; best = d; } });
      return best;
    },
    spot: at,
    frame(t: number) {
      if (!vote) return;
      g.obj = 0; g.glow = 0; g.stamp(chamber);
      order.forEach(d => shade(at(d).x, at(d).y + 4, 6, 2)); order.forEach(d => member(d, t, t));
      g.stamp(rostrum); g.flush(i => g.G[i] ? 1 : light[i], () => true);
    },
  };
}
