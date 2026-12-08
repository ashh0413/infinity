// One-shot generator for docs/INFINITY_PRODUCT_IMAGE_COVERAGE.csv
// Scans data.js (P/C/O prefixes), HTML, JS and CSS for image references,
// checks each referenced file exists, records size and per-product usage.
const fs = require("fs");
const path = require("path");
const DIR = process.argv[2];

eval(fs.readFileSync(path.join(DIR, "js", "data.js"), "utf8"));

const refs = new Set();
const productImage = {};
for (const p of PRODUCTS) {
  productImage[p.name] = p.img || "";
  if (p.img) refs.add(p.img);
}

function scanText(text) {
  const re = /["'(]?(assets\/img\/[A-Za-z0-9_.\/-]+)/g;
  let m;
  while ((m = re.exec(text)) !== null) refs.add(m[1]);
}

for (const f of fs.readdirSync(DIR)) {
  if (f.endsWith(".html")) scanText(fs.readFileSync(path.join(DIR, f), "utf8"));
}
for (const f of fs.readdirSync(path.join(DIR, "js"))) {
  if (f !== "data.js") scanText(fs.readFileSync(path.join(DIR, "js", f), "utf8"));
}
for (const f of fs.readdirSync(path.join(DIR, "css"))) {
  scanText(fs.readFileSync(path.join(DIR, "css", f), "utf8"));
}
// P + "..." / C + "..." / O + "..." concatenations in data.js
{
  const dataTxt = fs.readFileSync(path.join(DIR, "js", "data.js"), "utf8");
  const P = "assets/img/products/", C = "assets/img/curated/", O = "assets/img/original/";
  const re = /(P|C|O)\s*\+\s*"([A-Za-z0-9_.\/-]+)"/g;
  let m;
  while ((m = re.exec(dataTxt)) !== null) refs.add((m[1] === "P" ? P : m[1] === "C" ? C : O) + m[2]);
}

function statOrZero(rel) {
  const abs = path.join(DIR, rel);
  try {
    return [true, fs.statSync(abs).size];
  } catch {
    return [false, 0];
  }
}

const productNames = Object.keys(productImage);
const rows = [["ref", "exists", "kb", "used_by"]];
for (const rel of [...refs].sort()) {
  const [ok, bytes] = statOrZero(rel);
  const users = productNames.filter((n) => productImage[n] === rel);
  const note = users.length ? "products:" + users.length + " (" + users.slice(0, 3).join(", ") + (users.length > 3 ? ", ..." : "") + ")" : "page/asset";
  rows.push([rel, ok ? "yes" : "NO", ok ? (bytes / 1024).toFixed(1) : "", note]);
}
for (const [n, img] of Object.entries(productImage)) {
  if (!img) rows.push([n, "", "", "product:" + n + " MISSING_IMAGE"]);
}

const out = path.join(DIR, "docs", "INFINITY_PRODUCT_IMAGE_COVERAGE.csv");
fs.writeFileSync(out, rows.map((r) => r.join(",")).join("\n") + "\n");
console.log("refs:", refs.size, "| missing:", rows.filter((r) => r[1] === "NO").length, "| no-image products:", Object.values(productImage).filter((v) => !v).length);
console.log("wrote", out);
