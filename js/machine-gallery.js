(() => {
  const track = document.querySelector(".machine-track");
  const section = track.closest("section");
  const cursor = section.querySelector(".drag-cursor");
  const control = section.querySelector(".gallery-playback");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let paused = false;
  let hovering = false;
  let touching = false;
  let manualUntil = 0;
  let frame = 0;
  let lastFrame = 0;
  let remainder = 0;
  let direction = 1;

  function canPlay() {
    return visible && !document.hidden && !reduced.matches && !paused && !hovering &&
      !touching && !track.contains(document.activeElement);
  }

  function advance(now) {
    if (!canPlay()) {
      frame = 0;
      lastFrame = 0;
      return;
    }
    if (lastFrame && now >= manualUntil) {
      remainder += Math.min((now - lastFrame) / 1000, .05) * 35;
      const distance = Math.floor(remainder);
      remainder -= distance;
      const limit = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= limit - 1) direction = -1;
      if (track.scrollLeft <= 0) direction = 1;
      if (limit > 0 && distance) track.scrollLeft += direction * distance;
    }
    lastFrame = now;
    frame = requestAnimationFrame(advance);
  }

  function updatePlayback() {
    control.hidden = reduced.matches;
    control.textContent = paused ? "Resume motion" : "Pause motion";
    if (canPlay()) {
      if (!frame) frame = requestAnimationFrame(advance);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
    }
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    }, { threshold: .15 });
    observer.observe(track);
    control.addEventListener("click", () => {
      paused = !paused;
      updatePlayback();
    });
    track.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      hovering = true;
      updatePlayback();
    });
    track.addEventListener("pointerleave", () => {
      hovering = false;
      updatePlayback();
    });
    track.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse") return;
      touching = true;
      updatePlayback();
    });
    for (const event of ["pointerup", "pointercancel"]) {
      window.addEventListener(event, () => {
        if (!touching) return;
        touching = false;
        manualUntil = performance.now() + 900;
        updatePlayback();
      }, { passive: true });
    }
    track.addEventListener("focusin", updatePlayback);
    track.addEventListener("focusout", () => queueMicrotask(updatePlayback));
    window.addEventListener("wheel", () => {
      manualUntil = performance.now() + 900;
    }, { passive: true });
    reduced.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);
  }

  let start = null;
  let left = 0;
  let dragged = false;

  track.addEventListener("dragstart", (event) => event.preventDefault());

  track.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    start = event.clientX;
    left = track.scrollLeft;
    dragged = false;
  });

  track.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    section.classList.add("tracking");
    cursor.style.transform = "translate(" + (event.clientX - 33) + "px, " + (event.clientY - 33) + "px)";
    if (start === null || !(event.buttons & 1)) return;

    const distance = start - event.clientX;
    if (!dragged && Math.abs(distance) > 4) {
      track.setPointerCapture(event.pointerId);
      dragged = true;
    }
    if (dragged) track.scrollLeft = left + distance;
  });

  window.addEventListener("pointerup", () => {
    start = null;
    setTimeout(() => { dragged = false; }, 0);
  });

  track.addEventListener("pointercancel", () => {
    start = null;
    dragged = false;
    section.classList.remove("tracking");
  });

  track.addEventListener("pointerleave", () => section.classList.remove("tracking"));
  track.addEventListener("click", (event) => {
    if (dragged) event.preventDefault();
  }, true);
})();
