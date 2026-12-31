// The Prime Minister's office as a painting. Same interface and scene units (320x180) as the pixel room it replaces.
import oda from "../art/oda.webp"; import kapi from "../art/oda-kapi.webp"; import ekran from "../art/oda-ekran.webp"; import kagit from "../art/oda-kagit.webp";
import kTv from "../art/kart-tv.webp"; import kKapi from "../art/kart-kapi.webp"; import kTel from "../art/kart-tel.webp";
import { AY, type Channel, type GameEvent } from "../engine.ts";
import type { RoomState } from "./room.ts";
type Per<T> = Record<Channel, T>; type Box = [x: number, y: number, w: number, h: number];
export const CHANNELS: Channel[] = ["tv", "tel", "fax", "kapi", "evrak"];
/** Touch areas in scene units */
export const HIT: Per<Box> = { tel: [25, 105, 67, 50], fax: [231, 106, 73, 47], evrak: [117, 136, 74, 33], kapi: [138, 11, 56, 101], tv: [220, 13, 80, 100] };
const GAUGE: Per<[number, number, number]> = { tel: [34, 156, 50], fax: [235, 155, 66], evrak: [122, 171, 64], kapi: [145, 113, 42], tv: [228, 114, 64] };
// outlines of what can call for attention
const EDGE: Per<number[]> = {
  tel: [32, 117, 31, 112, 37, 108, 52, 107, 74, 107, 86, 109, 90, 115, 89, 122, 81, 124, 77, 120, 74, 121, 78, 127, 85, 147, 84, 153, 37, 153, 36, 147, 44, 127, 48, 121, 44, 119, 39, 124, 33, 123],
  fax: [232, 150, 233, 125, 238, 121, 245, 121, 251, 117, 288, 117, 294, 121, 301, 123, 303, 150, 301, 152, 234, 152], evrak: [118, 166, 127, 142, 133, 138, 173, 138, 181, 142, 190, 164, 188, 168, 120, 168],
  kapi: [139, 110, 139, 12, 193, 12, 193, 110], tv: [226, 83, 226, 37, 294, 37, 294, 83] };
const per = <T>(v: T): Per<T> => ({ tel: v, fax: v, kapi: v, evrak: v, tv: v });
const load = (src: string) => { const i = new Image(); i.src = src; return i; }, ready = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
const FACE = '"Jersey 15",sans-serif';

