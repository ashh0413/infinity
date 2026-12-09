/* Infinity Digital Solutions catalogue. All models sourced from infinitydigitalsolutions.com. */

var BRANDS = [
  { name: "DOCAN",    catalogue: "https://www.docan.net/en-us/printers/printers", line: "UV flatbed · hybrid · roll-to-roll", note: "H-series flatbeds, FRT flatbeds, FR hybrids and R-series roll-to-roll UV printers." },
  { name: "Mimaki",   catalogue: "https://india.mimaki.com/product/", line: "UV · eco-solvent · print & cut", note: "UCJV, CJV and JV roll equipment and UJF benchtop flatbeds." },
  { name: "Revotech", catalogue: "https://cusink-printer.com/products.html", line: "Heavy-duty eco-solvent & solvent", note: "KM1024i and KM512i 3.2 m wide-format roll printers." },
  { name: "Konica",   catalogue: "https://www.konicaminolta.com/global-en/inkjethead/support/catalog_download/", line: "Printhead platforms", note: "The 512i-8H production printer uses Konica printheads." },
  { name: "Xaar",     catalogue: "https://www.xaar.com/products/printheads/", line: "Print heads", note: "Replacement heads and print-shop spares." },
  { name: "Infiniti", catalogue: "https://en.fyunion.com/down/", line: "Wide-format solvent printers", note: "MINI 3200 and 3200 AT Plus flex printers." },
  { name: "IDS",      catalogue: "https://www.infinitydigitalsolutions.com/", line: "Infinity equipment", note: "UV flatbeds, UV DTF, garment, CNC routers, fiber/CO2 lasers and finishing systems." }
];

var P = "assets/img/products/";

