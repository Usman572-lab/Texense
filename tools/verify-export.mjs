import { readFile, readdir, access } from "node:fs/promises";
import path from "node:path";

const out = path.resolve("out");
const required = [
  "/", "/work/", "/work/connected-operations/", "/work/adaptive-workflow/",
  "/services/", "/services/product-engineering/", "/services/cloud-platforms/",
  "/services/ai-automation/", "/services/experience-engineering/", "/company/",
  "/insights/", "/insights/designing-for-change/", "/insights/human-review-in-automation/", "/contact/",
];
const errors = [];
for (const route of required) {
  const file = path.join(out, route, "index.html");
  try {
    const html = await readFile(file, "utf8");
    if (!html.includes('<main id="main"')) errors.push(`Missing main: ${route}`);
    if (!html.includes("<h1")) errors.push(`Missing heading: ${route}`);
    for (const match of html.matchAll(/(?:href|src)="(\/_next\/[^"?]+|\/system-core\.png)"/g)) {
      try { await access(path.join(out, decodeURIComponent(match[1]))); }
      catch { errors.push(`Missing asset: ${match[1]}`); }
    }
  } catch { errors.push(`Missing route: ${route}`); }
}
for (const file of [".nojekyll", "system-core.png"]) {
  try { await access(path.join(out, file)); } catch { errors.push(`Missing ${file}`); }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`Verified ${required.length} pages and their static assets.`);
