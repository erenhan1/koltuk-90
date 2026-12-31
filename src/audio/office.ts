// The sounds of the Prime Minister's office. Computed like the rest: no files, no licences.
import { Filter, SR, TAU, burst, finish, len, loop, mix, modes, mumble, pageSnap, pageTurn, paper, rng, room, speech } from "./synth.ts";

export type OfficeId = "tel" | "fax" | "kapi" | "evrak" | "tv" | "agir" | "gazete" | "karar" | "ikna" | "meclis" | "alkis";
export interface OfficeSound { id: OfficeId; ad: string; yer: string; loop?: boolean; level: number; oneri: string; v: { id: string; ad: string; not: string; takes?: number; make: (take: number) => Float32Array }[] }
const empty = (s: number) => new Float32Array(len(s));

// ---------- the red telephone ----------
/** Two brass gongs and a clapper that swings between them */
function bell(rings: [from: number, to: number][], seconds: number, take: number) {
  const r = rng(400 + take), y = empty(seconds), gong = (f: number) => { const g = modes(.9, [[f, .5, .2], [f * 2.41, .42, .15], [f * 3.86, .22, .09], [f * 5.2, .12, .05]]); return mix(g, burst(.012, 3800, 1.2, .0003, .002, r), 0, .5); };
  const two = [gong(1065), gong(1290)]; let k = 0;
  for (const [from, to] of rings) for (let t = from; t < to; t += .0225 + r() * .0012) mix(y, two[k++ % 2], t, .26 + r() * .08);
  mix(y, modes(.2, [[310, .25, .03], [520, .15, .02]]), rings[0][0]);
  return finish(room(y, .2, .8, .55), -25, .003);
}
const phoneLong = (k: number) => bell([[0, .95]], 1.8, k), phoneDouble = (k: number) => bell([[0, .38], [.58, .96]], 1.7, k);

// ---------- the fax ----------
/** Everything a fax says comes out of one small loudspeaker */
function speaker(y: Float32Array) { const f = new Filter(), g = new Filter(); for (let i = 0; i < y.length; i++) y[i] = f.run(g.run(y[i], 480, .7).hp, 3200, .8).lp; return y; }
function printing(seconds: number, r: () => number) {
  const y = empty(seconds), f = new Filter(), g = new Filter(), h = new Filter(); let ph = 0, line = 0, ink = .5;
  for (let i = 0; i < y.length; i++) {
    const t = i / SR, e = Math.min(1, t / .05, (seconds - t) / .06); line += 21 / SR; if (line >= 1) { line -= 1; ink = r() < .18 ? .12 : .4 + r() * .6; }
    ph += (212 + 5 * Math.sin(TAU * 21 * t)) / SR; const step = (ph % 1) < .32 ? 1 : -.4;
    y[i] = (f.run(step, 640, 1.8).bp * .3 + g.run(step, 240, 1.4).bp * .3 + h.run(r() * 2 - 1, 3000, 1.1).bp * .34 * ink * (line < .72 ? 1 : .25)) * e;
  } return y;
}
function faxPaper(take: number) {
  const r = rng(420 + take), y = empty(2.1), tone = empty(.3); for (let i = 0; i < tone.length; i++) tone[i] = Math.sin(TAU * 1100 * i / SR) * .22 * Math.min(1, i / 160, (tone.length - i) / 160);
  mix(y, speaker(tone), 0); mix(y, printing(1.35, r), .4); mix(y, modes(.12, [[420, .5, .02], [1150, .3, .012]]), 1.8); mix(y, burst(.06, 2600, .9, .001, .012, r), 1.8, .9); return finish(room(y, .18, .8, .55), -27);
}
function faxShake(take: number) {
  const r = rng(440 + take), y = empty(2.2), t = empty(1.15), f = new Filter(); let ph = 0, bit = 0;
  for (let i = 0; i < t.length; i++) { const s = i / SR; if (i % 107 === 0) bit = r() < .5 ? 0 : 1; const hz = s < .32 ? 2100 : s < .38 ? 0 : bit ? 1650 : 1850; ph += hz / SR; const e = Math.min(1, s / .005, (1.15 - s) / .02); t[i] = (s < .74 ? (hz ? Math.sin(TAU * ph) * .3 : 0) : f.run(r() * 2 - 1, 1800, 1.1).bp * .75 + Math.sin(TAU * 1700 * s) * .1) * e; }
  mix(y, speaker(t)); mix(y, printing(.8, r), 1.2); mix(y, burst(.06, 2600, .9, .001, .012, r), 2.02, .7); return finish(room(y, .18, .8, .55), -29);
}

