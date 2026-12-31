// Game rules only: no DOM, no drawing. The UI listens through `emit`.

export type Channel = "tel" | "fax" | "kapi" | "evrak" | "tv";
/** Effects order: [Ordu, Ekonomi, Halk, Medya, Ortak] */
export type Effects = number[];
export type Option = [label: string, effects: Effects, headline: string];
export interface GameEvent {
  id: string; mi?: number; ch: Channel; t: string; x: string; o: Option[]; heavy: boolean; auto: boolean; fn?: string;
  /** Picture of the extra third option a remembered card offers */ art?: string;
  /** A one-line note: ignoring it costs nothing, and it makes way for tragedies */ small?: boolean;
}
/** A past decision that changes a later card. `any`: event id -> option chosen; one match is enough. */
export interface Variant { id: string; any: Record<string, number>; add: string; o: Option[]; art?: string }
export interface Chains { notes: Record<string, string[]>; variants: Variant[] }
export interface Memory { date: string; text: string }
export interface Item { id: string; left: number; auto: boolean }
export interface Seat { a: number; row: number; st: "y" | "n" | "u" }
export interface Vote { idx: number; left: number; need: number; got: number; thr: number; seats: number; dots: Seat[] }
export interface State {
  mi: number; prog: number; m: number[]; bread: number; gov: number; inPower: number; handled: number; missed: number;
  falls: number; rescues: number; red: number; done: Record<string, 1>; chose: Record<string, number>; items: Item[]; /** Mid-size events dealt to this game */ extra: string[]; paused: boolean; speed: number;
  mode: "start" | "play" | "meclis" | "fall" | "end"; modal: Item | null; mec: Vote | null; lastF: string[];
}
type Fall = { k: "fall"; head: string; text: string; list: string[]; last: boolean };
/** A stored game; the number changes when an older one can no longer be read */
const SAVE = 1;
export type Save = Omit<State, "paused" | "modal"> & { v: number; grave: boolean; fell: Fall | null };
export type Signal =
  | { k: "spawn"; e: GameEvent }
  | { k: "open"; e: GameEvent; auto: boolean; past: Memory[] }
  | { k: "close" }
  | { k: "effects"; eff: Effects; heavy: boolean }
  | { k: "headline"; text: string; eff: Effects | null; e: GameEvent | null }
  | { k: "log"; text: string }
  | { k: "vote" }
  | { k: "persuaded"; text: string }
  | { k: "voteEnd" }
  | Fall
  | { k: "end"; head: string; text: string; stats: [string, string | number][] }
  | { k: "reset" };

export const MN = ["Ordu", "Ekonomi", "Halk", "Medya", "Ortak"];
export const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

export const MONTH_MS = 900, TTL = 20000, END = 132, VOTE_MS = 12000;
// Pacing: daily-event chance per month, clock rate while a card is open, clock rate when nothing is waiting
const DAILY_CHANCE = 0.06, OPEN_RATE = 0.5, QUIET_RATE = 8;
// The month cannot turn while this many cards wait (one card in the final month), so events are not lost
const HOLD_AT = 2;
// How fast favour fades each month: the economy fades quicker than the rest
const DECAY = 0.46, DECAY_ECO = 0.64;
/** Below this a meter is in the red: the interface colours it and the report card counts the months */
export const RED = 20;

const BEDEL = ["bir komutana söz verdiniz", "ilçesine yol sözü verdiniz", "seçim bölgesinde halk bunu duydu", "bir köşe yazarı bunu yazacak", "ortağın kontenjanından bakanlık gitti"];
const FALLH = ["Muhtıra geldi, hükümet istifa etti", "Kasa boş: Hükümet çekildi", "Meydanlar doldu, hükümet düştü", "Manşetler devirdi", "Ortak çekildi, koalisyon bitti"];

const clamp = (v: number) => Math.max(0, Math.min(100, v));
export const dateStr = (mi: number) => AY[mi % 12] + " " + (1990 + Math.floor(mi / 12));
export const breadStr = (v: number) => (Math.round(v / 50) * 50).toLocaleString("tr-TR");

