(() => {
  const menu = document.querySelector(".curtain-menu");
  if (!menu || !("inert" in HTMLElement.prototype) || !window.matchMedia) return;

  const summary = menu.querySelector("summary");
  const panel = menu.querySelector(".curtain-panel");
  const scrim = menu.querySelector(".curtain-scrim");
  const preview = menu.querySelector(".curtain-preview");
  const links = [...panel.querySelectorAll("nav a")];
  const lastLink = links[links.length - 1];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const compact = window.matchMedia("(max-width: 699px)");
  const root = document.documentElement;
  const bar = menu.parentElement;
  const header = bar.closest("header");

  const region = document.createElement("div");
  region.className = "curtain-region";
  menu.before(region);
  region.append(menu);
  menu.dataset.enhanced = "";
  panel.id = "curtain-primary";
  summary.setAttribute("aria-controls", panel.id);

  const previews = {
    "index.html": {
      photo: "assets/img/home/uv-printing-hero-640.webp",
      caption: "Infinity Digital Solutions",
    },
    "applications.html": {
      photo: "assets/img/products/uv/docan-h1000-gallery.webp",
      caption: "Find equipment by print or cutting application",
    },
    "products.html": {
      photo: "assets/img/products/uv/docan-h1600m-cover.jpg",
      caption: "DOCAN H1600M · UV flatbed printer",
    },
    "brands.html": {
      photo: "assets/img/products/flex/mimaki-cjv150-160-gallery.webp",
      caption: "Mimaki CJV150-160 · Eco-solvent print and cut",
    },
    "about.html": {
      place: "Infinity in New Delhi",
      caption: "Industrial printing equipment, supplies and service",
    },
    "contact.html": {
      place: "Kirti Nagar, New Delhi",
      caption: "5/7, Kirti Nagar Industrial Area · 110015",
    },
  };

  let phase = "closed";
  let closeTimer;
  let hoverTimer;
  let previewToken = 0;
  let previewName;
  let paintedPreview;
  let restoreScroll;
  const madeInert = [];

  function lockBackground() {
    for (const item of [...document.body.children, ...bar.children]) {
      if (item === header || item === region || item.inert || item.matches("script, style, link")) continue;
      item.inert = true;
      madeInert.push(item);
    }
    const overflow = root.style.overflowY;
    const gutter = root.style.scrollbarGutter;
    const x = window.scrollX;
    const y = window.scrollY;
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    root.style.overflowY = "hidden";
    document.dispatchEvent(new Event("site:lock-scroll"));
    restoreScroll = () => {
      root.style.overflowY = overflow;
      root.style.scrollbarGutter = gutter;
      madeInert.forEach(item => { item.inert = false; });
      madeInert.length = 0;
      document.dispatchEvent(new Event("site:unlock-scroll"));
      if (window.scrollX !== x || window.scrollY !== y) window.scrollTo(x, y);
    };
  }

  async function selectPreview(name) {
    if (compact.matches || phase !== "open" || !previews[name] || previewName === name) return;
    const token = ++previewToken;
    const data = previews[name];
    const entry = document.createElement("figure");
    const frame = document.createElement("div");
    const caption = document.createElement("figcaption");
    const image = data.photo ? new Image() : null;

    entry.className = "curtain-preview-entry";
    frame.className = "curtain-preview-frame";
    caption.className = "curtain-preview-caption";
    caption.textContent = data.caption;
    if (image) {
      image.alt = "";
      image.src = new URL(data.photo, links[0].href).href;
      try {
        await image.decode();
      } catch {
        return;
      }
      frame.append(image);
    } else {
      const title = document.createElement("p");
      title.className = "curtain-preview-place";
      title.textContent = data.place;
      frame.append(title);
    }
    if (phase !== "open" || token !== previewToken) return;

    previewName = name;
    entry.classList.add("is-current");
    entry.append(frame, caption);
    if (paintedPreview && !reduced.matches) {
      const previous = paintedPreview;
      entry.classList.add("is-entering");
      previous.classList.remove("is-current");
      previous.classList.add("is-leaving");
      window.setTimeout(() => previous.remove(), 255);
      requestAnimationFrame(() => requestAnimationFrame(() => entry.classList.remove("is-entering")));
    } else {
      preview.replaceChildren();
    }
    preview.append(entry);
    paintedPreview = entry;
  }

  function clearPreview() {
    clearTimeout(hoverTimer);
    previewToken++;
    preview.replaceChildren();
    paintedPreview = undefined;
    previewName = undefined;
  }

  function openMenu() {
    clearTimeout(closeTimer);
    if (phase === "closed") lockBackground();
    phase = "open";
    menu.open = true;
    panel.inert = false;
    menu.classList.remove("curtain-closing");
    region.setAttribute("role", "dialog");
    region.setAttribute("aria-modal", "true");
    region.setAttribute("aria-label", "Site navigation");
    summary.focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (phase === "open") menu.classList.add("curtain-visible");
    }));
    clearPreview();
  }

  function finishClose(returnFocus = true) {
    if (phase === "closed") return;
    clearTimeout(closeTimer);
    clearTimeout(hoverTimer);
    phase = "closed";
    previewToken++;
    menu.classList.remove("curtain-visible", "curtain-closing");
    menu.open = false;
    panel.inert = false;
    region.removeAttribute("role");
    region.removeAttribute("aria-modal");
    region.removeAttribute("aria-label");
    restoreScroll?.();
    restoreScroll = undefined;
    if (returnFocus) summary.focus({ preventScroll: true });
  }

  function closeMenu() {
    if (phase !== "open") return;
    if (reduced.matches || !menu.classList.contains("curtain-visible")) {
      finishClose();
      return;
    }
    phase = "closing";
    clearTimeout(hoverTimer);
    summary.focus({ preventScroll: true });
    panel.inert = true;
    menu.classList.remove("curtain-visible");
    menu.classList.add("curtain-closing");
    closeTimer = window.setTimeout(finishClose, 270);
  }

  summary.addEventListener("click", event => {
    event.preventDefault();
    if (phase === "open") closeMenu();
    else openMenu();
  });
  scrim.addEventListener("click", closeMenu);
  menu.addEventListener("toggle", () => {
    if (menu.open && phase === "closed") openMenu();
    else if (!menu.open && phase !== "closed") finishClose();
  });
  menu.addEventListener("keydown", event => {
    if (phase === "closed") return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key !== "Tab") return;
    if (phase === "closing") {
      event.preventDefault();
      return;
    }
    if (event.shiftKey && document.activeElement === summary) {
      event.preventDefault();
      lastLink.focus({ preventScroll: true });
      panel.scrollTop = panel.scrollHeight;
    } else if (!event.shiftKey && document.activeElement === lastLink) {
      event.preventDefault();
      summary.focus({ preventScroll: true });
      panel.scrollTop = 0;
    }
  });
  panel.addEventListener("click", event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (event.target.closest("a[href]")) finishClose(false);
  });
  links.forEach(link => {
    const name = new URL(link.href).pathname.split("/").pop();
    link.addEventListener("pointerenter", () => {
      if (!hover.matches) return;
      clearTimeout(hoverTimer);
      previewToken++;
      hoverTimer = window.setTimeout(() => selectPreview(name), 80);
    });
    link.addEventListener("pointerleave", () => {
      clearTimeout(hoverTimer);
      clearPreview();
    });
    link.addEventListener("blur", clearPreview);
    link.addEventListener("focus", () => {
      clearTimeout(hoverTimer);
      previewToken++;
      selectPreview(name);
    });
  });
  compact.addEventListener("change", () => finishClose());
  reduced.addEventListener("change", () => {
    if (reduced.matches && phase === "closing") finishClose();
  });
  window.addEventListener("pagehide", () => finishClose(false));
  window.addEventListener("pageshow", event => {
    if (event.persisted) finishClose(false);
  });
  if (menu.open) openMenu();
})();

