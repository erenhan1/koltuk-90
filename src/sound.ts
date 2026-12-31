// What the office sounds like, and when. The recipes are in audio/office.ts.
import { OFFICE, warmHall, type OfficeId } from "./audio/office.ts";
import { SR } from "./audio/synth.ts";
import type { Channel } from "./engine.ts";

export const PICKS = "koltuk90.ofis";
/** The listening page (local only) can try another take of a sound in the game */
function picks(): Partial<Record<OfficeId, string>> { if (!import.meta.env.DEV) return {}; try { return JSON.parse(localStorage.getItem(PICKS) ?? "{}") ?? {}; } catch { return {}; } }
const chosen = picks(), sound = (id: OfficeId) => OFFICE.find(s => s.id === id)!, bufs = new Map<string, AudioBuffer[]>();
let ac: AudioContext | null = null, out: GainNode | null = null, on = true, turn = 0;
interface Playing { src: AudioBufferSourceNode; g: GainNode; calling: boolean }
const live = new Set<Playing>(); let bed: Playing | null = null, quietUntil = 0, nextCall = 0;

export const isOn = () => on;
/** Browsers only allow sound after a tap, so call this from one */
export function wake() {
  try {
    if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = on ? 1 : 0; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; out.connect(lim).connect(ac.destination); }
    void ac.resume();
  } catch { ac = null; }
}
export function mute(off: boolean) { on = !off; if (ac && out) out.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, .03); }
function render(id: OfficeId, take = chosen[id]) {
  const s = sound(id), v = s.v.find(x => x.id === take) ?? s.v.find(x => x.id === s.oneri)!, key = id + "/" + v.id; let list = bufs.get(key);
  if (!list) bufs.set(key, list = Array.from({ length: v.takes ?? 1 }, (_, k) => { const x = v.make(k), b = new AudioBuffer({ length: x.length, sampleRate: SR }); b.getChannelData(0).set(x); return b; }));
  return list;
}
/** Computes the sounds one by one while the start page is being read, so that none has to be made in mid-game */
export function prepare() { const todo = [...OFFICE.filter(s => s.id !== "meclis").map(s => () => { render(s.id); }), ...warmHall, () => { render("meclis"); }], next = () => { const job = todo.shift(); if (!job) return; try { job(); } catch { return; } setTimeout(next, 40); }; setTimeout(next, 600); }
function fade(p: Playing, s: number) { if (!ac) return; p.g.gain.setTargetAtTime(0, ac.currentTime, s / 4); try { p.src.stop(ac.currentTime + s * 1.6); } catch { /* already over */ } }
export function play(id: OfficeId, o: { gain?: number; at?: number; calling?: boolean; take?: string } = {}): number {
  if (!ac || !out) return 0;
  const s = sound(id), list = render(id, o.take), src = ac.createBufferSource(), g = ac.createGain(), p = { src, g, calling: !!o.calling };
  src.buffer = list[turn++ % list.length]; src.loop = !!s.loop; g.gain.value = s.level * (o.gain ?? 1); src.connect(g).connect(out); src.onended = () => live.delete(p); live.add(p); src.start(ac.currentTime + (o.at ?? 0));
  if (s.loop) bed = p; return src.buffer.duration;
}
export function stopAll(s = .15) { for (const p of live) fade(p, s); bed = null; }

/** Something in the room calls. A tragedy silences the rest, and nothing cheerful follows on its heels. */
export function ring(ch: Channel, heavy: boolean) {
  if (!ac || !on) return; const now = ac.currentTime;
  if (heavy) { if (now < quietUntil) return; stopAll(.2); quietUntil = now + 3; play("agir"); return; }
  if (now < quietUntil) return;
  const at = Math.max(0, nextCall - now); if (at > 1.5) return; nextCall = now + at + .9; play(ch, { at, calling: true });
}
/** The call has been answered */
export function answered() { for (const p of live) if (p.calling) fade(p, .12); nextCall = 0; }
export const paper = (heavy = false) => { play("gazete", { gain: heavy ? .5 : 1 }); };
export const decide = (heavy: boolean) => { if (!heavy) play("karar"); };
export const persuaded = () => { play("ikna"); };
export const won = () => { play("alkis"); };
export function hall(open: boolean) { if (bed) { fade(bed, .6); bed = null; } if (open) play("meclis"); }
document.addEventListener("visibilitychange", () => { if (ac) void (document.hidden ? ac.suspend() : ac.resume()); });
