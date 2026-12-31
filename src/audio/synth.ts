// Every sound is computed here as plain samples: no files, no licences, and measurable in a test.
export const SR = 32000;
export const TAU = Math.PI * 2, len = (s: number) => Math.round(s * SR);
type Buf = Float32Array;

export function rng(seed: number) { let a = seed * 0x9e3779b9 | 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const mix = (into: Buf, from: Buf, at = 0, g = 1) => { const o = len(at); for (let i = 0; i < from.length && i + o < into.length; i++) into[i + o] += from[i] * g; return into; };
/** Topology-preserving filter whose cutoff can move while it runs */
export class Filter {
  a = 0; b = 0; lp = 0; bp = 0; hp = 0;
  run(x: number, f: number, q: number) { const g = Math.tan(Math.PI * Math.min(f, SR * .45) / SR), k = 1 / q, h = 1 / (1 + g * (g + k)); this.hp = (x - (g + k) * this.a - this.b) * h; const v = g * this.hp; this.bp = v + this.a; this.a = this.bp + v; const w = g * this.bp; this.lp = w + this.b; this.b = this.lp + w; return this; }
}
/** Slow random drift between 0 and 1 */
export function drift(r: () => number, rate: number) { let p = 1, a = r(), b = r(); return () => { p += rate / SR; if (p >= 1) { p -= 1; a = b; b = r(); } const u = p * p * (3 - 2 * p); return a + (b - a) * u; }; }
export function room(x: Buf, wet: number, size = 1, decay = .72): Buf {
  const out = new Float32Array(x.length), low = [0, 0, 0, 0];
  const lines = [.0297, .0371, .0411, .0437].map(s => new Float32Array(len(s * size))), at = [0, 0, 0, 0], ap = [.005, .0017].map(s => new Float32Array(len(s))), pa = [0, 0];
  for (let i = 0; i < x.length; i++) {
    let s = 0; for (let k = 0; k < 4; k++) { const l = lines[k], y = l[at[k]]; low[k] += (y - low[k]) * .45; l[at[k]] = x[i] + low[k] * decay; at[k] = (at[k] + 1) % l.length; s += y; }
    s *= .25; for (let k = 0; k < 2; k++) { const l = ap[k], y = l[pa[k]], z = s + y * -.6; l[pa[k]] = z; s = y + z * .6; pa[k] = (pa[k] + 1) % l.length; }
    out[i] = x[i] * (1 - wet * .5) + s * wet;
  } return out;
}
/** Remove rumble and offset, set loudness, round off peaks */
export function finish(x: Buf, rms: number, fade = .004): Buf {
  const f = new Filter(), y = new Float32Array(x.length); let e = 0; for (let i = 0; i < x.length; i++) { y[i] = f.run(x[i], 38, .7).hp; e += y[i] * y[i]; }
  const g = 10 ** (rms / 20) / Math.sqrt(e / x.length + 1e-12), n = len(fade);
  for (let i = 0; i < y.length; i++) { const v = y[i] * g; y[i] = (Math.abs(v) < .5 ? v : Math.sign(v) * (.5 + .4 * Math.tanh((Math.abs(v) - .5) / .4))) * Math.min(1, i / n, (y.length - 1 - i) / n); } return y;
}
/** Fold the tail over the start so that a loop has no seam */
export function loop(x: Buf, seconds: number, rms: number): Buf {
  const y0 = finish(x, rms, .001), n = len(seconds), c = x.length - n - 64, y = y0.slice(32, 32 + n);
  for (let i = 0; i < c; i++) { const u = i / c * Math.PI / 2; y[i] = y[i] * Math.sin(u) + y0[32 + n + i] * Math.cos(u); } return y;
}
/** Struck object: a set of decaying partials */
export function modes(seconds: number, parts: [hz: number, amp: number, decay: number][]): Buf { const y = new Float32Array(len(seconds)); for (const [f, a, d] of parts) for (let i = 0; i < y.length; i++) y[i] += Math.sin(TAU * f * i / SR) * a * Math.exp(-i / SR / d); return y; }
export function burst(seconds: number, hz: number, q: number, attack: number, decay: number, r: () => number, to = hz): Buf { const y = new Float32Array(len(seconds)), f = new Filter(); for (let i = 0; i < y.length; i++) { const t = i / SR, e = t < attack ? t / attack : Math.exp(-(t - attack) / decay); y[i] = f.run(r() * 2 - 1, to + (hz - to) * Math.exp(-t / decay), q).bp * e; } return y; }

// ---------- voices ----------
const VOWEL: [number, number, number][] = [[750, 1250, 2500], [500, 1800, 2550], [400, 1350, 2350], [310, 2150, 2800], [500, 900, 2400], [450, 1500, 2250], [330, 800, 2250], [310, 1650, 2200]];
export function speech(seconds: number, hz: number, r: () => number, rest: number, bright: number): Buf {
  const y = new Float32Array(len(seconds)), f = [new Filter(), new Filter(), new Filter()], hiss = new Filter(), v: number[] = [...VOWEL[0]]; let i = 0, ph = r();
  while (i < y.length) {
    if (r() < rest) { i += len(.25 + r() * .9); continue; }
    const count = 3 + (r() * 9 | 0), tone = .9 + r() * .3;
    for (let s = 0; s < count && i < y.length; s++) {
      const n = len(.11 + r() * .11), to = VOWEL[r() * 8 | 0], stress = .55 + r() * .45, p0 = hz * tone * (1.12 - s / count * .26) * (.95 + r() * .1), cons = r() < .55 ? len(.018 + r() * .035) : 0, cf = 1800 + r() * 2600;
      for (let k = 0; k < n && i < y.length; k++, i++) {
        const u = k / n, e = Math.sin(Math.PI * Math.min(1, u * 1.08)) ** .7 * stress; for (let j = 0; j < 3; j++) v[j] += (to[j] - v[j]) * .0025;
        ph += p0 * (1 + Math.sin(i * .0011) * .01) / SR; ph -= Math.floor(ph); const g = ph < .6 ? Math.sin(ph / .6 * Math.PI) ** 2 - .32 : -.32, src = g + (r() - .5) * .05;
        y[i] += (f[0].run(src, v[0], 7).bp * 1 + f[1].run(src, v[1], 9).bp * .55 * bright + f[2].run(src, v[2], 10).bp * .25 * bright) * e;
        const c = hiss.run(r() * 2 - 1, cf, 1.6).bp; if (k < cons) y[i] += c * .16 * bright * Math.sin(Math.PI * k / cons);
      }
    }
    i += len(.12 + r() * .5);
  } return y;
}
// ---------- talking and pages ----------
/** One mumbled syllable */
export function mumble(take: number) { const r = rng(240 + take), y = new Float32Array(len(.15)), v = VOWEL[take % 8], w = VOWEL[(take * 3 + 1) % 8], f = [new Filter(), new Filter(), new Filter()]; let ph = 0; for (let i = 0; i < y.length; i++) { const u = i / y.length; ph += 128 * (1.06 - u * .12) / SR; ph -= Math.floor(ph); const s = (ph < .6 ? Math.sin(ph / .6 * Math.PI) ** 2 - .32 : -.32) + (r() - .5) * .04, m = Math.max(0, u - .4); y[i] = (f[0].run(s, v[0] + (w[0] - v[0]) * m, 6).bp + f[1].run(s, v[1] + (w[1] - v[1]) * m, 8).bp * .5) * Math.sin(Math.PI * u) ** .8; } const q = new Filter(); for (let i = 0; i < y.length; i++) y[i] = q.run(y[i], 1900, .7).lp; return finish(y, -28); }
export function paper(seconds: number, parts: [number, number, number][], snap: number | null, seed: number) { const r = rng(seed), y = new Float32Array(len(seconds)); for (const [t, d, a] of parts) { const n = len(d), o = len(t), f = new Filter(), g = drift(r, 28); let c = 0; for (let i = 0; i < n && o + i < y.length; i++) { const u = i / n; if (r() < .004 + .01 * g()) c = (.5 + r()) * 1.6; c *= .985; y[o + i] += f.run((r() * 2 - 1) * (.18 + c), 2300 + 2600 * u + 900 * g(), .8).bp * Math.sin(Math.PI * u) ** .8 * a; } } if (snap !== null) { mix(y, burst(.09, 1900, .8, .0008, .014, r), snap, 1.5); mix(y, modes(.1, [[150, .35, .025]]), snap); } return finish(y, -26); }
export const pageTurn = () => paper(.95, [[0, .5, .8], [.35, .55, 1]], null, 300);
export const pageSnap = () => paper(1, [[0, .35, .6], [.3, .3, 1], [.62, .3, .5]], .55, 301);
