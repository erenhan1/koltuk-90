// The sounds cannot be heard here, but they can be measured: level, clipping, offset, seams, brightness.
import assert from "node:assert/strict"; import fs from "node:fs";
import { OFFICE } from "../src/audio/office.ts"; import { SR } from "../src/audio/synth.ts";
const out = process.argv[2], db = v => 20 * Math.log10(v + 1e-9);
for (const s of OFFICE) { assert.ok(s.v.some(v => v.id === s.oneri)); for (const v of s.v) {
  const t0 = performance.now(), takes = Array.from({ length: v.takes ?? 1 }, (_, k) => v.make(k)), ms = performance.now() - t0, x = takes[0], n = s.id + "/" + v.id;
  let pk = 0, e = 0, dc = 0, zc = 0; for (const b of takes) assert.ok(b.every(Number.isFinite), n); for (let i = 0; i < x.length; i++) { pk = Math.max(pk, Math.abs(x[i])); e += x[i] ** 2; dc += x[i]; if (i && x[i] * x[i - 1] < 0) zc++; }
  dc /= x.length; const rms = Math.sqrt(e / x.length); let win = 0; const W = SR * .05 | 0; for (let i = 0; i + W <= x.length; i += W) { let q = 0; for (let j = i; j < i + W; j++) q += x[j] ** 2; win = Math.max(win, Math.sqrt(q / W)); }
  assert.ok(pk < .95, n + " clips"); assert.ok(pk > .004, n + " silent"); assert.ok(Math.abs(dc) < .004, n + " offset"); if (takes.length > 1) assert.notDeepEqual(takes[0], takes[1]);
  let seam = ""; if (s.loop) { let step = 0; for (let i = 1; i < x.length; i++) step = Math.max(step, Math.abs(x[i] - x[i - 1])); const j = Math.abs(x[0] - x.at(-1)); assert.ok(j <= step, n + " seam"); seam = ` seam ${(j / step).toFixed(2)}`; } else assert.ok(Math.abs(x[0]) < .01 && Math.abs(x.at(-1)) < .01, n + " click");
  console.log(`${n.padEnd(20)} ${(x.length / SR).toFixed(2)}s rms ${db(rms).toFixed(0)} loudest ${db(win).toFixed(0)} peak ${db(pk).toFixed(0)} dB, ~${(zc / 2 / (x.length / SR)).toFixed(0)} Hz, ${ms.toFixed(0)} ms${seam}`);
  if (out) { const h = Buffer.alloc(44), d = Buffer.alloc(x.length * 2); x.forEach((q, i) => d.writeInt16LE(Math.round(q * 32767), i * 2)); h.write("RIFF", 0); h.writeUInt32LE(36 + d.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(`${out}/${s.id}-${v.id}.wav`, Buffer.concat([h, d])); }
} }
