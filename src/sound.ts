import type { Channel } from "./engine.ts";

let ac: AudioContext | null = null;
export const sound = { on: true };
export function wake() { try { ac ??= new AudioContext(); void ac.resume(); } catch { ac = null; } }

type Note = [freq: number, at: number, len: number];
const RING: Record<Channel, Note[]> = {
  tel: [[880, 0, .12], [880, .18, .12]], fax: [[1400, 0, .06], [1900, .08, .06], [1400, .16, .06]],
  kapi: [[140, 0, .07], [140, .14, .07]], evrak: [[520, 0, .05]], tv: [[440, 0, .25]],
};
function play(notes: Note[], type: OscillatorType, vol = .05) {
  if (!sound.on || !ac) return;
  for (const [f, at, len] of notes) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.frequency.value = f; o.type = type; g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0, t + len * .7, .02);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len + .1);
  }
}
export const ring = (ch: Channel, heavy: boolean) => heavy ? play([[110, 0, .9]], "sine", .06) : play(RING[ch], ch === "kapi" ? "square" : "sine");
export const tick = () => play([[660, 0, .04], [990, .05, .05]], "square", .03);
export function paper() {
  if (!sound.on || !ac) return;
  const n = ac.sampleRate * .25 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2 * (Math.sin(i / 260) > 0 ? 1 : .3);
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = .05; s.connect(g); g.connect(ac.destination); s.start();
}
