(() => {
  const more = document.querySelector(".curtain-more");
  if (!more) return;

  const trigger = more.querySelector("summary");
  const header = more.closest(".curtain-header");
  const hover = matchMedia("(hover: hover) and (pointer: fine)");
  let openedByHover = false;

  function updateHeader() {
    const threshold = header.classList.contains("is-scrolled") ? 16 : 40;
    header.classList.toggle("is-scrolled", window.scrollY > threshold);
  }

  if (document.documentElement.dataset.motion !== "static") {
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("pageshow", updateHeader);
    updateHeader();
  }

  function close() {
    more.open = false;
    openedByHover = false;
  }

  more.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse" || !hover.matches || more.open) return;
    more.open = true;
    openedByHover = true;
  });

  more.addEventListener("pointerleave", () => {
    if (openedByHover && !more.contains(document.activeElement)) close();
  });

  trigger.addEventListener("click", event => {
    // A click on a hovered menu keeps it open for deliberate selection.
    if (openedByHover && event.detail > 0) {
      event.preventDefault();
      openedByHover = false;
    }
  });

  more.addEventListener("toggle", () => {
    if (!more.open) openedByHover = false;
  });

  more.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !more.open) return;
    event.preventDefault();
    close();
    trigger.focus({ preventScroll: true });
  });

  document.addEventListener("pointerdown", event => {
    if (!more.contains(event.target)) close();
  });
  more.addEventListener("focusout", event => {
    if (!more.contains(event.relatedTarget)) close();
  });
  window.addEventListener("pagehide", close);
})();

(() => {
  const control = document.getElementById("site-text-size");
  if (!control) return;
  const root = document.documentElement;
  const key = "infinity-reading-size";

  function applySize(size) {
    if (size === "large" || size === "largest") {
      root.dataset.readingSize = size;
      control.value = size;
    } else {
      delete root.dataset.readingSize;
      control.value = "standard";
    }
  }

  try { applySize(localStorage.getItem(key)); } catch {}
  control.closest(".footer-text-size").hidden = false;
  control.addEventListener("change", () => {
    applySize(control.value);
    try { localStorage.setItem(key, control.value); } catch {}
  });

  window.addEventListener("pageshow", event => {
    if (event.persisted) {
      try { applySize(localStorage.getItem(key)); } catch {}
    }
  });
})();

// Ease vertical wheel input on the document. Nested scrolling surfaces retain native input.
(() => {
  if (document.documentElement.dataset.motion === "static") return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const home = document.body.classList.contains("showroom");
  const wheelScale = home ? .40 : .48;
  const easing = home ? .08 : .09;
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
        event.target.closest("dialog, select, textarea, .curtain-dropdown, .machine-track") ||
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
})();

// Ordinary links cover the outgoing page. History traversal can also restore a cached document.
(() => {
  if (document.documentElement.dataset.motion === "static") return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function isEquipmentPage(pathname) {
    return /\/(?:products(?:\.html)?|machines\/[^/]+)\/?$/.test(pathname);
  }

  // Native document transitions retain the outgoing snapshot during history traversal.
  if (!matchMedia("(pointer: coarse)").matches && "CSSViewTransitionRule" in window && "onpagereveal" in window) {
    window.addEventListener("pageswap", (event) => {
      const destination = event.activation?.entry?.url;
      if (destination && event.viewTransition && isEquipmentPage(new URL(destination).pathname)) {
        event.viewTransition.skipTransition();
      }
    });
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
    if (dest.origin !== location.origin || isEquipmentPage(dest.pathname) || !/\/(?:[^/.]+(?:\.html)?)?$/.test(dest.pathname) ||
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
  if (document.documentElement.dataset.motion === "static") return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function roll(event) {
    const link = event.target.closest?.("a[href]");
    if (!link || link.closest(".curtain-brand, .curtain-nav, .footer-display, .footer-word, .foot-logo") || reduced.matches || link.contains(event.relatedTarget)) return;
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
