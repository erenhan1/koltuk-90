// The assembly: a painted hemicycle of benches facing the rostrum. Scene units are 320x160, whatever the canvas measures.
import type { Seat, Vote } from "../engine.ts";
import salon from "../art/meclis.webp"; import vekiller from "../art/vekiller.webp";
import { hash } from "./raster.ts";

const K = 4, CX = 160, CY = 137, RX = [58, 81, 104, 127, 150], RY = [38, 56, 74, 92, 110];
/** Members' sheet, see tools/meclis.py: cell size, where the body's middle is, sheet pixels per scene unit */
const CW = 100, CH = 118, MID = 56, PX = 6.2, ROW = { n: 0, u: 1, y: 2 };
const at = (d: Seat) => ({ x: CX - RX[d.row] * Math.cos(d.a), y: CY - RY[d.row] * Math.sin(d.a) });
const load = (src: string) => { const i = new Image(); i.src = src; return i; };

export function createParliament(canvas: HTMLCanvasElement) {
  canvas.width = 320 * K; canvas.height = 160 * K; canvas.classList.add("painted");
  const c = canvas.getContext("2d")!, hall = load(salon), people = load(vekiller), flash = new Map<Seat, number>(), calm = matchMedia("(prefers-reduced-motion:reduce)");
  let vote: Vote | null = null, order: Seat[] = [];
  const halo = document.createElement("canvas"); halo.width = halo.height = 128;
  { const h = halo.getContext("2d")!, g = h.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, "#fff0b0"); g.addColorStop(.45, "#ffc93cbb"); g.addColorStop(1, "#ffb52000"); h.fillStyle = g; h.fillRect(0, 0, 128, 128); }

  function member(d: Seat, t: number) {
    const { x, y } = at(d), n = Math.round(d.a * 1000) + d.row * 77, who = Math.floor(hash(n, 4) * 6) % 6, since = t - (flash.get(d) ?? -9), still = calm.matches;
    const beat = d.st === "u" ? still ? .8 : .5 + Math.sin(t * 6) * .5 : 0, pop = d.st === "y" && since < .5 && !still ? Math.sin(since / .5 * Math.PI) * .35 : 0;
    const z = (d.st === "u" ? 1.16 + beat * .08 : 1) + pop, w = CW / PX * z, h = CH / PX * z, foot = y - 1.5 + (!still && d.st !== "u" ? Math.sin(t * 1.3 + n) * .12 : 0);
    if (d.st === "u" || since < 1.2) { const r = 13 + beat * 3; c.globalAlpha = d.st === "u" ? .65 + beat * .35 : Math.max(0, 1 - since / 1.2); c.drawImage(halo, x - r, foot - 8 - r, r * 2, r * 2); c.globalAlpha = 1; }
    c.fillStyle = "#1a0c0a77"; c.beginPath(); c.ellipse(x, foot, 6.6 * z, 1.5, 0, 0, 7); c.fill();
    c.drawImage(people, who * CW + 1, ROW[d.st] * CH + 1, CW - 2, CH - 2, x - MID / PX * z, foot - h, w, h);
  }
  return {
    canvas,
    begin(v: Vote) { vote = v; flash.clear(); order = v.dots.slice().sort((a, b) => at(a).y - at(b).y); },
    end() { vote = null; },
    mark(d: Seat, now: number) { flash.set(d, now); },
    /** Nearest undecided member to a point in canvas pixels, so a rough tap still counts */
    pick(px: number, py: number): Seat | undefined {
      let best: Seat | undefined, bd = 20;
      vote?.dots.forEach(d => { if (d.st !== "u") return; const p = at(d), q = Math.hypot(p.x - px / K, p.y - 8 - py / K); if (q < bd) { bd = q; best = d; } });
      return best;
    },
    spot: at,
    frame(t: number) {
      if (!vote) return;
      c.setTransform(K, 0, 0, K, 0, 0); c.imageSmoothingQuality = "high"; c.fillStyle = "#3a120f"; c.fillRect(0, 0, 320, 160);
      if (!hall.naturalWidth || !people.naturalWidth) return;
      c.drawImage(hall, 0, 0, 320, 160); c.fillStyle = "#12060855"; c.fillRect(0, 0, 320, 160);
      // the undecided come last so that nobody covers them
      order.forEach(d => d.st !== "u" && member(d, t)); order.forEach(d => d.st === "u" && member(d, t));
    },
  };
}
