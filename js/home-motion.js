(() => {
  const masthead = document.querySelector(".masthead-mask");
  const word = masthead.querySelector(".masthead-word");
  const opening = document.querySelector(".opening");
  const openingPicture = opening.querySelector(".opening-picture");
  const company = document.querySelector(".company");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 900px) and (min-height: 620px)");
  let lastWidth = 0;

  function fitWordmark(force = false) {
    const width = masthead.clientWidth;
    if (width === lastWidth && !force) return;
    lastWidth = width;
    const target = Math.min(width * .972, width - 8);
    word.style.fontSize = "100px";
    const measure = word.getBoundingClientRect().width;
    if (measure > 0) word.style.fontSize = Math.min(target * 100 / measure, 440) + "px";
  }

  fitWordmark();
  if ("ResizeObserver" in window) new ResizeObserver(() => fitWordmark()).observe(masthead);
  else window.addEventListener("resize", () => fitWordmark(), { passive: true });
  document.fonts?.ready.then(() => fitWordmark(true));

  const arrival = document.querySelector(".arrival");
  const navigationType = performance.getEntriesByType("navigation")[0]?.type;
  let showIntro = !document.documentElement.hasAttribute("data-page-arrival")
    && navigationType !== "back_forward";
  try {
    showIntro = showIntro && (navigationType === "reload" || !sessionStorage.getItem("infinity-home-intro-seen"));
    sessionStorage.setItem("infinity-home-intro-seen", "1");
  } catch {
    // Reload and traversal checks still apply when browser storage is unavailable.
  }
  if (showIntro && !reduce.matches) {
    arrival.hidden = false;
    const reveal = window.setTimeout(() => {
      arrival.classList.add("leaving");
      if (!reduce.matches) opening.classList.add("intro-motion");
    }, 840);
    const finish = window.setTimeout(() => { arrival.hidden = true; }, 1180);
    window.addEventListener("pagehide", () => {
      clearTimeout(reveal);
      clearTimeout(finish);
      arrival.hidden = true;
    }, { once: true });
  }

  let raf = 0;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const companyMotion = ["--company-title-shift", "--company-image-shift", "--company-inset-shift", "--company-copy-shift"];

  const quoteStage = document.querySelector(".quote-stage");

  function paintScroll() {
    raf = 0;
    if (reduce.matches) return;
    const viewport = innerHeight;
    if (quoteStage) {
      const bounds = quoteStage.getBoundingClientRect();
      if (bounds.top < viewport && bounds.bottom > 0) {
        const depth = clamp((viewport - bounds.top) / (viewport + bounds.height), 0, 1) - .5;
        quoteStage.style.setProperty("--depth", depth.toFixed(4));
      }
    }
    const hero = opening.getBoundingClientRect();
    if (hero.bottom > 0) {
      const progress = clamp(-hero.top / Math.max(1, hero.height - viewport), 0, 1);
      openingPicture.style.setProperty("--opening-progress", progress.toFixed(3));
    }

    const companyBounds = company.getBoundingClientRect();
    if (companyBounds.top < viewport && companyBounds.bottom > 0) {
      const position = clamp((viewport - companyBounds.top) / (viewport + companyBounds.height), 0, 1) - .5;
      const offsets = [-48, -84, 124, 68];
      companyMotion.forEach((key, index) => {
        company.style.setProperty(key, (offsets[index] * position).toFixed(2) + "px");
      });
    }

  }

  function queueScroll() {
    if (!raf && !reduce.matches) raf = requestAnimationFrame(paintScroll);
  }

  function updateMotion() {
    if (reduce.matches) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      openingPicture.style.removeProperty("--opening-progress");
      opening.classList.remove("intro-motion");
    }
    if (reduce.matches || !wide.matches) {
      companyMotion.forEach((key) => company.style.removeProperty(key));
    }
    queueScroll();
  }

  window.addEventListener("scroll", queueScroll, { passive: true });
  window.addEventListener("resize", queueScroll, { passive: true });
  reduce.addEventListener("change", updateMotion);
  wide.addEventListener("change", updateMotion);
  updateMotion();

})();