export function createRoom(canvas: HTMLCanvasElement) {
  const K = 4.5; canvas.width = 320 * K; canvas.height = 180 * K; canvas.classList.add("painted");
  const c = canvas.getContext("2d")!, I = { oda: load(oda), kapi: load(kapi), ekran: load(ekran), kagit: load(kagit) };
  const st: RoomState = { mi: 0, prog: 0, heavy: false, open: null, ring: per(false), count: per(0), fuse: per(0), amt: per(0) }; let dim = 0;
  const put = (i: HTMLImageElement, [x, y, w, h]: Box, alpha: number) => { if (alpha <= 0 || !ready(i)) return; c.globalAlpha = alpha; c.drawImage(i, x, y, w, h); c.globalAlpha = 1; };
  const path = (p: number[]) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
  const glow = (x: number, y: number, r: number, color: string, a: number) => { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, "transparent"); c.globalAlpha = a; c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; };
  const word = (s: string, x: number, y: number, px: number, color: string, max?: number) => { c.font = `${px}px ${FACE}`; c.textAlign = "center"; c.fillStyle = color; c.fillText(s, x, y, max); };

  function weather(t: number) {
    const mo = st.mi % 12, snow = mo === 11 || mo < 2, rain = mo === 2 || mo === 9 || mo === 10; if (!snow && !rain) return;
    c.save(); c.beginPath(); for (const [x, y, w, h] of [[21.5, 14, 24.5, 17.5], [49, 14, 24.5, 17.5], [21, 34.5, 25, 37], [49, 34.5, 25, 37]]) c.rect(x, y, w, h); c.clip(); c.fillStyle = "#fffc"; c.strokeStyle = "#dfe9f077"; c.lineWidth = .3;
    for (let k = 0; k < 46; k++) { const a = k * 7.31 % 54, b = k * 13.7 % 60; if (snow) { c.beginPath(); c.arc(20 + (a + Math.sin(t * .8 + k) * 2 + 54) % 54, 13 + (b + t * (4 + k % 4 * 1.4)) % 60, .35 + k % 3 * .16, 0, 7); c.fill(); } else { const y = 13 + (b + t * (52 + k % 5 * 6)) % 60; c.beginPath(); c.moveTo(20 + a, y); c.lineTo(19.4 + a, y + 3.4); c.stroke(); } }
    c.restore();
  }
  function calendar() {
    const m = st.mi % 12, year = 1990 + Math.floor(st.mi / 12), len = new Date(year, m + 1, 0).getDate(), lead = (new Date(year, m, 1).getDay() + 6) % 7, today = Math.min(len - 1, Math.floor(st.prog * len));
    word(AY[m].toLocaleUpperCase("tr-TR"), 115.2, 30, 7.4, "#fbeecb", 32); word(String(year), 115, 39.6, 7.2, "#2a1a16");
    for (let k = 0; k < len; k++) { const q = (k + lead) % 7, x = 101 + q * 4.2, y = 42.2 + ((k + lead) / 7 | 0) * 2.7; c.fillStyle = k === today ? "#d0211c" : q > 4 ? "#b34a3ccc" : k < today ? "#3a2a2455" : "#3a2a24bb"; c.fillRect(x - (k === today ? .3 : 0), y - (k === today ? .3 : 0), k === today ? 3.4 : 2.8, k === today ? 2.2 : 1.5); }
  }
  /** Advance the props towards their target state */
  function step(dt: number) {
    for (const k of CHANNELS) { const speed = k === "fax" ? 1.4 : k === "kapi" ? 3 : 8, d = (st.ring[k] || st.open === k ? 1 : 0) - st.amt[k]; st.amt[k] += Math.sign(d) * Math.min(Math.abs(d), dt * speed); }
    const d = (st.heavy ? 1 : 0) - dim; dim += Math.sign(d) * Math.min(Math.abs(d), dt * 2);
  }
  function frame(t: number) {
    c.setTransform(K, 0, 0, K, 0, 0); c.fillStyle = "#1c0f10"; c.fillRect(0, 0, 320, 180); if (!ready(I.oda)) return;
    c.drawImage(I.oda, 0, 0, 320, 180); weather(t); calendar();
    put(I.kapi, [138, 11, 56, 103], st.amt.kapi); put(I.ekran, [226, 38, 56, 46], st.amt.tv);
    if (st.amt.tv > .5) { c.save(); c.beginPath(); c.roundRect(230.5, 42, 47.5, 38.5, 4); c.clip(); c.fillStyle = "#b5201cee"; c.fillRect(228, 71.5, 52, 9); word("SON DAKİKA", 254, 78.3, 7.6, "#fdf0cf"); c.fillStyle = `rgba(255,255,255,${.03 + Math.sin(t * 9) * .02})`; c.fillRect(228, 40, 52, 42); c.restore(); glow(254, 62, 46, "#4b8fc4", .16 * (1 + dim * 1.4) * st.amt.tv); }
    // the sheet climbs out of the slot
    if (st.amt.fax > 0 && ready(I.kagit)) { const h = 25 * st.amt.fax; c.save(); c.beginPath(); c.moveTo(247, 129.5 - h); c.lineTo(286, 129.5 - h); c.lineTo(285, 129.5); c.lineTo(251, 129.5); c.closePath(); c.clip(); c.drawImage(I.kagit, 246, 104 + (25 - h), 42, 28); c.restore(); }
    if (st.ring.tel) {
      const j = Math.floor(t * 22) % 2 ? .5 : -.5; c.save(); path(EDGE.tel); c.clip(); c.drawImage(I.oda, j, -.25, 320, 180); c.restore();
      c.strokeStyle = "#f1c85a"; c.lineWidth = .9; c.lineCap = "round"; for (const [x, a] of [[92, 0], [28, Math.PI]]) for (let k = 0; k <= Math.floor(t * 6) % 3; k++) { c.beginPath(); c.arc(x, 112, 4 + k * 3.4, a - .6, a + .6); c.stroke(); }
    }
    if (st.amt.kapi) glow(168, 118, 44, "#e8c27a", .2 * st.amt.kapi);
    glow(103, 128, 40, "#e8b04a", (.12 + Math.sin(t * 1.7) * .008) * (1 - dim));
    if (dim) { c.globalAlpha = dim * .62; c.fillStyle = "#07060a"; c.fillRect(0, 0, 320, 180); c.globalAlpha = 1; }
    for (const k of CHANNELS) {
      if (st.ring[k]) { path(EDGE[k]); c.lineJoin = "round"; const p = .55 + Math.sin(t * 6) * .35; c.save(); c.globalAlpha = p; c.shadowColor = "#ffcf5a"; c.shadowBlur = 22; c.strokeStyle = "#ffd873"; c.lineWidth = 1.1; c.stroke(); c.stroke(); c.restore(); }
      const [x, y, w] = GAUGE[k], f = st.fuse[k], n = st.count[k];
      if (f > 0) { c.fillStyle = "#140d0f"; c.fillRect(x, y, w, 3.6); c.fillStyle = f < .35 ? "#d8392c" : "#e3b548"; c.fillRect(x + .8, y + .8, Math.max(1, (w - 1.6) * f), 2); }
      if (n > 1) { const [hx, hy, hw] = HIT[k]; c.fillStyle = "#140d0f"; c.beginPath(); c.arc(hx + hw - 3, hy + 4, 5.6, 0, 7); c.fill(); c.fillStyle = "#c4261f"; c.beginPath(); c.arc(hx + hw - 3, hy + 4, 4.8, 0, 7); c.fill(); word(String(Math.min(n, 9)), hx + hw - 3, hy + 6.8, 8.6, "#fdf0cf"); }
    }
  }
  return { st, step, frame, canvas, scale: K };
}

