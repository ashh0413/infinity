const fs = require("fs");
const DIR = process.argv[2];
const BASE = "https://infinitydigitalsolutions.com";
const IMG = "assets/img/products/uv/docan-h1600m-brochure-1238.webp";
eval(fs.readFileSync(DIR + "/js/data.js", "utf8"));
const key = (p) => p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
const itemlist = {
  "@context": "https://schema.org", "@type": "ItemList",
  name: "Infinity Digital Solutions machine catalogue", url: BASE + "/products.html",
  numberOfItems: PRODUCTS.length,
  itemListElement: PRODUCTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: BASE + "/machine.html?model=" + key(p) }))
};
const org = {
  "@context": "https://schema.org", "@type": "Organization", name: "Infinity Digital Solutions Pvt. Ltd.",
  url: BASE + "/", // keep bare-domain, matches index canonical logo: BASE + "/assets/img/logo-square.jpg",
  address: { streetAddress: "5/7, Kirti Nagar Industrial Area", addressLocality: "New Delhi", postalCode: "110015", addressCountry: "IN" },
  telephone: "+91 98112 14579", email: "marketing@infinitydigitalsolutions.com"
};
const crumb = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items });

const pages = {
  "index.html": {
    canon: BASE + "/", ogT: "Infinity Digital Solutions | Industrial Printing and Cutting Equipment",
    ogD: "Industrial UV, eco-solvent and textile printers, CNC and laser equipment, inks and spare parts from Infinity Digital Solutions in New Delhi.",
    extra: [
      '<script type="application/ld+json">' + JSON.stringify(org) + "</script>",
      '<script type="application/ld+json">' + JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Infinity Digital Solutions", url: BASE + "/" }) + "</script>"
    ]
  },
  "products.html": {
    canon: BASE + "/products.html", ogT: "Machines | Infinity Digital Solutions",
    ogD: "Browse industrial UV, solvent and textile printers, CNC routers and laser equipment from Infinity Digital Solutions.",
    extra: ['<script type="application/ld+json">' + JSON.stringify(itemlist) + "</script>"]
  },
  "applications.html": {
    canon: BASE + "/applications.html", ogT: "Find Equipment by Application | Infinity Digital Solutions",
    ogD: "Start with the work you need to produce. Get a shortlist of industrial printing and cutting equipment from Infinity Digital Solutions.",
    extra: ['<script type="application/ld+json">' + JSON.stringify(crumb([{ name: "Machines", item: BASE + "/products.html" }, { name: "Applications" }])) + "</script>"]
  },
  "brands.html": {
    canon: BASE + "/brands.html", ogT: "Brands | Infinity Digital Solutions",
    ogD: "The vendor base behind Infinity Digital Solutions: DOCAN, Mimaki, Konica, Xaar, Infiniti and in-house IDS machines.",
    extra: []
  },
  "about.html": {
    canon: BASE + "/about.html", ogT: "About Infinity Digital Solutions | Kirti Nagar, New Delhi",
    ogD: "Infinity Digital Solutions supplies industrial printing equipment, inks, printheads and spares from Kirti Nagar, New Delhi.",
    extra: ['<script type="application/ld+json">' + JSON.stringify(org) + "</script>"]
  },
  "contact.html": {
    canon: BASE + "/contact.html", ogT: "Quote & Contact | Infinity Digital Solutions",
    ogD: "Request a machine quote, ask about inks and spare parts, or contact Infinity Digital Solutions for equipment service in New Delhi.",
    extra: ['<script type="application/ld+json">' + JSON.stringify(org) + "</script>"]
  },
  "machine.html": {
    canon: BASE + "/products.html", ogT: "Machine details | Infinity Digital Solutions",
    ogD: "Technical details and published specifications for Infinity Digital Solutions machines. Confirm configuration and quote with Infinity.",
    extra: ['<script type="application/ld+json">' + JSON.stringify(crumb([{ name: "Machines", item: BASE + "/products.html" }, { name: "Machine details" }])) + "</script>"]
  },
  "compare.html": {
    canon: BASE + "/compare.html", ogT: "Compare DOCAN UV Flatbeds | Infinity Digital Solutions",
    ogD: "Compare published print areas and printhead options for DOCAN UV flatbeds. Confirm configuration and quote with Infinity.",
    extra: ['<script type="application/ld+json">' + JSON.stringify(crumb([{ name: "Machines", item: BASE + "/products.html" }, { name: "Compare flatbeds" }])) + "</script>"]
  }
};

for (const [file, conf] of Object.entries(pages)) {
  let html = fs.readFileSync(DIR + "/" + file, "utf8");
  const blocks = [
    '<link rel="canonical" href="' + conf.canon + '">',
    '<meta property="og:title" content="' + conf.ogT + '">',
    '<meta property="og:description" content="' + conf.ogD + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:url" content="' + conf.canon + '">',
    '<meta property="og:image" content="' + BASE + "/" + IMG + '">',
    '<meta property="og:image:width" content="1238"><meta property="og:image:height" content="460">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + conf.ogT + '">',
    '<meta name="twitter:description" content="' + conf.ogD + '">',
    '<meta name="twitter:image" content="' + BASE + "/" + IMG + '">'
  ];
  for (const s of conf.extra) blocks.push(s);
  const inj = blocks.join("\n");
  if (!html.includes('rel="canonical"')) {
    html = html.replace(/\n\s*<meta property="og:title"[^>]*>/g, "");
    html = html.replace(/\n\s*<meta property="og:type"[^>]*>/g, "");
    html = html.replace(/\n\s*<meta property="og:url"[^>]*>/g, "");
    const m = html.match(/<meta name="description"[^>]*>\n?/);
    if (!m) throw new Error("no desc meta in " + file);
    html = html.replace(m[0], m[0] + inj + "\n");
  }
  fs.writeFileSync(DIR + "/" + file, html);
  console.log("updated", file);
}
console.log("done");