const fresh = () => ({
  mi: 0, prog: 0, m: [55, 55, 55, 55, 55], bread: 500, gov: 1, inPower: 1, handled: 0, missed: 0, falls: 0, rescues: 0, red: 0,
  done: {}, chose: {}, items: [], extra: [] as string[], paused: false, modal: null, mec: null, lastF: [],
});

export class Game {
  S: State = { ...fresh(), speed: 1, mode: "start" };
  /** The UI sets this while a front page or a ringing cue is on screen: scripted cards wait their turn */
  holdCards = false;
  /** The last card was a tragedy: light notes stay away until something else has been dealt with */
  private grave = false;
  /** What the opposition screen says, for a game stored while it was up */
  private fell: Fall | null = null;
  readonly byId: Record<string, GameEvent> = {};
  readonly E: GameEvent[];
  readonly F: GameEvent[];
  /** Mid-size and small events; about half of them take part in each game */
  readonly N: GameEvent[];
  private emit: (s: Signal) => void;
  private rnd: () => number;
  readonly chains: Chains;

  constructor(data: { E: GameEvent[]; F: GameEvent[]; N?: GameEvent[] }, emit: (s: Signal) => void, rnd: () => number = Math.random, chains: Chains = { notes: {}, variants: [] }) {
    this.E = data.E; this.F = data.F; this.N = data.N ?? []; this.emit = emit; this.rnd = rnd; this.chains = chains;
    for (const e of [...data.E, ...data.F, ...this.N]) this.byId[e.id] = e;
  }

  now() { return dateStr(Math.min(this.S.mi, END - 1)); }

  reset() {
    Object.assign(this.S, fresh(), { mode: "play" });
    this.S.extra = this.deal(); this.grave = false;
    this.emit({ k: "reset" });
    this.emit({ k: "log", text: "Yeni hükümet göreve başladı. Makam odasında ilk gün." });
    this.spawnMonth();
  }

  /** One of each neighbouring pair, so every year keeps its share; a card that remembers a dealt one comes along */
  private deal() {
    const N = this.N, out = new Set<string>();
    if (!N.length) return [];
    for (let i = this.rnd() < .5 ? 0 : -1; i < N.length; i += 2) { const e = N[i + (this.rnd() < .5 ? 0 : 1)]; if (e) out.add(e.id); }
    for (const e of N) if (out.has(e.id)) for (const v of this.chains.variants) if (e.id in v.any && N.includes(this.byId[v.id])) out.add(v.id);
    return N.filter(e => out.has(e.id)).map(e => e.id);
  }
  private due(mi: number) { const S = this.S; return [...this.E, ...this.N.filter(e => S.extra.includes(e.id))].filter(e => e.mi === mi && !S.done[e.id]); }

  tick(dt: number) {
    const S = this.S;
    if (S.mode === "meclis" && S.mec) {
      S.mec.left -= dt;
      if (S.mec.left <= 0) this.endVote(false);
      return;
    }
    if (S.mode !== "play" || S.paused) return;
    const open = S.modal, rate = open ? (open.auto ? 0 : OPEN_RATE) : S.items.length ? 1 : QUIET_RATE, g = dt * S.speed * rate;
    if (g > 0) {
      S.prog = Math.min(S.prog + g / MONTH_MS, S.items.length >= (S.mi >= END - 1 ? 1 : HOLD_AT) ? 0.999 : Infinity);
      for (const it of S.items.slice()) {
        if (it.auto || it === open) continue;
        it.left -= g;
        if (it.left <= 0) this.miss(it);
      }
      while (S.prog >= 1 && S.mode === "play") {
        S.prog -= 1; this.nextMonth();
        // a long step must not run past the cards of the final month
        if (S.mi === END - 1 && S.items.length) S.prog = Math.min(S.prog, 0.999);
      }
    }
    if (S.mode === "play" && !S.modal && !this.holdCards) { const a = S.items.find(it => it.auto); if (a) this.open(a); }
  }