// ---------- the door ----------
function knocks(at: [t: number, a: number][], soft: boolean, take: number) {
  const r = rng(460 + take), y = empty(1.15);
  for (const [t, a] of at) {
    const v = .96 + r() * .08, k = empty(.3), o = t + r() * .012;
    if (soft) { mix(k, modes(.28, [[82 * v, 1, .045], [148 * v, .5, .03], [260 * v, .4, .022], [450 * v, .3, .014]])); mix(k, burst(.08, 700, .7, .002, .012, r), 0, 1.4); }
    else { mix(k, modes(.28, [[128 * v, .8, .035], [236 * v, .6, .026], [415 * v, .55, .02], [790 * v, .35, .013]])); mix(k, burst(.05, 1300, .8, .0006, .007, r), 0, .9); mix(k, burst(.06, 2400, 2, .002, .01, r), .022, .12); }
    mix(y, k, o, a);
  } return finish(room(y, .3, 1.1, .66), -24);
}
const knockWood = (k: number) => knocks([[0, .85], [.17, .75], [.34, 1]], false, k), knockSoft = (k: number) => knocks([[0, .9], [.26, 1]], true, k);

// ---------- papers on the desk ----------
function folder(take: number) {
  const r = rng(480 + take), y = empty(.95); mix(y, paper(.4, [[0, .36, .8]], null, 481 + take), 0, .7); mix(y, modes(.3, [[88, 1, .04], [171, .5, .028], [330, .2, .016]]), .3, .8); mix(y, burst(.12, 1150, .6, .001, .018, r), .3, 1.5); mix(y, burst(.14, 2600, .7, .01, .03, r), .33, .35); mix(y, paper(.5, [[0, .4, .6]], null, 485 + take), .42, .35); return finish(room(y, .15, .8, .5), -26);
}
function slide(take: number) {
  const r = rng(500 + take), y = empty(.85), f = new Filter(); for (let i = 0; i < len(.42); i++) { const u = i / len(.42); y[i] = f.run(r() * 2 - 1, 1300 + 1500 * u, .7).bp * Math.sin(Math.PI * u) ** .7 * (.5 + .5 * Math.sin(i * .012) ** 2) * .4; }
  for (const t of [.46, .6]) { mix(y, modes(.12, [[240, .4, .016], [610, .2, .01]]), t, .8); mix(y, burst(.05, 1900, .8, .001, .008, r), t, .9); } return finish(room(y, .15, .8, .5), -27);
}

// ---------- the television ----------
const NOTE = (n: number) => 440 * 2 ** ((n - 69) / 12);
/** A studio synthesiser's idea of brass */
function brass(seconds: number, notes: number[], soft: number) {
  const y = empty(seconds + .25), f = new Filter(), ph = notes.flatMap(() => [0, .37]);
  for (let i = 0; i < y.length; i++) { const t = i / SR, e = t < seconds ? Math.min(1, t / .012) : Math.exp(-(t - seconds) / .06); let s = 0; notes.forEach((n, k) => { for (const d of [0, 1]) { const j = k * 2 + d; ph[j] = (ph[j] + NOTE(n) * (d ? 1.004 : .997) / SR) % 1; s += ph[j] * 2 - 1; } }); y[i] = f.run(s / notes.length, 700 + 2300 * soft * Math.min(1, t / .03) * Math.exp(-t / .5), .9).lp * e * .4; } return y;
}
function sting(y: Float32Array, at: number) { for (const [t, d, n] of [[0, .07, [57, 62, 69]], [.13, .07, [57, 62, 69]], [.26, .07, [58, 63, 70]], [.42, .55, [58, 65, 70, 74]]] as [number, number, number[]][]) mix(y, brass(d, n, .8), at + t, .8); mix(y, modes(.7, [[58, 1, .16], [87, .4, .09]]), at + .42, .35); return y; }
function tvOn(take: number) {
  const r = rng(520 + take), y = empty(2), f = new Filter(); mix(y, modes(.08, [[900, .4, .008], [2100, .3, .005]])); mix(y, burst(.03, 2800, 1, .0004, .004, r), 0, .9); mix(y, modes(.45, [[100, .7, .1], [200, .3, .07], [50, .5, .1]]), .05, .35);
  for (let i = 0; i < len(.42); i++) { const t = i / SR; y[i + len(.08)] += f.run(r() * 2 - 1, 3400, .6).bp * .22 * Math.min(1, t / .02) * Math.max(0, 1 - t / .42); } sting(y, .4); return finish(room(y, .2, .9, .6), -26);
}
const tvNews = () => finish(room(sting(empty(1.6), 0), .25, 1, .62), -26);

