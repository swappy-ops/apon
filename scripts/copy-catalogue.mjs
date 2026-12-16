// Copies the standalone catalogue into the build output so it is served at
// /catalogue.html. The repo-root copy keeps `public/images/...` paths so it
// also opens directly from disk; the built copy uses `images/...` because Vite
// copies public/ to the site root.
import { readFile, writeFile } from "node:fs/promises";

const source = await readFile(new URL("../catalogue.html", import.meta.url), "utf8");
// Rewrites both `src` and `srcset` URLs; the prose reference to
// `public/images/SOURCES.md` is left alone.
const output = source.replaceAll("public/images/apon/", "images/apon/");

await writeFile(new URL("../dist/catalogue.html", import.meta.url), output);
console.log("catalogue.html copied to dist/catalogue.html");
