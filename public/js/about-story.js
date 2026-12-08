(() => {
  const scenes = [...document.querySelectorAll("[data-scene]")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const reveals = [...document.querySelectorAll("[data-reveal]")].map(heading => {
    const words = heading.textContent.trim().split(/\s+/).map(text => {
      const word = document.createElement("span");
      word.textContent = text;
      return word;
    });
    heading.replaceChildren(...words.flatMap(word => [word, " "]));
    return { heading, words };
  });
  const clamp = value => Math.min(1, Math.max(0, value));
  let frame;
  function paint() {
    frame = 0;
    if (reduced.matches) return;
    for (const scene of scenes) {
      const rect = scene.getBoundingClientRect();
      const progress = clamp((innerHeight - rect.top) / (innerHeight + rect.height));
      scene.style.setProperty("--progress", progress.toFixed(4));
      if (scene.classList.contains("about-expand")) {
        const pinned = scene.firstElementChild;
        const slide = clamp((parseFloat(getComputedStyle(pinned).top) - rect.top) / Math.max(1, rect.height - pinned.offsetHeight));
        scene.style.setProperty("--plate-scale", (.19 + .81 * slide).toFixed(4));
      }
    }
    for (const {heading, words} of reveals) {
      const rect = heading.getBoundingClientRect();
      const progress = clamp((innerHeight - rect.top) / (innerHeight * .75));
      words.forEach((word, index) => {
        word.style.opacity = .26 + .74 * clamp(progress * words.length - index);
      });
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  addEventListener("scroll", schedule, {passive: true});
  addEventListener("resize", schedule);
  reduced.addEventListener("change", schedule);
  paint();
})();