// ---------- a tragedy ----------
/** One low bell, far away */
function lowBell() { const y = modes(4, [[110, .4, 1.1], [220.6, .42, 1], [262.5, .24, .85], [330, .3, .8], [441, .26, .7], [664, .14, .4], [886, .07, .25]]), f = new Filter(); for (let i = 0; i < y.length; i++) y[i] = f.run(y[i], 1200, .6).lp * Math.min(1, i / len(.012)); return finish(room(y, .55, 1.9, .78), -27, .01); }
function lowTone() { const y = empty(3.4), f = new Filter(), r = rng(541); for (let i = 0; i < y.length; i++) { const t = i / SR, e = Math.sin(Math.PI * Math.min(1, t / 3.4) ** .55) ** 1.4; let s = 0; for (const [hz, a] of [[73.4, .5], [110, .5], [110.6, .4], [146.8, .5], [220, .42], [293.7, .34], [349.2, .24], [440, .16]]) s += Math.sin(TAU * hz * t) * a; y[i] = (s * .2 + f.run(r() * 2 - 1, 260, 1).bp * .05) * e; } return finish(room(y, .5, 1.9, .78), -28, .02); }

// ---------- the player's hand ----------
function pen(take: number) { const r = rng(560 + take), y = empty(.8), f = new Filter(); for (const [t, d, a] of [[0, .13, .8], [.15, .08, .6], [.25, .17, 1], [.5, .22, .9]]) { const n = len(d), o = len(t); let c = 0; for (let i = 0; i < n; i++) { const u = i / n; if (r() < .03) c = r(); c *= .97; y[o + i] += f.run((r() * 2 - 1) * (.4 + c), 2500 + 1300 * Math.sin(u * 5 + a), 1.3).bp * Math.sin(Math.PI * u) ** .5 * a; } } mix(y, modes(.06, [[520, .3, .008]]), .73, .7); return finish(y, -29); }

/** A rubber stamp on a pad of paper, with a wooden handle */
function seal(take: number) { const r = rng(570 + take), v = .95 + r() * .1, y = empty(.36); mix(y, burst(.03, 1500, 1.2, .001, .006, r), 0, .4); mix(y, modes(.24, [[118 * v, .6, .03], [345 * v, .6, .024], [620 * v, .4, .016], [1080 * v, .16, .009]]), .055); mix(y, burst(.08, 1500, .7, .001, .013, r), .055, 1.5); mix(y, burst(.08, 3200, .9, .02, .02, r), .18, .2); return finish(room(y, .12, .8, .5), -25); }

// ---------- parliament ----------
function bench(take: number) { const r = rng(580 + take), y = empty(.5); for (const [t, a] of [[0, 1], [.12, .75]]) { mix(y, modes(.2, [[165, .7, .03], [310, .5, .02], [690, .2, .01]]), t + r() * .01, a); mix(y, burst(.05, 1500, .8, .0008, .009, r), t, a * .8); } return finish(room(y, .35, 1.4, .7), -26); }
function assent(take: number) { const y = empty(.62); mix(y, mumble(take), 0, 1); mix(y, mumble(take + 3), .16, 1.1); return finish(room(y, .4, 1.4, .7), -26); }
/** One member talking, in two halves; kept, because the hall is by far the longest sound to compute */
const HALF = 3, MEMBERS = 4, said: Float32Array[] = [];
const member = (k: number) => said[k] ??= speech(HALF, 92 + rng(601 + k)() * 70, rng(610 + k), .16, .8);
/** The hall in short steps, for a slow telephone */
export const warmHall = Array.from({ length: MEMBERS * 2 }, (_, k) => () => { member(k); });
/** Members talking all at once, with a palm on a desk now and then */
function hall() { const r = rng(601), y = empty(5.8); for (let k = 0; k < MEMBERS; k++) { const near = .5 + r() * .6; mix(y, member(k * 2), 0, near); mix(y, member(k * 2 + 1), HALF - .1, near); } const f = new Filter(); for (let i = 0; i < y.length; i++) y[i] = f.run(y[i], 1700, .6).lp; for (const t of [1.3, 1.52, 3.7, 3.91, 4.1]) mix(y, modes(.2, [[150, .3, .03], [290, .2, .02]]), t, .6); return loop(room(y, .55, 1.9, .78), 4.6, -30); }
function applause() { const r = rng(640), y = empty(2.8); for (let k = 0; k < 16; k++) { const hz = 900 + r() * 1300, beat = .17 + r() * .07, near = .35 + r() * .65; for (let t = r() * .3, end = 1.7 + r() * .8; t < end; t += beat * (.93 + r() * .14)) mix(y, burst(.05, hz, 1.1, .0008, .009, r), t, near * Math.min(1, .4 + t) * Math.min(1, (end + .15 - t) / .6)); } return finish(room(y, .4, 1.8, .75), -27, .02); }

