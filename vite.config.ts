import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

/** Writes sw.js with the fingerprint of every event picture, so that the installed game knows what to keep and what changed */
function offline(): Plugin {
  let out = "";
  return {
    name: "offline", apply: "build", configResolved(c) { out = resolve(c.root, c.build.outDir);  },
    closeBundle() {
      const dir = "public/olay", pics = Object.fromEntries(readdirSync(dir).sort().map(f => [f, createHash("sha1").update(readFileSync(join(dir, f))).digest("hex").slice(0, 8)]));
      writeFileSync(join(out, "sw.js"), readFileSync("pwa/sw.js", "utf8").replace("{/*PICS*/}", () => JSON.stringify(pics)));
    },
  };
}

// dist/index.html holds the whole game; the event pictures (public/olay) travel beside it and load when needed
export default defineConfig({ base: "./", plugins: [viteSingleFile(), offline()], server: { port: 5190, strictPort: true } });