  /** Player answers an object */
  answer(ch: Channel) {
    if (this.S.mode !== "play" || this.S.modal) return;
    const it = this.S.items.find(x => this.byId[x.id].ch === ch);
    if (it) this.open(it);
  }
  /** The card as this player's past shaped it. Without a remembered decision it is the original card. */
  recall(id: string): { e: GameEvent; past: Memory[] } {
    const e = this.byId[id], c = this.S.chose;
    for (const v of this.chains.variants) {
      const hit = v.id === id ? Object.keys(v.any).filter(k => c[k] === v.any[k]) : [];
      if (hit.length) return { e: { ...e, x: e.x + " " + v.add, o: v.o, art: v.art }, past: hit.map(k => ({ date: dateStr(this.byId[k].mi!), text: this.chains.notes[k][c[k]] })) };
    }
    return { e, past: [] };
  }
  remembered(id: string) { return id in this.chains.notes; }
  open(it: Item) { this.S.modal = it; this.emit({ k: "open", ...this.recall(it.id), auto: it.auto }); }
  later() { if (this.S.modal && !this.S.modal.auto) this.close(); }
  private close() { this.S.modal = null; this.emit({ k: "close" }); }

  choose(i: number) {
    const S = this.S, it = S.modal;
    if (!it) return;
    const { e } = this.recall(it.id), o = e.o[i];
    S.items.splice(S.items.indexOf(it), 1); S.handled++; S.done[e.id] = 1; S.chose[e.id] = i; this.grave = e.heavy; this.close();
    if (e.heavy) S.items = S.items.filter(x => !this.byId[x.id].small);
    this.apply(o[1], e.heavy);
    if (e.fn === "sec") { this.election(e, o[1]); return; }
    this.headline(o[2], o[1], e); this.crisis();
  }

  private headline(text: string, eff: Effects | null, e: GameEvent | null) {
    this.emit({ k: "log", text }); this.emit({ k: "headline", text, eff, e });
  }
  private apply(eff: Effects, heavy: boolean) {
    const S = this.S;
    eff.forEach((v, i) => { if (v) S.m[i] = clamp(S.m[i] + v); });
    this.emit({ k: "effects", eff, heavy });
  }
  private spawn(e: GameEvent) { this.S.items.push({ id: e.id, left: TTL, auto: e.auto || !!e.fn }); this.emit({ k: "spawn", e }); }
  private spawnMonth() {
    const S = this.S, grave = this.grave || S.items.some(it => this.byId[it.id].heavy), list = this.due(S.mi).filter(e => !(e.small && grave));
    if (list.some(e => e.heavy)) S.items = S.items.filter(it => it === S.modal || !this.byId[it.id].small);
    list.forEach(e => this.spawn(e));
    const waiting = S.items.filter(it => !it.auto).length;
    if (list.length < 2 && waiting < 2 && this.rnd() < DAILY_CHANCE) {
      const pool = this.F.filter(f => !S.lastF.includes(f.id) && !S.items.some(it => it.id === f.id));
      const f = pool[Math.floor(this.rnd() * pool.length)];
      if (f) { S.lastF.push(f.id); if (S.lastF.length > 9) S.lastF.shift(); this.spawn(f); }
    }
  }
  private growBread() { this.S.bread *= 1 + 0.02 + (100 - this.S.m[1]) * 0.00035; }
  private nextMonth() {
    const S = this.S;
    S.mi++;
    if (S.mi >= END) { this.finish(); return; }
    S.inPower++; this.growBread();
    S.m = S.m.map((v, i) => clamp(v - (i === 1 ? DECAY_ECO : DECAY)));
    if (S.m.some(v => v < RED)) S.red++;
    this.spawnMonth(); this.crisis();
  }
  private crisis() {
    if (this.S.mode !== "play") return;
    const i = this.S.m.findIndex(v => v <= 0);
    if (i >= 0) this.startVote(i);
  }
  private miss(it: Item) {
    const S = this.S, e = this.byId[it.id], eff = [-2, -2, -6, -6, -4];
    S.items.splice(S.items.indexOf(it), 1);
    if (e.small) { S.done[e.id] = 1; return; }
    S.missed++; S.done[e.id] = 1;
    this.apply(eff, false); this.headline("Makam sessiz kaldı: " + e.t, eff, e); this.crisis();
  }
  private election(e: GameEvent, eff: Effects) {
    const S = this.S, score = S.m[2] * 0.7 + S.m[4] * 0.15 + S.m[1] * 0.15 + (this.rnd() * 16 - 8);
    if (score >= 45) {
      S.m[4] = Math.max(S.m[4], 55); S.m[2] = clamp(S.m[2] + 5);
      this.headline("Sandıktan yine siz çıktınız", eff, e); this.crisis();
    } else this.fall(-1);
  }