// ---------- the picture at the top of a card ----------
/** Pictures of the events (`s5`) and of their options (`s5-0`) stay outside the page, in public/olay, cut by tools/olay.py */
const file = (name: string) => `${import.meta.env.BASE_URL}olay/${name}.webp`;
/** The three elections offer the same two options */
const SAME: Record<string, string> = { s33: "s8", s50: "s8" };
export const optionArt = (e: GameEvent, i: number) => file(i === 2 && e.art ? e.art : `${SAME[e.id] ?? e.id}-${i}`);
const SCENE = new Map<string, HTMLImageElement>(), CLOSE: Partial<Per<HTMLImageElement>> = { tv: load(kTv), kapi: load(kKapi), tel: load(kTel) }, DESK = load(oda);
const scene = (e: GameEvent) => { let i = SCENE.get(e.id); if (!i) SCENE.set(e.id, i = load(file(e.id === "s50" ? "s8" : e.id))); return i; };
/** Fetches an event's pictures while it is still ringing, so that the card opens with them */
export function preload(e: GameEvent) { if (SCENE.has(e.id)) return; scene(e); e.o.forEach((_, i) => load(optionArt(e, i))); }
let art: HTMLCanvasElement | null = null;
export const cardCanvas = () => { if (!art) { art = document.createElement("canvas"); art.width = 640; art.height = 224; art.className = "painted"; } return art; };
export function drawCard(e: GameEvent, t: number) {
  const c = cardCanvas().getContext("2d")!, i = scene(e), z = 1.03 + Math.sin(t * .5) * .02, x = 320 - 320 * z, y = 112 - 112 * z; c.imageSmoothingQuality = "high";
  if (i && ready(i)) { c.drawImage(i, x, y, 640 * z, 224 * z); return; }
  c.fillStyle = "#140d0f"; c.fillRect(0, 0, 640, 224); if (i && !i.complete) return;
  // no picture, or it could not be fetched: show the object that rang instead
  const near = CLOSE[e.ch]; if (near && ready(near)) c.drawImage(near, x, y, 640 * z, 224 * z); else if (ready(DESK)) c.drawImage(DESK, (e.ch === "fax" ? 226 : 114) * 4.5, (e.ch === "fax" ? 108 : 133) * 4.5, 84 * 4.5, 29.4 * 4.5, x, y, 640 * z, 224 * z);
}
