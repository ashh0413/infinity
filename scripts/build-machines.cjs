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

const FAMILY_LABELS = {
  uv: "UV printers",
  "eco-solvent": "Eco-solvent & flex",
  textile: "Textile printers",
  cnc: "CNC, laser & finishing"
};
const COMPARISON_MODELS = new Set(["docan-h1000", "docan-h1600m", "docan-h3000m"]);
const FIRST_FACTS = ["Print area", "Print size", "Maximum print width", "Print width", "Working area", "Working table", "Typical use"];
const SECOND_FACTS = ["Ink technology", "Curing", "Laser power", "Spindle", "Printheads", "Printhead", "Printhead options", "Workflow", "Materials"];

function firstFact(rows, labels) {
  for (const label of labels) {
    const row = rows.find(([key]) => key === label);
    if (row) return row;
  }
}

function factsHtml(rows) {
  return rows.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("");
}

function arrow(external = false) {
  const path = external ? "M6 18 18 6M8 6h10v10" : "M4 12h15m-6-6 6 6-6 6";
  return `<svg class="equipment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;
}

function relatedModels(product, products) {
  const family = products.filter(other => other !== product && other.cat === product.cat);
  if (slugOf(product.name) === "docan-h1600m") {
    return ["docan-h1000m", "docan-h3000m", "docan-fr3210t"]
      .map(slug => family.find(other => slugOf(other.name) === slug))
      .filter(Boolean);
  }
  return [...family.filter(other => other.brand === product.brand),
    ...family.filter(other => other.brand !== product.brand)].slice(0, 3);
}

function relatedCard(product, spec) {
  const slug = slugOf(product.name);
  const primaryFact = firstFact(spec?.rows || [], FIRST_FACTS);
  const description = primaryFact
    ? primaryFact[1] + (primaryFact[0] === "Print area" ? " print area" : "")
    : product.blurb;
  const image = product.img
    ? `<img src="${esc(rel(product.img))}" alt="" loading="lazy" decoding="async">`
    : "Photo unavailable";
  return `<article class="equipment-card">
          <a class="equipment-card-link" href="${slug}.html" aria-labelledby="related-${slug}">
            <span class="equipment-card-media">${image}</span>
            <div class="equipment-card-copy">
              <h3 id="related-${slug}">${esc(product.name)}</h3>
              <p>${esc(description)}</p>
            </div>
          </a>
        </article>`;
}

// ---- one physical model page (content baked, no data.js/app.js needed) ----
function buildPage(product, specs, products) {
  const slug = slugOf(product.name);
  const name = product.name;
  const blurb = product.blurb;
  const spec = specs[slug];
  const technicalRows = spec?.rows || [];
  const featured = slug === "docan-h1600m";
  const family = FAMILY[product.cat];
  const familyLabel = FAMILY_LABELS[family];
  const familyHref = rel("products.html") + "#" + family;
  const quoteHref = rel("contact.html") + "?interest=" + encodeURIComponent(name) + "#quote";
  const brandLabel = product.brand === "Konica" ? "Printhead platform" : "Brand";
  const specRows = [[brandLabel, product.brand], ["Process", product.cat], ...technicalRows];
  const curing = featured && firstFact(technicalRows, ["Drive & curing"])?.[1].match(/water-cooled UV LED/i)?.[0];
  const preferredFacts = [firstFact(technicalRows, FIRST_FACTS),
    curing ? ["Curing", curing.charAt(0).toUpperCase() + curing.slice(1)] : firstFact(technicalRows, SECOND_FACTS)];
  const quickFacts = [...new Set([...preferredFacts.filter(Boolean), ...technicalRows])].slice(0, 2);
  const photo = product.img && fs.existsSync(path.join(SITE, product.img)) ? rel(product.img) : "";
  const ogImage = photo ? BASE + "/" + product.img : BASE + "/assets/img/logo-square.jpg";
  const heroSizes = featured
    ? ` srcset="${rel("assets/img/products/uv/docan-h1600m-brochure-640.webp")} 640w, ${photo} 1238w" sizes="(max-width: 895px) 94vw, (min-width: 1440px) 710px, 55vw" width="1238" height="460"`
    : "";
  const image = photo
    ? `<img src="${esc(photo)}"${heroSizes} alt="${esc(name)}" fetchpriority="high" decoding="async">`
    : "Photo unavailable";
  const fullPhoto = photo ? `<a class="equipment-text-link" href="${esc(photo)}">Full-size photo ${arrow(true)}</a>` : "";
  const related = relatedModels(product, products)
    .map(other => relatedCard(other, specs[slugOf(other.name)])).join("\n        ");
  const brochure = spec?.document
    ? `<a id="machine-document" class="equipment-text-link" href="${esc(spec.document)}">${/\.pdf(?:[?#]|$)/i.test(spec.document) ? "Open model brochure (PDF)" : "Published specifications"} ${arrow(true)}</a>`
    : `<a class="equipment-text-link" href="${quoteHref}">Request a specification sheet ${arrow()}</a>`;
  const task = featured
    ? {
        title: "Check your material",
        copy: "For acrylic, glass and other rigid panels, check the largest sheet size and ask Infinity to test ink adhesion on your material.",
        href: rel("applications.html?job=rigid&material=Acrylic#print-proof"),
        action: "Try your artwork"
      }
    : {
        title: "Match your application",
        copy: "Share your material, finished size and production volume with Infinity to confirm the right machine configuration.",
        href: rel("applications.html"),
        action: "Find equipment by application"
      };
  const shelfLink = COMPARISON_MODELS.has(slug)
    ? `<a id="machine-family" class="equipment-text-link" href="${rel("compare.html")}">Compare UV flatbeds ${arrow()}</a>`
    : `<a id="machine-family" class="equipment-text-link" href="${familyHref}">Browse ${esc(familyLabel)} ${arrow()}</a>`;

  return `<!DOCTYPE html>
<html lang="en" data-theme="light" data-motion="static">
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
<link rel="stylesheet" href="${rel("css/curtain-nav.css?v=frosted-motion")}">
<script src="${rel("js/curtain-nav.js?v=static-motion")}" defer></script>
<link rel="stylesheet" href="${rel("css/equipment.css")}">
<link rel="stylesheet" href="${rel("css/static-motion.css")}">
</head>
<body class="infinity-equipment">
<a href="#content" class="equipment-skip">Skip to content</a>
<header class="curtain-header">
  <div class="curtain-bar">
    <a class="curtain-brand" href="${rel("index.html")}" aria-label="Infinity Digital Solutions home"><strong>Infinity</strong><span>Printing &amp; Cutting</span></a>
    <nav class="curtain-nav" aria-label="Primary">
      <a href="${rel("products.html")}">Machines</a>
      <a href="${rel("applications.html")}" class="curtain-applications">Applications</a>
      <details class="curtain-more">
        <summary>More <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="m4 6 4 4 4-4"/></svg></summary>
        <div class="curtain-dropdown">
          <a href="${rel("applications.html")}" class="curtain-dropdown-applications">Applications</a>
          <a href="${rel("brands.html")}">Brands</a>
          <a href="${rel("about.html")}">About us</a>
          <a href="${rel("contact.html")}">Contact</a>
          <a href="${rel("contact.html#quote")}">Request a quote</a>
        </div>
      </details>
    </nav>
  </div>
</header>

<main id="content" class="equipment-shell" tabindex="-1">
  <div class="equipment-breadcrumb" role="navigation" aria-label="Breadcrumb">
    <a href="${rel("products.html")}">Machines</a>
    <a href="${familyHref}">${esc(familyLabel)}</a>
    <span aria-current="page">${esc(name)}</span>
  </div>
  <article id="machine-detail" data-family="${family}">
    <section class="equipment-machine-hero" aria-labelledby="machine-name">
      <div class="equipment-machine-heading">
        <h1 id="machine-name">${esc(name)}</h1>
        <p class="equipment-machine-type">${esc(featured ? "UV flatbed printer" : familyLabel)}</p>
      </div>
      <figure id="machine-stage" class="equipment-machine-figure">
        <div class="equipment-machine-stage">${image}</div>
        <figcaption><span>${esc(name)}</span>${fullPhoto}</figcaption>
      </figure>
      <div class="equipment-machine-summary">
        <p id="machine-description" class="equipment-machine-description">${esc(featured ? "High-speed UV printing for rigid materials, from acrylic signs to glass and display panels." : blurb)}</p>
        ${quickFacts.length ? `<dl class="equipment-machine-facts">${factsHtml(quickFacts)}</dl>` : ""}
        <div class="equipment-machine-actions">
          <a id="machine-quote" class="equipment-button" href="${quoteHref}">Request a quote ${arrow()}</a>
          <a class="equipment-text-link" href="#specifications">See specifications</a>
        </div>
        <p class="equipment-machine-pricing">Price on request</p>
      </div>
    </section>

    <div class="equipment-machine-info">
      <section id="specifications" aria-labelledby="spec-heading">
        <h2 id="spec-heading">Specifications</h2>
        <dl id="machine-specs" class="equipment-specifications">${factsHtml(specRows)}</dl>
        ${brochure}
      </section>
      <section class="equipment-machine-applications" aria-labelledby="material-title">
        <h2 id="material-title">${esc(task.title)}</h2>
        <p>${esc(task.copy)}</p>
        <a class="equipment-text-link" href="${esc(task.href)}">${esc(task.action)} ${arrow()}</a>
      </section>
    </div>${related ? `

    <section id="machine-related" class="equipment-related" aria-labelledby="related-title">
      <div class="equipment-related-heading">
        <h2 id="related-title">${featured ? "More DOCAN printers" : "Related machines"}</h2>
        ${shelfLink}
      </div>
      <div class="equipment-card-grid">
        ${related}
      </div>
    </section>` : ""}
  </article>
</main>

<footer class="site-footer">
  <div class="footer-word">INFINITY</div>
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
    <div class="footer-display">
      <div class="footer-text-size" hidden>
        <label for="site-text-size">Text size</label>
        <select id="site-text-size">
          <option value="standard">Standard</option>
          <option value="large">Larger</option>
          <option value="largest">Largest</option>
        </select>
      </div>
      <a href="#content">Back to top</a>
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
    fs.writeFileSync(path.join(OUT_DIR, slugOf(p.name) + ".html"), buildPage(p, specs, products));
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