var PRODUCTS = [
  /* ---- UV ---- */
  { name: "DOCAN H1000", cat: "UV", brand: "DOCAN", blurb: "UV flatbed printer with a 2,500 × 1,250 mm print area for rigid panels and sheet materials.", img: P + "uv/docan-h1000-gallery.webp" },
  { name: "DOCAN H1000M", cat: "UV", brand: "DOCAN", blurb: "Glass, tile and door UV flatbed printer with a 2,440 × 1,220 mm bed and up to 100 mm media height.", img: P + "uv/docan-h1000m.jpg" },
  { name: "DOCAN H1000M CCD NEON", cat: "UV", brand: "DOCAN", blurb: "UV flatbed printer with CCD camera visual positioning for irregular layouts and custom production.", img: P + "uv/docan-h1000m-ccd-neon.jpg" },
  { name: "DOCAN H1600M", cat: "UV", brand: "DOCAN", blurb: "High-speed UV flatbed printer with a 2,500 × 1,250 mm print area for rigid substrates.", img: P + "uv/docan-h1600m-brochure-1238.webp" },
  { name: "DOCAN H1600 (Kyocera)", cat: "UV", brand: "DOCAN", blurb: "UV flatbed printer equipped with Kyocera KJ4A-3.5PL printheads and a 2,500 × 1,200 mm bed.", img: P + "uv/docan-h1600-kyocera.jpg" },
  { name: "DOCAN H3000M", cat: "UV", brand: "DOCAN", blurb: "Large-format fast-speed UV flatbed with a 3,200 × 2,000 mm print area.", img: P + "uv/docan-h3000m-cover.webp" },
  { name: "DOCAN H3000RM", cat: "UV", brand: "DOCAN", blurb: "Dual-purpose UV flatbed and roll-to-roll printer for glass, tiles, doors and flexible media.", img: P + "uv/docan-h3000rm.jpg" },
  { name: "DOCAN H3240", cat: "UV", brand: "DOCAN", blurb: "Extra-large industrial UV flatbed printer with a 3,200 × 4,000 mm print bed and linear motor drive.", img: P + "uv/docan-h3240.jpg" },
  { name: "DOCAN FRT 3225", cat: "UV", brand: "DOCAN", blurb: "Max-format UV flatbed and roller printer with a 3,200 × 2,500 mm flatbed and 3.2 m roll option.", img: P + "uv/docan-frt-3225.jpg" },
  { name: "DOCAN FRT 3116", cat: "UV", brand: "DOCAN", blurb: "UV flatbed and roller printer with a 3,100 × 1,600 mm flatbed and 2.5 m roll option.", img: P + "uv/docan-frt-3116.jpg" },
  { name: "DOCAN FR3210T", cat: "UV", brand: "DOCAN", blurb: "Hybrid UV printer for flat sheet and roll-to-roll media workflows.", img: P + "uv/docan-fr3210t-gallery.webp" },
  { name: "DOCAN FR3210TM (Kyocera)", cat: "UV", brand: "DOCAN", blurb: "3.2 m UV hybrid roller and flatbed printer powered by Kyocera KJ4A-3.5PL printheads.", img: P + "uv/docan-fr3210tm.jpg" },
  { name: "DOCAN FR3210", cat: "UV", brand: "DOCAN", blurb: "3.2 m UV hybrid roller and flatbed printer configurable with Konica or Ricoh Gen5 printheads.", img: P + "uv/docan-fr3210.jpg" },
  { name: "DOCAN FR2010", cat: "UV", brand: "DOCAN", blurb: "UV hybrid printer with outward LED curing, multi-function press rollers and anti-crash protection.", img: P + "uv/docan-fr2010.jpg" },
  { name: "DOCAN R3300", cat: "UV", brand: "DOCAN", blurb: "3.2 m UV roll-to-roll printer for flexible signage and backlit media.", img: P + "uv/docan-r3300-gallery.webp" },
  { name: "DOCAN R5200", cat: "UV", brand: "DOCAN", blurb: "Extra-wide 5 m UV roll-to-roll printer with a published print width of 5,100 mm.", img: P + "uv/docan-r5200-manufacturer.webp" },
  { name: "DOCAN UV1212", cat: "UV", brand: "DOCAN", blurb: "Compact 1,200 × 1,200 mm UV flatbed for rigid panels and smaller substrates.", img: P + "uv/docan-uv1212-gallery.webp" },
  { name: "IDS-6040 / 6090 / 1313 / 2513 / 2030", cat: "UV", brand: "IDS", blurb: "Multi-size UV flatbed series for mobile covers, acrylic, glass, wood, PVC foam and ceramic tiles.", img: P + "uv/ids-6040-2030.jpg" },
  { name: "IDS 300 Pro UV DTF", cat: "UV", brand: "IDS", blurb: "UV direct-to-film printer for crystal sticker and graphic transfers.", img: P + "uv/ids-300-pro.webp" },
  { name: "Mimaki UCJV300-160 Print & Cut", cat: "UV", brand: "Mimaki", blurb: "LED UV roll printer with integrated contour cutting.", img: P + "uv/mimaki-ucjv300-160.webp" },
  { name: "Mimaki UJF-3042 / 6042", cat: "UV", brand: "Mimaki", blurb: "UJF benchtop UV flatbed series for promotional items and small objects.", img: P + "uv/mimaki-ujf-series-brochure.webp" },

  /* ---- Eco-Solvent / Flex ---- */
  { name: "Mimaki CJV150-160", cat: "Eco-Solvent / Flex", brand: "Mimaki", blurb: "64-inch eco-solvent roll printer with integrated contour cutting and up to 10 color options.", img: P + "flex/mimaki-cjv150-160-gallery.webp" },
  { name: "Mimaki JV150-160", cat: "Eco-Solvent / Flex", brand: "Mimaki", blurb: "64-inch eco-solvent roll printer up to 56.2 sqm/hr with 8-color ink options and 2 L bulk ink system.", img: P + "flex/mimaki-jv150-160.jpg" },
  { name: "Revotech KM1024i-13PL-4H", cat: "Eco-Solvent / Flex", brand: "Revotech", blurb: "Heavy-duty 3.2 m eco-solvent printer with 4 Konica KM1024i printheads and speeds up to 120 sqm/hr.", img: P + "flex/revotech-km1024i.jpg" },
  { name: "Revotech KM512i-30PL-4H", cat: "Eco-Solvent / Flex", brand: "Revotech", blurb: "Heavy-duty 3.2 m solvent and mild-solvent printer with Konica KM512i-30PL heads up to 240 sqm/hr.", img: P + "flex/revotech-km512i.jpg" },
  { name: "Konica 512i-8H Industrial", cat: "Eco-Solvent / Flex", brand: "Konica", blurb: "Wide-format flex printer built around Konica 512i printheads.", img: P + "flex/konica-512i-brochure.webp" },
  { name: "Infiniti 3200 AT Plus (6)", cat: "Eco-Solvent / Flex", brand: "Infiniti", blurb: "Wide-format flex and banner printer with industrial printheads.", img: P + "flex/infiniti-3200-at-plus.webp" },
  { name: "Infiniti MINI 3200", cat: "Eco-Solvent / Flex", brand: "Infiniti", blurb: "Wide-format printer for flexible graphics and banners.", img: P + "flex/infiniti-mini-3200-brochure.webp" },

  /* ---- T-Shirt / Textile ---- */
  { name: "Iris 2000", cat: "T-Shirt / Textile", brand: "IDS", blurb: "Pigment inkjet direct-to-garment T-shirt printer for cotton, polyester, silk and blended fabrics.", img: P + "text/iris-2000-gallery.webp" },

  /* ---- CNC / Laser / Finishing ---- */
  { name: "IDS-1325 CNC Router", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "CNC routing and engraving machine for MDF, wood, aluminum panels, PVC board and signage.", img: P + "cnc/ids-1325-gallery.webp" },
  { name: "CNC Engraving & Cutting Router", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "1,300 × 2,500 mm steel-body CNC router with 3,000 W brushless spindle for woodworking and signage.", img: P + "cnc/cnc-engraving-cutting.jpg" },
  { name: "CNC Engraving & Cutting Laser Machine", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "High-precision CO2 laser engraving and cutting machine with Taiwan linear guides and fast-cut control.", img: P + "cnc/cnc-engraving-cutting-laser.jpg" },
  { name: "Laser Engraving & Cutting Machine", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "Industrial CO2 laser engraving and cutting system with stepper drive and 4-lens optical assembly.", img: P + "cnc/laser-engraving-cutting.jpg" },
  { name: "IDS-E Economy Fiber Laser Cutter", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "Economy fiber laser cutting system. Ask about current bed and power configurations.", img: P + "cnc/ids-e-fiber.webp" },
  { name: "IDS-H Flatbed Fiber Laser Cutter", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "Flatbed fiber laser cutting system for sheet metal.", img: P + "cnc/ids-h-fiber.webp" },
  { name: "IDS-EX Exchange Platform Fiber Laser Cutter", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "High-productivity fiber laser cutter with dual automatic exchange tables for continuous sheet loading.", img: P + "cnc/ids-ex-fiber.jpg" },
  { name: "IDS-PE Enclosed Protective Fiber Laser Cutter", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "Fully enclosed protective fiber laser metal cutting system designed for operator safety.", img: P + "cnc/ids-pe-fiber.jpg" },
  { name: "IDS-Fiber 500W-3015A Fiber Laser Cutter", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "3,000 × 1,500 mm water-cooled fiber laser metal cutter with customizable laser power from 500 W.", img: P + "cnc/ids-fiber-500w-3015a.jpg" },
  { name: "Metal and Non-metal Laser Cutter", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "Laser cutting machine for stainless/carbon steel, wood, acrylic, plastic, leather and fabric.", img: P + "cnc/metal-non-metal-laser-gallery.webp" },
  { name: "Automatic Feeding Laser Cutter", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "Track-type conveyor laser cutter with automatic feeding and intelligent layout software for fabric and patches.", img: P + "cnc/automatic-feeding-laser-gallery.webp" },
  { name: "Channel Letter Bending Machine", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "Multi-function plate and profile channel letter bender for stainless steel, galvanized steel and aluminum.", img: P + "cnc/channel-letter-bender-gallery.webp" },
  { name: "IDS-1300 Door Spraying System", cat: "CNC / Laser / Finishing", brand: "IDS", blurb: "Automated UV coating and spraying line described in Infinity's door coating brochure.", img: P + "cnc/ids-1300-door-sprayer.webp" }
];

