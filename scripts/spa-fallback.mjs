// GitHub Pages serves 404.html for unknown paths. A copy of index.html there
// lets /island, /about etc. work when opened directly or refreshed.
import { copyFileSync } from "node:fs";

copyFileSync("dist/index.html", "dist/404.html");
console.log("dist/404.html written (SPA fallback for GitHub Pages)");
