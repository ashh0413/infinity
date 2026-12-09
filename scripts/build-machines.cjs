/*
 * build-machines.cjs — one-shot generator for the Infinity site.
 *
 * Turns the single JS-driven machine.html template into 42 physical,
 * indexable per-model pages at machines/<slug>.html, with the essential
 * content (title, blurb, spec table, photo, links, schema) baked in so the
 * pages work with JavaScript disabled and resolve to real HTTP statuses.
 *
 * Also regenerates sitemap.xml, the products.html ItemList JSON-LD, and the
 * legacy deep-link redirect table, all from js/data.js (single source of
 * truth so counts/slugs can't drift).
 *
 * Run: node scripts/build-machines.cjs
 * Idempotent: re-run after any js/data.js change. machines/ is generated.
 *
 * No dependencies (Node stdlib only). Writes nothing outside the site dir.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SITE = path.resolve(__dirname, "..");
const DATA = path.join(SITE, "js", "data.js");
const OUT_DIR = path.join(SITE, "machines");
const BASE = "https://infinitydigitalsolutions.com";
const LASTMOD = "2026-12-07";

// category -> products.html hash (mirrors js/app.js `categories` map)
const FAMILY = {
  "UV": "uv",
  "Eco-Solvent / Flex": "eco-solvent",
  "T-Shirt / Textile": "textile",
  "CNC / Laser / Finishing": "cnc"
};

// ---- load data.js (var PRODUCTS / MACHINE_SPECS / BRANDS / P) into a scope ----
function loadCatalogue() {
  const code = fs.readFileSync(DATA, "utf8");
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: "data.js" });
  return {
    products: sandbox.PRODUCTS,
    specs: sandbox.MACHINE_SPECS,
    brands: sandbox.BRANDS
  };
}

// identical slug rule to js/app.js modelKey()
function slugOf(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// machine.html lives at site root; generated pages live in machines/, so all
// local asset/link references are prefixed with ../
function rel(href) {
  return "../" + href;
}

// ---- one physical model page (content baked, no data.js/app.js needed) ----
function buildPage(product, spec, imgMissing, products) {
  const slug = slugOf(product.name);
  const name = product.name;
  const blurb = product.blurb;
  const brandLabel = product.brand === "Konica" ? "Printhead platform" : "Brand";
  const familyHref = rel("products.html") + "#" + FAMILY[product.cat];
  const quoteHref = rel("contact.html") + "?interest=" + encodeURIComponent(name) + "#quote";

  const specRows = [
    [brandLabel, product.brand],
    ["Process", product.cat],
    ...(spec ? spec.rows : []),
    ["Price", "On request"]
  ];
  const quickFacts = [
    ["Print area", "Print size", "Maximum print width", "Print width", "Working area", "Working table", "Typical use"],
    ["Ink technology", "Curing", "Laser power", "Spindle", "Printheads", "Printhead", "Printhead options", "Workflow", "Materials"]
  ].map(labels => labels.map(label => spec?.rows.find(([key]) => key === label)).find(row => row)).filter(Boolean);
  const quickFactsDl = quickFacts.length
    ? '<dl class="model-facts">' + quickFacts.map(([label, value]) =>
        '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>'
      ).join("") + '</dl>'
    : "";
  const guidance = (spec && spec.document)
    ? "These figures are from the model documentation. Confirm the offered configuration with Infinity."
    : (spec
        ? "These entries are conservative catalogue records. Confirm the offered configuration and current data sheet with Infinity."
        : "Ask Infinity for the data sheet covering your configuration" + (product.img ? "." : " and a photo of the exact machine."));

  const imageSrc = product.img ? rel(product.img) : "";
  const ogImage = product.img ? BASE + "/" + product.img : BASE + "/assets/img/logo-square.jpg";

  const figure = product.img
    ? '<figure class="machine-stage" id="machine-stage"><img src="' + esc(imageSrc) + '" alt="' + esc(name) + '" width="800" height="500" loading="eager" fetchpriority="high" decoding="async"><figcaption>' + esc(product.cat) + '</figcaption></figure>'
    : '<figure class="machine-stage" id="machine-stage"><div class="card-img card-img-unavailable">Photo unavailable</div></figure>';

  const alternatives = products.filter(other => other !== product && other.cat === product.cat).slice(0, 3);
  const relatedCards = alternatives.map(other => {
    const photo = other.img ? '<img loading="lazy" src="' + esc(rel(other.img)) + '" alt="">' : '';
    return '<a href="' + slugOf(other.name) + '.html">' + photo + '<span>' + esc(other.name) + '</span></a>';
  }).join("");

  const docBlock = spec && spec.document
    ? '<a id="machine-document" class="demo-text-link" href="' + esc(spec.document) + '">' +
        (spec.document.endsWith(".pdf") ? "Model data sheet (PDF)" : "Published specifications") +
      '</a>'
    : "";

  const specDl = specRows
    .map(([label, value]) => "<div><dt>" + esc(label) + "</dt><dd>" + esc(value) + "</dd></div>")
    .join("");

  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<title>${esc(name)} | Infinity Digital Solutions</title>
<meta name="description" content="${esc(blurb)}">
<link rel="canonical" href="${BASE}/machines/${slug}.html">
<meta property="og:title" content="${esc(name)} | Infinity Digital Solutions">
<meta property="og:description" content="${esc(blurb)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${BASE}/machines/${slug}.html">
<meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(name)} | Infinity Digital Solutions">
<meta name="twitter:description" content="${esc(blurb)}">
<meta name="twitter:image" content="${ogImage}">
<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Machines", "item": BASE + "/products.html" },
      { "@type": "ListItem", "position": 2, "name": name }
    ]
  })}</script>
<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    "name": name,
    "description": blurb,
    "brand": { "@type": "Brand", "name": product.brand },
    "image": ogImage
  })}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Space+Mono&display=swap" rel="stylesheet">
<link rel="icon" type="image/svg+xml" href="${rel("assets/img/infinity-mark.svg")}">
<link rel="stylesheet" href="${rel("css/style.css?v=light2")}">
<link rel="stylesheet" href="${rel("css/curtain-nav.css?v=review6")}">
<script src="${rel("js/curtain-nav.js?v=review6")}" defer></script>
<link rel="stylesheet" href="${rel("css/demo.css?v=review6")}">
<script>
  // Cover a returning touch page before its first paint.
  if (matchMedia("(pointer: coarse) and (prefers-reduced-motion: no-preference)").matches) {
    try {
      const nav = performance.getEntriesByType("navigation")[0];
      if (nav?.type === "back_forward" || (nav?.type !== "reload" && sessionStorage.getItem("infinity-page-destination") === location.href))
        document.documentElement.classList.add("touch-arrival");
    } catch {}
  }
</script>
<link rel="stylesheet" href="${rel("css/showroom.css?v=2")}">
<link rel="stylesheet" href="${rel("css/machine-detail.css?v=2")}">
</head>
<body>
<a href="#content" class="demo-skip">Skip to content</a>
<header class="curtain-header">
  <div class="curtain-bar">
    <a class="curtain-brand" href="${rel("index.html")}" aria-label="Infinity Digital Solutions home"><strong>Infinity</strong><span>Printing &amp; Cutting</span></a>
    <details class="curtain-menu">
      <summary><span class="curtain-menu-label">Menu</span><span class="curtain-close-label">Close</span><span class="curtain-icon" aria-hidden="true"></span></summary>
      <div class="curtain-layer">
        <div class="curtain-scrim" aria-hidden="true"></div>
        <div class="curtain-panel">
          <div class="curtain-inner">
            <nav aria-label="Primary"><a href="${rel("index.html")}">Home</a>
              <a href="${rel("products.html")}">Machines</a><a href="${rel("applications.html")}">Applications</a>
              <a href="${rel("brands.html")}">Brands</a><a href="${rel("about.html")}">About Us</a>
              <a href="${rel("contact.html")}">Contact</a>
            </nav>
            <div class="curtain-preview" aria-hidden="true"></div>
          </div>
        </div>
      </div>
    </details>
    <a class="curtain-header-quote" href="${rel("contact.html") + "#quote"}">Request a quote <span aria-hidden="true"><svg class="round-arrow" aria-hidden="true" focusable="false" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16"/><path d="M8 16h15m-7-7 7 7-7 7"/></svg></span></a>
  </div>
</header>

<main id="content" tabindex="-1" class="demo-main">
  <div class="wrap">
    <nav class="demo-breadcrumb" aria-label="Breadcrumb"><a href="${rel("products.html")}">Machines</a><span aria-current="page">${esc(name)}</span></nav>
    <article id="machine-detail" class="model-showcase" data-family="${esc(FAMILY[product.cat])}">
      <div class="machine-intro">
        <div class="machine-copy">
          <h1 id="machine-name">${esc(name)}</h1>
          <p id="machine-description" class="demo-lead">${esc(blurb)}</p>${quickFactsDl ? "\n          " + quickFactsDl : ""}
          <div class="demo-actions">
            <a id="machine-quote" class="btn" href="${quoteHref}">Request a quote</a>
            <a class="model-spec-link" href="#spec-heading">View specifications</a>
          </div>
        </div>
        ${figure}
      </div>
      <section class="demo-sheet model-specifications" aria-labelledby="spec-heading">
        <div>
          <h2 id="spec-heading">Technical details</h2>
          <p id="machine-guidance">${esc(guidance)}</p>
          ${docBlock}
        </div>
        <dl id="machine-specs" class="demo-data">${specDl}</dl>
      </section>
      <section class="demo-sheet demo-support" aria-labelledby="plan-heading">
        <div><h2 id="plan-heading">Plan the next step.</h2><p>Share the material, finished size and run volume for a quote or sample discussion.</p></div>
        <div class="demo-related" id="machine-related">
          <a class="demo-model-row" href="${quoteHref}">Get a quote for this machine</a>
          <a class="demo-model-row" href="${rel("applications.html")}">Find equipment by application</a>
          <a class="demo-model-row" id="machine-family" href="${familyHref}">Browse ${esc(product.cat)} machines</a>
        </div>
      </section>
      ${relatedCards ? '<section class="family-shelf"><h2>More in ' + esc(product.cat) + '</h2><div>' + relatedCards + '</div></section>' : ''}
    </article>
    <noscript>
      <p>This machine page is fully available with JavaScript off. ${imgMissing ? "No photo is currently published for this model." : ""}</p>
    </noscript>
  </div>
</main>

<footer class="site-footer">
  <a class="footer-word" href="#content" aria-label="Infinity, back to top">INFINITY</a>
  <div class="site-footer-rail">
    <nav aria-label="Footer">
      <a href="${rel("products.html")}">Machines</a><a href="${rel("applications.html")}">Applications</a>
      <a href="${rel("brands.html")}">Brands</a><a href="${rel("about.html")}">About us</a><a href="${rel("contact.html")}">Contact</a>
    </nav>
    <div class="site-footer-contact">
      <a href="mailto:marketing@infinitydigitalsolutions.com">marketing@infinitydigitalsolutions.com</a>
      <a href="tel:+919811214579">+91 98112 14579</a>
      <a href="${rel("contact.html#location")}">Directions <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12 12 4M5 4h7v7"/></svg></a>
    </div>
  </div>
</footer>
</body>
</html>
`;
}

// ---- static pages that stay in the sitemap (machines/ excluded here) ----
const STATIC_PAGES = [
  { loc: BASE + "/", file: "index.html", priority: "0.8" },
  { loc: BASE + "/products.html", file: "products.html", priority: "0.6" },
  { loc: BASE + "/applications.html", file: "applications.html", priority: "0.4" },
  { loc: BASE + "/brands.html", file: "brands.html", priority: "0.3" },
  { loc: BASE + "/about.html", file: "about.html", priority: "0.4" },
  { loc: BASE + "/contact.html", file: "contact.html", priority: "0.5" },
  { loc: BASE + "/compare.html", file: "compare.html", priority: "0.3" }
];

function buildSitemap(machineSlugs) {
  const entries = STATIC_PAGES.map((p) =>
    `  <url>\n    <loc>${p.loc}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <priority>${p.priority}</priority>\n  </url>`
  );
  for (const slug of machineSlugs) {
    entries.push(
      `  <url>\n    <loc>${BASE}/machines/${slug}.html</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <priority>0.7</priority>\n  </url>`
    );
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries.join("\n") + `\n</urlset>\n`;
}

function buildItemList(products) {
  const items = products.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: p.name,
    url: BASE + "/machines/" + slugOf(p.name) + ".html"
  }));
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Infinity Digital Solutions machine catalogue",
    url: BASE + "/products.html",
    numberOfItems: products.length,
    itemListElement: items
  });
}

// Legacy deep links that must keep working after data.js renames:
// old model slug -> current model slug. Emitted as 301s in addition to the
// live table so pre-rename URLs (search index, bookmarks) still land.
const SLUG_ALIASES = [
  { from: "mimaki-jv15-160", to: "mimaki-jv150-160" } // OEM model is JV150-160
];

// legacy machine.html?model=X deep links -> physical page (301). Bare machine.html -> catalogue.
function buildRedirects(products) {
  const rows = [];
  for (const p of products) {
    const slug = slugOf(p.name);
    rows.push({
      source: "/machine.html?model=" + slug,
      destination: "/machines/" + slug + ".html",
      status: 301
    });
  }
  for (const alias of SLUG_ALIASES) {
    rows.push({
      source: "/machine.html?model=" + alias.from,
      destination: "/machines/" + alias.to + ".html",
      status: 301
    });
  }
  rows.push({ source: "/machine.html", destination: "/products.html", status: 301 });
  return rows;
}

function main() {
  const { products, specs } = loadCatalogue();

  // slug collision check (fail fast if two products share a slug)
  const slugs = products.map(product => slugOf(product.name));
  const dupes = slugs.filter((v, i) => slugs.indexOf(v) !== i);
  if (dupes.length) {
    console.error("ABORT: duplicate slugs would collide:", dupes.join(", "));
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  // report: image presence + spec coverage per generated page
  const missingImg = [];
  const noSpec = [];
  for (const p of products) {
    if (p.img && !fs.existsSync(path.join(SITE, p.img))) missingImg.push(p.img);
    if (!specs[slugOf(p.name)]) noSpec.push(p.name);
  }

  let written = 0;
  for (const p of products) {
    const spec = specs[slugOf(p.name)];
    const imgMissing = p.img ? !fs.existsSync(path.join(SITE, p.img)) : true;
    fs.writeFileSync(path.join(OUT_DIR, slugOf(p.name) + ".html"), buildPage(p, spec, imgMissing, products));
    written++;
  }

  fs.writeFileSync(path.join(SITE, "sitemap.xml"), buildSitemap(slugs));

  // rewrite products.html ItemList block (first application/ld+json that is an ItemList)
  const productsPath = path.join(SITE, "products.html");
  let productsHtml = fs.readFileSync(productsPath, "utf8");
  const itemListRe = /(<script type="application\/ld\+json">)(\{.*?"@type":"ItemList".*?\})(<\/script>)/s;
  if (!itemListRe.test(productsHtml)) {
    console.error("ABORT: could not find ItemList JSON-LD block in products.html");
    process.exit(1);
  }
  productsHtml = productsHtml.replace(itemListRe, (m, a, b, c) => a + buildItemList(products) + c);
  fs.writeFileSync(productsPath, productsHtml);

  // legacy redirect table (host-agnostic source of truth)
  fs.writeFileSync(path.join(SITE, "scripts", "legacy-redirects.json"), JSON.stringify(buildRedirects(products), null, 2) + "\n");

  console.log("Generated " + written + " machine pages in machines/");
  console.log("sitemap.xml: " + (STATIC_PAGES.length + slugs.length) + " URLs");
  console.log("products.html ItemList: " + products.length + " items");
  console.log("legacy-redirects.json: " + (products.length + 1) + " rules");
  if (missingImg.length) console.log("MISSING images (" + missingImg.length + "): " + missingImg.join(", "));
  else console.log("MISSING images: 0");
  if (noSpec.length) console.log("Products without MACHINE_SPECS (" + noSpec.length + "): " + noSpec.join(" | "));
}

main();