var MACHINE_SPECS = {
  "docan-h1000": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/5129121754912047.pdf",
    rows: [
      ["Print area", "2,500 × 1,250 mm"],
      ["Printhead options", "Ricoh Gen6 / Gen5 (or Konica 512/1024/1024i)"],
      ["Ink colors", "CMYK, White, Varnish, LcLm"],
      ["Print speed", "Up to 45 sqm/hr"],
      ["Media hold-down", "Vacuum bed with registration pins"]
    ]
  },
  "docan-h1000m": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/5803371755070632.pdf",
    rows: [
      ["Print area", "2,440 × 1,220 mm"],
      ["Max media thickness", "100 mm"],
      ["Printhead options", "Ricoh Gen6, Konica 1024A (2–12 heads)"],
      ["Resolution", "Up to 726 × 1,440 dpi"],
      ["Print speed", "Up to ~69 sqm/hr (4-pass, 2-row)"],
      ["Ink configuration", "CMYK + Lc + Lm + White + Varnish (2 L tanks)"],
      ["Curing & RIP", "UV LED · SAI, ONYX, Caldera"]
    ]
  },
  "docan-h1000m-ccd-neon": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/1215731755070817.pdf",
    rows: [
      ["Positioning", "CCD camera visual positioning (scan-RIP-print)"],
      ["Resolution", "Up to 726 × 1,440 dpi"],
      ["Max media height", "100 mm"],
      ["Print speed", "50–60 sqm/hr (4-pass, 3-row)"],
      ["Curing", "UV LED"]
    ]
  },
  "docan-h1600m": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/6037831754911971.pdf",
    rows: [
      ["Print area", "2,500 × 1,250 mm"],
      ["Printhead options", "Kyocera KJ4A, Ricoh Gen6 or optional Konica 1024i"],
      ["Drive & curing", "Linear motor, metal raster strip, water-cooled UV LED"],
      ["Media hold-down", "Vacuum bed with registration pins"]
    ]
  },
  "docan-h1600-kyocera": {
    document: "https://www.infinitydigitalsolutions.com/uv-flatbed-printer-kyocera-h1600",
    rows: [
      ["Print area", "2,500 × 1,200 mm"],
      ["Printhead", "Kyocera KJ4A-3.5PL"],
      ["Max material weight", "450 kg"]
    ]
  },
  "docan-h3000m": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/1961891754911862.pdf",
    rows: [
      ["Print area", "3,200 × 2,000 mm"],
      ["Printhead options", "Kyocera KJ4A or Ricoh Gen6"],
      ["Ink colors", "CMYK, White, LcLm"],
      ["Print speed", "Up to 114 sqm/hr"],
      ["Media hold-down", "Vacuum bed"]
    ]
  },
  "docan-h3000rm": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/1455981755069962.pdf",
    rows: [
      ["Workflow", "Independent UV flatbed and roll-to-roll"],
      ["Printhead options", "Ricoh Gen6, Kyocera or Konica"],
      ["Resolution", "Up to 726 × 1,440 dpi"],
      ["Print speed", "Up to 110 sqm/hr"],
      ["Max media thickness", "100 mm"],
      ["Ink configuration", "CMYK, Lc, Lm, White, Varnish"]
    ]
  },
  "docan-h3240": {
    document: "https://www.infinitydigitalsolutions.com/docan-industrial-uv-flatbed-printer-h3240-",
    rows: [
      ["Print area", "3,200 × 4,000 mm"],
      ["Printhead options", "Kyocera KJ4A or Ricoh Gen6"],
      ["Ink colors", "CMYK, White, LcLm"],
      ["Print speed", "Up to 114 sqm/hr"],
      ["Drive & curing", "Linear motor, metal raster strip, water-cooled UV LED"]
    ]
  },
  "docan-frt-3225": {
    document: "https://www.infinitydigitalsolutions.com/docan-uv-flatbed-printer-frt-3225-",
    rows: [
      ["Print size", "3,200 × 2,500 mm flatbed / 3.2 m roller"],
      ["Printhead options", "Konica 512 / 1024 / 1024i, Ricoh Gen5"],
      ["Max material weight", "450 kg"]
    ]
  },
  "docan-frt-3116": {
    document: "https://www.infinitydigitalsolutions.com/docan-uv-flatbed-printer-frt-3116",
    rows: [
      ["Print size", "3,100 × 1,600 mm flatbed / 2.5 m roller"],
      ["Printhead options", "Konica 512 / 1024 / 1024i, Ricoh Gen5"],
      ["Max material weight", "450 kg"]
    ]
  },
  "docan-fr3210t": {
    document: "https://www.infinitydigitalsolutions.com/ids-docan.pdf",
    rows: [
      ["Workflow", "Roll-to-roll and rigid hybrid UV"]
    ]
  },
  "docan-fr3210tm-kyocera": {
    document: "https://www.infinitydigitalsolutions.com/docan-hybrid-printer-kyocera-fr3210tm",
    rows: [
      ["Print width", "3.2 m roller / 3.2 m × unlimited rigid"],
      ["Printhead", "Kyocera KJ4A-3.5PL"],
      ["Max material weight", "450 kg"]
    ]
  },
  "docan-fr3210": {
    document: "https://www.infinitydigitalsolutions.com/docan-uv-hybrid-printer-fr3210",
    rows: [
      ["Print width", "3.2 m roller / 3.2 m × unlimited rigid"],
      ["Printhead options", "Konica 512 / 1024 / 1024i, Ricoh Gen5"],
      ["Max material weight", "450 kg"]
    ]
  },
  "docan-fr2010": {
    document: "https://www.infinitydigitalsolutions.com/docan-uv-hybrid-printer-fr2010",
    rows: [
      ["Curing", "8–10° outward UV LED lamps"],
      ["Media handling", "Multi-function press roller for rigid and flexible media"],
      ["Encoder & safety", "1 µm metal raster strip, anti-crash carriage with resume"]
    ]
  },
  "docan-r3300": {
    document: "https://www.infinitydigitalsolutions.com/docan-uv-roll-to-roll-printer-r3300",
    rows: [
      ["Print width", "3.2 m roller"],
      ["Printhead options", "Kyocera KJ4A-3.5PL / KM-1024iSHBE-6PL"],
      ["Max material weight", "450 kg"]
    ]
  },
  "docan-r5200": {
    document: "https://www.docan.net/en-us/printers/roll_to_roll/R5200",
    rows: [
      ["Print width", "5,100 mm (5 m roller)"],
      ["Printhead options", "Kyocera KJ4A-3.5PL / KM-1024iSHBE-6PL"],
      ["Curing", "UV LED"]
    ]
  },
  "docan-uv1212": {
    document: "https://www.infinitydigitalsolutions.com/docan-uv-flatbed-printer-uv1212-",
    rows: [
      ["Print area", "1,200 × 1,200 mm"],
      ["Printhead options", "Konica 512 / 1024 / 1024i, Ricoh Gen5"],
      ["Max material weight", "450 kg"]
    ]
  },
  "ids-6040-6090-1313-2513-2030": {
    document: "https://www.infinitydigitalsolutions.com/ids-6040-6090-1313-2513-2030",
    rows: [
      ["Print bed options", "600×400, 600×900, 1300×1300, 2500×1300, 2000×3000 mm"],
      ["Printhead options", "Ricoh Gen5 / Epson DX5 or DX7 (single/dual)"],
      ["Max media thickness", "0–100 mm"],
      ["Resolution", "360 × 1,080 dpi (6-pass)"],
      ["Working table", "Vacuum bed · UV ink"]
    ]
  },
  "ids-300-pro-uv-dtf": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/2904401754913065.pdf",
    rows: [
      ["Process", "UV direct-to-film (UV DTF) transfer printing"]
    ]
  },
  "mimaki-ucjv300-160-print-cut": {
    document: "https://www.infinitydigitalsolutions.com/300-160.pdf",
    rows: [
      ["Maximum print width", "1,610 mm"],
      ["Ink technology", "LED UV"],
      ["Finishing", "Integrated contour cutting"]
    ]
  },
  "mimaki-ujf-3042-6042": {
    document: "https://www.infinitydigitalsolutions.com/ujf-3042-6042-mimaki.pdf",
    rows: [
      ["Format", "Benchtop UV flatbed series (UJF-3042 / UJF-6042)"]
    ]
  },
  "mimaki-cjv150-160": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/3397351754974494.pdf",
    rows: [
      ["Format", "64-inch integrated eco-solvent printer / cutter"],
      ["Max print speed", "Up to 56.2 sqm/hr"],
      ["Resolution", "Up to 1,440 dpi"],
      ["Color options", "Up to 10 colors incl. Silver, Orange, Light Black & White"],
      ["Reliability", "Nozzle Check Unit (NCU), Nozzle Recovery System (NRS), UISS"]
    ]
  },
  "mimaki-jv150-160": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/8879511754974115.pdf",
    rows: [
      ["Format", "64-inch eco-solvent roll printer"],
      ["Max print speed", "Up to 56.2 sqm/hr"],
      ["Resolution", "Up to 1,440 dpi"],
      ["Color options", "8 colors incl. Orange and Light Black · 2 L bulk ink system"],
      ["Reliability", "Nozzle Check Unit (NCU), Nozzle Recovery System (NRS), UISS"]
    ]
  },
  "revotech-km1024i-13pl-4h": {
    document: "https://www.infinitydigitalsolutions.com/revotech-km1024i-13pl-4h",
    rows: [
      ["Printheads", "4 × Konica KM1024i-6PL / KM1024i-13PL"],
      ["Maximum print width", "3.2 m (126 inch)"],
      ["Print speed", "Up to 120 sqm/hr (KM1024i-13PL) / 80 sqm/hr (6PL)"],
      ["Resolution", "Up to 1,440 dpi"],
      ["Ink colors", "CMYK · positive-pressure auto cleaning"]
    ]
  },
  "revotech-km512i-30pl-4h": {
    document: "https://www.infinitydigitalsolutions.com/revotech-km512i-30pl-4h",
    rows: [
      ["Printheads", "4 × Konica KM512i-30PL"],
      ["Maximum print width", "3,200 mm (10.5 ft), 3,300 mm media width"],
      ["Print speed", "Up to 120 / 240 sqm/hr (2-pass)"],
      ["Ink system", "Solvent / mild-solvent, CMYK"],
      ["Media thickness", "Up to 3 mm with liner · auto media feeding"]
    ]
  },
  "konica-512i-8h-industrial": {
    document: "https://www.infinitydigitalsolutions.com/pdf/C8.pdf",
    rows: [
      ["Printheads", "8 × Konica 512i"],
      ["Application", "High-volume wide-format flex and banner printing"]
    ]
  },
  "infiniti-3200-at-plus-6": {
    document: "https://www.infinitydigitalsolutions.com/pdf/at-plus.pdf",
    rows: [
      ["Format", "3.2 m wide-format flex printer"]
    ]
  },
  "infiniti-mini-3200": {
    document: "https://www.infinitydigitalsolutions.com/pdf/mini-3200.pdf",
    rows: [
      ["Format", "3.2 m wide-format flex printer (4-head)"]
    ]
  },
  "iris-2000": {
    document: "https://www.infinitydigitalsolutions.com/iris-2000",
    rows: [
      ["Published print areas", "400 × 500 mm or 600 × 800 mm"],
      ["Printheads", "4 industrial VSD piezo heads"],
      ["Ink system", "Pigment, CMYK and white (2,000 ml/color)"],
      ["Fabrics", "Cotton, hemp, silk, nylon, polyester, wool & cashmere"]
    ]
  },
  "ids-1325-cnc-router": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/2526761754914289.pdf",
    rows: [
      ["Applicable materials", "MDF, wood, wave panel, aluminum panel, PVC board, Corian, brass"],
      ["Industries", "Signage, interior fabrication, woodworking, handicrafts"]
    ]
  },
  "cnc-engraving-cutting-router": {
    document: "https://www.infinitydigitalsolutions.com/cnc-engraving-and-cutting",
    rows: [
      ["Working area", "1,300 × 2,500 mm (steel body)"],
      ["Spindle", "3,000 W DC brushless spindle with frequency inverter"],
      ["Drive", "X/Y rack & pinion, Z ball screw"],
      ["Max travel speed", "18 m/min"]
    ]
  },
  "cnc-engraving-cutting-laser-machine": {
    document: "https://www.infinitydigitalsolutions.com/cnc-engraving-cutting-laser-machine",
    rows: [
      ["Motion system", "High-precision stepper drive with Taiwan linear guide tracks (X/Y)"],
      ["Optics & control", "4 specialized laser lenses, fast-cut buffer control software"]
    ]
  },
  "laser-engraving-cutting-machine": {
    document: "https://www.infinitydigitalsolutions.com/laser-engraving-and-cutting",
    rows: [
      ["Motion system", "High-precision stepper drive with Taiwan linear guide tracks (X/Y)"],
      ["Optics & control", "4 specialized laser lenses, fast-cut buffer control software"]
    ]
  },
  "ids-fiber-500w-3015a-fiber-laser-cutter": {
    document: "https://www.infinitydigitalsolutions.com/fiber-laser-cutting-machine",
    rows: [
      ["Working area", "3,000 × 1,500 mm"],
      ["Laser power", "500 W (customizable)"],
      ["Max cutting thickness", "0.5–12 mm"],
      ["Accuracy", "Positioning ≤ 0.08 mm/m · Orientation ≤ 0.05 mm"],
      ["Power & cooling", "380 V 50/60 Hz · water-cooled"]
    ]
  },
  "metal-and-non-metal-laser-cutter": {
    document: "https://www.infinitydigitalsolutions.com/metal-and-non-metal-cutting-laser-1",
    rows: [
      ["Materials", "Stainless/carbon steel, wood, acrylic, plastic, leather, paper, garments, rubber"]
    ]
  },
  "automatic-feeding-laser-cutter": {
    document: "https://www.infinitydigitalsolutions.com/images/upload/catalogue/5276581754974701.pdf",
    rows: [
      ["Work platform", "Track-type conveyor bed with automatic feeding"],
      ["Best for", "Continuous fabric, garment and patch embroidery cutting"]
    ]
  },
  "channel-letter-bending-machine": {
    document: "https://www.infinitydigitalsolutions.com/multi-function-channel-letter-bending-machine-1",
    rows: [
      ["Models", "YN-VC160 / YN-VA130"],
      ["Materials", "Stainless steel, galvanized steel, aluminum plate & profile"],
      ["Material height / thickness", "20–160 mm (YN-VC160) / 20–130 mm (YN-VA130) · ≤ 1.0–1.2 mm"],
      ["Accuracy", "±0.1 mm · AI file input"],
      ["Power & weight", "AC 220 V 50 Hz (2.4–3.0 kW) · 480–580 kg"]
    ]
  },
  "ids-1300-door-spraying-system": {
    document: "https://www.infinitydigitalsolutions.com/UV-Coating-Line.pdf",
    rows: [
      ["Process", "Automated UV door coating and spraying line"]
    ]
  },
  /* Conservative entries for the four IDS fiber-laser cutters that have no
     published data sheet. Only the process/role stated in the catalogue
     blurb is recorded; bed size and laser power are not published, so they
     are left to confirm with Infinity rather than invented. */
  "ids-e-economy-fiber-laser-cutter": {
    rows: [
      ["Process", "Fiber laser cutting (economy range)"],
      ["Typical use", "Sheet metal cutting"],
      ["Bed / laser power", "Not published — confirm with Infinity"]
    ]
  },
  "ids-h-flatbed-fiber-laser-cutter": {
    rows: [
      ["Process", "Fiber laser cutting, flatbed"],
      ["Typical use", "Sheet metal cutting"],
      ["Bed / laser power", "Not published — confirm with Infinity"]
    ]
  },
  "ids-ex-exchange-platform-fiber-laser-cutter": {
    rows: [
      ["Process", "Fiber laser cutting with dual automatic exchange tables"],
      ["Workflow", "Continuous sheet loading for high-productivity metal cutting"],
      ["Bed / laser power", "Not published — confirm with Infinity"]
    ]
  },
  "ids-pe-enclosed-protective-fiber-laser-cutter": {
    rows: [
      ["Process", "Fiber laser cutting, fully enclosed protective enclosure"],
      ["Design focus", "Operator safety for enclosed metal cutting"],
      ["Bed / laser power", "Not published — confirm with Infinity"]
    ]
  }
};