  // ---------- confidence vote ----------
  private startVote(idx: number) {
    const S = this.S;
    if (S.modal) this.close();
    S.mode = "meclis";
    const total = S.mi < 72 ? 90 : 110, thr = Math.floor(total / 2) + 1, need = Math.min(5 + 2 * S.rescues, 13), und = need + 5, yes = thr - need;
    const radii = [70, 95, 120, 145, 170], sum = radii.reduce((a, b) => a + b, 0);
    const counts = radii.map(r => Math.round(r / sum * total)); counts[4] += total - counts.reduce((a, b) => a + b, 0);
    const dots: Seat[] = [];
    counts.forEach((c, row) => { for (let k = 0; k < c; k++) dots.push({ a: Math.PI * (k + 0.5) / c, row, st: "n" }); });
    dots.sort((p, q) => p.a - q.a);
    dots.forEach((d, i) => { d.st = i < yes ? "y" : i < yes + und ? "u" : "n"; });
    S.mec = { idx, left: VOTE_MS, need, got: 0, thr, seats: total === 90 ? 450 : 550, dots };
    this.emit({ k: "vote" });
  }
  persuade(seat: Seat | undefined) {
    const S = this.S, v = S.mec;
    if (S.mode !== "meclis" || !v || !seat || seat.st !== "u") return;
    seat.st = "y"; v.got++;
    let j; do { j = Math.floor(this.rnd() * 5); } while (j === v.idx);
    S.m[j] = clamp(S.m[j] - 2);
    this.emit({ k: "persuaded", text: "İkna edilen: " + v.got + " / " + v.need + ". Bedeli: " + BEDEL[j] + "." });
    if (v.got >= v.need) this.endVote(true);
  }
  private endVote(ok: boolean) {
    const S = this.S, idx = S.mec!.idx;
    S.mec = null; this.emit({ k: "voteEnd" });
    if (ok) {
      S.rescues++; S.m = S.m.map((v, i) => i === idx ? 30 : Math.max(v, 8)); S.mode = "play";
      this.headline("Güvenoyu çıktı: Hükümet kıl payı ayakta", null, null);
    } else this.fall(idx);
  }

