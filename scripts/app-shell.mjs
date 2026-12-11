// After `vite build`: rename dist/index.html to dist/app.html. With no static
// file at "/", Vercel sends the front page to api/home-page, which serves this
// shell with the story list rendered in. Every other app route rewrites to
// /app.html (see vercel.json).
import { renameSync, existsSync } from "node:fs";

const from = new URL("../dist/index.html", import.meta.url);
const to = new URL("../dist/app.html", import.meta.url);
if (!existsSync(from)) throw new Error("dist/index.html not found: run vite build first");
renameSync(from, to);
console.log("dist/index.html -> dist/app.html");
