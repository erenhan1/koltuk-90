import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// One self-contained dist/index.html, so the build opens with a double click
export default defineConfig({ base: "./", plugins: [viteSingleFile()], server: { port: 5190, strictPort: true } });