// Ease vertical wheel input on the document. Nested scrolling surfaces retain native input.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const home = document.body.classList.contains("showroom");
  const wheelScale = home ? .30 : .48;
  const easing = home ? .065 : .09;
  let frame = 0;
  let target = 0;
  let last = 0;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function advance() {
    if (Math.abs(scrollY - last) > 2 || reduced.matches) return stop();
    const distance = target - scrollY;
    const step = Math.sign(distance) * Math.max(1, Math.abs(distance) * easing);
    window.scrollTo({top: Math.abs(distance) <= 1 ? target : scrollY + step, behavior:"instant"});
    last = scrollY;
    if (Math.abs(target - last) > 1) frame = requestAnimationFrame(advance);
    else frame = 0;
  }
  window.addEventListener("wheel", event => {
    if (event.defaultPrevented || !event.cancelable || reduced.matches || event.ctrlKey || event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        event.target.closest("dialog, select, textarea, .curtain-panel, .machine-track") ||
        document.documentElement.style.overflowY === "hidden") return;
    for (let el = event.target; el && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return;
    }
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const limit = document.scrollingElement.scrollHeight - document.documentElement.clientHeight;
    event.preventDefault();
    target = Math.max(0, Math.min(limit, (frame ? target : scrollY) + event.deltaY * units * wheelScale));
    if (!frame) { last = scrollY; frame = requestAnimationFrame(advance); }
  }, {passive:false});
  for (const type of ["pointerdown","touchstart","keydown","pagehide"]) window.addEventListener(type, stop, {passive:true});
  document.addEventListener("site:lock-scroll", stop);
})();