  // ---------- fall, opposition, end ----------
  private fall(idx: number) {
    const S = this.S, list: string[] = [], waiting = S.items.filter(it => it.id[0] !== "f" && !this.byId[it.id].small && !S.done[it.id]);
    S.mode = "fall"; S.falls++; S.items = []; S.modal = null;
    // Unopened scripted cards are not lost: they join the opposition list
    waiting.forEach(it => { const e = this.byId[it.id]; S.done[e.id] = 1; list.push(dateStr(e.mi!) + ": " + e.t); });
    for (let k = 0; k < 8; k++) {
      S.mi++; if (S.mi >= END) break; this.growBread();
      this.due(S.mi).forEach(e => { S.done[e.id] = 1; if (!e.small) list.push(dateStr(S.mi) + ": " + e.t); });
    }
    this.fell = {
      k: "fall", head: idx < 0 ? "Sandık konuştu: İktidar değişti" : FALLH[idx], list, last: S.mi >= END,
      text: "Sekiz ay muhalefet sıralarında oturdunuz. Kürsüden bağırdınız, kulislerde pazarlık yaptınız." + (list.length ? " Siz yokken olanlar:" : " Bu arada kayda değer bir şey olmadı."),
    };
    this.emit(this.fell);
  }
  comeBack() {
    const S = this.S;
    if (S.mode !== "fall") return;
    if (S.mi >= END) { this.finish(); return; }
    S.gov++; S.m = [50, Math.max(35, Math.min(55, S.m[1])), 52, 50, 58]; S.prog = 0; S.mode = "play"; S.inPower++;
    this.emit({ k: "log", text: S.gov + ". hükümet güvenoyu aldı." }); this.spawnMonth();
  }
  private finish() {
    const S = this.S;
    S.mode = "end"; S.items = []; S.modal = null;
    const p = Math.min(S.inPower, END), sc = p - S.falls * 6 - S.missed - S.rescues * 3 - S.red * 0.5;
    const rank = sc >= 115 ? "Devlet adamı" : sc >= 95 ? "Kurt politikacı" : sc >= 70 ? "Koalisyon cambazı" : S.falls < 2 ? "Günü kurtaran başbakan" : "Geçici başbakan";
    this.emit({
      k: "end", head: "Unvanınız: " + rank,
      text: "2000 bitti. On bir yılın " + p + " ayında koltukta siz oturdunuz. Bu arada ekmek 500 liradan " + breadStr(S.bread) + " liraya çıktı.",
      stats: [["Koltukta geçen ay", p + " / " + END], ["Kurulan hükümet", S.gov], ["Karar verilen iş", S.handled], ["Bakılmayan iş", S.missed], ["Kazanılan güvenoyu", S.rescues], ["Düşen hükümet", S.falls], ["Kırmızıda geçen ay", S.red]],
    });
  }

  // ---------- keeping a game ----------
  /** All of a running game as plain data. Null before the start and after the end: there is nothing to come back to. */
  snapshot() {
    const { paused: _, modal: __, ...rest } = this.S;
    return rest.mode === "start" || rest.mode === "end" ? null : structuredClone({ v: SAVE, ...rest, grave: this.grave, fell: rest.mode === "fall" ? this.fell : null });
  }
  /** Whether stored data is a game this version can continue. It may be damaged, or written by another version. */
  static readable(d: unknown): d is Save {
    const s = d as Save, num = (...v: unknown[]) => v.every(Number.isFinite), obj = (o: unknown) => !!o && typeof o === "object" && !Array.isArray(o);
    if (!obj(s) || s.v !== SAVE || !num(s.mi, s.prog, s.bread, s.gov, s.inPower, s.handled, s.missed, s.falls, s.rescues, s.red, s.speed) || s.mi < 0) return false;
    if (!Array.isArray(s.m) || s.m.length !== 5 || !num(...s.m) || !obj(s.done) || !obj(s.chose) || ![s.items, s.extra, s.lastF].every(Array.isArray) || !s.items.every(it => obj(it) && num(it.left))) return false;
    if (s.mode === "fall") return obj(s.fell) && Array.isArray(s.fell!.list);
    if (s.mode === "meclis") return obj(s.mec) && num(s.mec!.idx, s.mec!.left, s.mec!.need, s.mec!.got) && Array.isArray(s.mec!.dots) && s.mi < END;
    return s.mode === "play" && s.mi < END;
  }
  /** Continues a stored game. An open card goes back to ringing, and a tragedy opens again by itself. */
  restore(d: unknown): boolean {
    if (!Game.readable(d)) return false;
    const { v: _, grave, fell, ...rest } = structuredClone(d), known = (id: string) => id in this.byId;
    Object.assign(this.S, fresh(), rest, { items: rest.items.filter(it => known(it.id)), extra: rest.extra.filter(known) });
    this.grave = grave; this.fell = fell; this.emit({ k: "reset" });
    if (this.S.mode === "meclis") this.emit({ k: "vote" });
    if (this.S.mode === "fall" && fell) this.emit(fell);
    return true;
  }
}