export const OFFICE: OfficeSound[] = [
  { id: "tel", ad: "Kırmızı telefon", yer: "Telefon çalınca", level: .5, oneri: "zil", v: [{ id: "zil", ad: "Uzun zil", not: "Tek, çanlı bir çalış", takes: 2, make: phoneLong }, { id: "cift", ad: "Çift zil", not: "İki kısa çalış", takes: 2, make: phoneDouble }] },
  { id: "fax", ad: "Faks", yer: "Faks gelince", level: .75, oneri: "kagit", v: [{ id: "kagit", ad: "Kâğıt çıkıyor", not: "Kısa düdük, sonra yazıcı", takes: 2, make: faxPaper }, { id: "baglanti", ad: "Bağlantı sesi", not: "Cızırtılı faks konuşması", takes: 2, make: faxShake }] },
  { id: "kapi", ad: "Kapı", yer: "Kapı çalınınca", level: .7, oneri: "ahsap", v: [{ id: "ahsap", ad: "Ahşaba üç vuruş", not: "Net ve aceleci", takes: 3, make: knockWood }, { id: "deri", ad: "Deri kapıya iki vuruş", not: "Tok ve boğuk", takes: 3, make: knockSoft }] },
  { id: "evrak", ad: "Evrak", yer: "Masaya dosya gelince", level: .65, oneri: "dosya", v: [{ id: "dosya", ad: "Dosya bırakma", not: "Hışırtı ve tok bir düşüş", takes: 3, make: folder }, { id: "deste", ad: "Kâğıt destesi", not: "Kayar, iki kez düzeltilir", takes: 3, make: slide }] },
  { id: "tv", ad: "Televizyon", yer: "Televizyon haber verince", level: .55, oneri: "tup", v: [{ id: "tup", ad: "Tüplü televizyon açılıyor", not: "Düğme, cızırtı, haber müziği", make: tvOn }, { id: "muzik", ad: "Yalnız haber müziği", not: "Dört notalık kısa giriş", make: tvNews }] },
  { id: "agir", ad: "Ağır olay", yer: "Ölüm ve felaket haberlerinde", level: .8, oneri: "can", v: [{ id: "can", ad: "Uzak çan", not: "Tek ve alçak bir vuruş", make: lowBell }, { id: "alcak", ad: "Alçak ses", not: "Yavaşça gelir, yavaşça gider", make: lowTone }] },
  { id: "gazete", ad: "Gazete", yer: "Manşet açılınca", level: .6, oneri: "silkele", v: [{ id: "silkele", ad: "Silkeleme", not: "Hışırtı ve şaklama", make: pageSnap }, { id: "cevir", ad: "Sayfa çevirme", not: "Yumuşak hışırtı", make: pageTurn }] },
  { id: "karar", ad: "Karar", yer: "Bir seçeneğe basınca", level: .55, oneri: "kase", v: [{ id: "kase", ad: "Kaşe", not: "Tok, resmî", takes: 3, make: seal }, { id: "kalem", ad: "İmza", not: "Kâğıtta dolma kalem", takes: 3, make: pen }] },
  { id: "ikna", ad: "İkna edilen vekil", yer: "Mecliste bir vekile dokununca", level: .75, oneri: "sira", v: [{ id: "sira", ad: "Sıraya vurma", not: "İki avuç vuruşu", takes: 4, make: bench }, { id: "olur", ad: "Homurtu", not: "Kısa bir 'olur' mırıltısı", takes: 4, make: assent }] },
  { id: "meclis", ad: "Meclis uğultusu", yer: "Güvenoyu sürerken", loop: true, level: .7, oneri: "salon", v: [{ id: "salon", ad: "Salon", not: "Seçilmeyen sesler, arada sıra vuruşu", make: hall }] },
  { id: "alkis", ad: "Alkış", yer: "Güvenoyu kazanılınca", level: .6, oneri: "salon", v: [{ id: "salon", ad: "Salon alkışı", not: "Kısa, kendiliğinden diner", make: applause }] },
];