// Ordinary links cover the outgoing page. History traversal can also restore a cached document.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Native document transitions retain the outgoing snapshot during history traversal.
  if (!matchMedia("(pointer: coarse)").matches && "CSSViewTransitionRule" in window && "onpagereveal" in window) {
    if (document.referrer && new URL(document.referrer).origin === location.origin &&
        performance.getEntriesByType("navigation")[0]?.type !== "reload") {
      document.documentElement.dataset.pageArrival = "";
    }
    return;
  }
  const key = "infinity-page-destination";
  const layer = document.createElement("div");
  layer.className = "page-wipe";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = "<span>INFINITY</span>";
  let busy = false;
  let timer;
  function reset() {
    clearTimeout(timer);
    layer.remove();
    layer.className = "page-wipe";
    busy = false;
  }
  function show(mode) {
    layer.className = "page-wipe " + mode;
    document.body.append(layer);
  }
  function arrive(mode) {
    document.documentElement.dataset.pageArrival = "";
    if (reduced.matches) return;
    show(mode);
    document.documentElement.classList.remove("touch-arrival");
    timer = setTimeout(reset, mode === "uncover" ? 900 : 1780);
  }
  const type = performance.getEntriesByType("navigation")[0]?.type;
  let expected = false;
  try {
    expected = sessionStorage.getItem(key) === location.href;
    sessionStorage.removeItem(key);
  } catch {}
  if ((expected && type !== "reload") || type === "back_forward") arrive("uncover");

  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || reduced.matches || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    const dest = new URL(link.href);
    if (dest.origin !== location.origin || !/\/(?:[^/]*\.html)?$/.test(dest.pathname) ||
        (dest.pathname === location.pathname && dest.search === location.search && dest.hash)) return;
    event.preventDefault();
    if (busy) return;
    reset();
    busy = true;
    show("cover");
    timer = setTimeout(() => {
      try { sessionStorage.setItem(key, dest.href); } catch {}
      location.assign(dest.href);
    }, 900);
  });
  window.addEventListener("pagehide", event => {
    reset();
    if (event.persisted && !reduced.matches && matchMedia("(pointer: coarse)").matches)
      document.documentElement.classList.add("touch-arrival");
  });
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    reset();
    arrive("uncover");
  });
})();

(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function roll(event) {
    const link = event.target.closest?.("a[href]");
    if (!link || link.closest(".curtain-menu, .footer-word, .foot-logo") || reduced.matches || link.contains(event.relatedTarget)) return;
    const walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
    const labels = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.textContent.trim() && !node.parentElement.closest("svg, [aria-hidden=true], .roll-window, p")) labels.push(node);
    }
    for (const node of labels) {
      const clip = document.createElement("span");
      clip.className = "roll-window";
      const face = document.createElement("span");
      const duplicate = document.createElement("span");
      duplicate.setAttribute("aria-hidden", "true");
      duplicate.textContent = node.textContent.trim();
      node.replaceWith(clip);
      face.append(node);
      clip.append(face, duplicate);
    }
    for (const clip of link.querySelectorAll(".roll-window")) {
      for (const face of clip.children) {
        face.getAnimations().forEach(animation => animation.cancel());
        face.animate([{transform: "translateY(0)"}, {transform: "translateY(-100%)"}],
          {duration: 420, easing: "cubic-bezier(.22,.7,.25,1)"});
      }
    }
  }
  document.addEventListener("pointerover", roll);
  document.addEventListener("focusin", roll);
})();
