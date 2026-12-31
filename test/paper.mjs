// Every large front page is complete, fits its event and stays away from tragedies.
import { readFileSync } from "node:fs"; import assert from "node:assert/strict"; import { PAGES, pageFor } from "../src/paper/sayfalar.ts";
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8")), { E } = read("../src/data/events.json"), { variants } = read("../src/data/chains.json"); let n = 0;
for (const id of Object.keys(PAGES)) {
  const e = E.find(x => x.id === id); assert.ok(e && !e.heavy, id + " must not be a tragedy");
  for (const o of [e.o, ...variants.filter(v => v.id === id).map(v => v.o)]) o.forEach(([, , head], i) => {
    const p = pageFor(id, i, head); assert.ok(p, `${id}/${i} has no page`); n++;
    assert.ok(p.banner && p.banner.length <= 34 && p.deck, `${id}/${i}: ${p.banner} / ${p.deck}`); assert.ok(head.includes(p.banner), head);
    assert.deepEqual([p.body.length, p.side.length, p.ads.length], [3, 2, 3]); console.log(id, i, "|", p.banner, "|", p.deck);
  });
}
for (const e of E) if (!PAGES[e.id]) assert.equal(pageFor(e.id, 0, e.o[0][2]), null);
console.log(n, "pages");
