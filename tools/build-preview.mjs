import { build } from "esbuild";
import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, "out");
const home = await readFile(path.join(out, "index.html"), "utf8");
const extract = (html, tag) => html.match(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?</${tag}>`))?.[0] ?? "";
const cssPath = home.match(/href="(\/_next\/static\/css\/[^"]+\.css)"/)?.[1];
if (!cssPath) throw new Error("Build the root-domain static site before making the preview.");
let css = await readFile(path.join(out, cssPath), "utf8");
for (const match of [...css.matchAll(/url\(([^)]+)\)/g)]) {
  const url = match[1].replace(/['"]/g, "");
  if (!url.startsWith("/_next/")) continue;
  const bytes = await readFile(path.join(out, url));
  const mime = url.endsWith(".woff2") ? "font/woff2" : url.endsWith(".woff") ? "font/woff" : "application/octet-stream";
  css = css.replace(match[0], `url(data:${mime};base64,${bytes.toString("base64")})`);
}
const poster = `data:image/png;base64,${(await readFile(path.join(out, "system-core.png"))).toString("base64")}`;
const pages = {};
async function walk(dir, route = "/") {
  const entries = await readdir(dir, { withFileTypes: true });
  if (entries.some(e => e.name === "index.html")) {
    const html = await readFile(path.join(dir, "index.html"), "utf8");
    pages[route] = extract(html, "main").replaceAll('src="/system-core.png"', 'src="__TX_POSTER__"');
  }
  for (const e of entries) {
    if (e.isDirectory() && !e.name.startsWith("_") && !e.name.startsWith("."))
      await walk(path.join(dir, e.name), `${route}${e.name}/`);
  }
}
await walk(out);
let chrome = `${extract(home, "header")}${extract(home, "footer")}`.replaceAll('src="/system-core.png"', `src="${poster}"`);
const result = await build({
  entryPoints: ["tools/preview-client.ts"], bundle: true, minify: true, write: false,
  format: "iife", platform: "browser", target: ["es2020"], define: {
    "process.env.NODE_ENV": '"production"',
    "TX_CONTACT_EMAIL": JSON.stringify(process.env.NEXT_PUBLIC_CONTACT_EMAIL || ""),
  },
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const data = JSON.stringify(pages).replace(/</g, "\\u003c");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Texense — System in Motion</title><style>${css}</style></head><body><a class="skip-link" href="#main">Skip to content</a>${chrome.split("</header>")[0]}</header><div id="preview-root"></div>${chrome.split("</header>")[1]}<script>window.TX_PAGES=${data};window.TX_POSTER=${JSON.stringify(poster)};</script><script>${js}</script></body></html>`;
await mkdir(path.join(root, "artifacts"), { recursive: true });
await writeFile(path.join(root, "artifacts", "Texense-Preview.html"), html);
console.log(`Created standalone preview with ${Object.keys(pages).length} routes.`);
