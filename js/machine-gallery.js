(() => {
  const track = document.querySelector(".machine-track");
  const section = track.closest("section");
  const cursor = section.querySelector(".drag-cursor");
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
