(() => {
  const proof = document.querySelector("#print-proof");
  const stage = proof.querySelector(".proof-stage");
  const artSurface = proof.querySelector(".proof-art");
  const artwork = artSurface.querySelector(".proof-demo-art");
  const preview = new Image();
  preview.className = "proof-uploaded";
  preview.alt = "Your artwork preview";
  preview.hidden = true;
  artwork.after(preview);
  const material = proof.querySelector("#proof-material");
  const width = proof.querySelector("#proof-width");
  const height = proof.querySelector("#proof-height");
  const file = proof.querySelector("#proof-file");
  const reset = proof.querySelector("#proof-reset");
  const modeButtons = proof.querySelectorAll(".proof-mode button");
  const caption = proof.querySelector("#proof-caption");
  const artworkCaption = proof.querySelector("#proof-artwork");
  const message = proof.querySelector("#proof-fit-message");
  const models = proof.querySelector("#proof-models");
  const enquiry = proof.querySelector("#proof-enquiry");
  const format = new Intl.NumberFormat("en-IN");
  const referenceModels = [
    ["docan-h1000m", "DOCAN H1000M"],
    ["docan-h1600m", "DOCAN H1600M"],
    ["docan-h3000m", "DOCAN H3000M"]
  ].flatMap(([id, name]) => {
    const printArea = MACHINE_SPECS[id]?.rows.find(([label]) => label === "Print area")?.[1];
    const limits = printArea?.match(/[0-9,]+/g)?.map(value => Number(value.replaceAll(",", "")));
    return limits?.length === 2 ? [{ id, name, limits }] : [];
  });
  let artworkUrl;
  let fileRequest = 0;

  function setPrinted(printed) {
    stage.dataset.printed = printed;
    artworkCaption.textContent = printed === "false" ? "Unprinted surface" : artworkUrl ? "Your artwork" : "Sample artwork";
    artSurface.inert = printed === "false";
    for (const button of modeButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.printed === printed));
    }
  }

  function render() {
    const w = width.valueAsNumber;
    const h = height.valueAsNumber;
    const hasSize = Number.isSafeInteger(w) && Number.isSafeInteger(h) && w > 0 && h > 0;
    stage.dataset.material = material.value;
    width.setAttribute("aria-invalid", String(!Number.isSafeInteger(w) || w < 1));
    height.setAttribute("aria-invalid", String(!Number.isSafeInteger(h) || h < 1));
    if (hasSize) {
      stage.style.setProperty("--sheet-ratio", w / h);
    }

    const displaySize = hasSize ? format.format(w) + " × " + format.format(h) + " mm" : "";
    caption.textContent = hasSize ? material.value + " · " + displaySize : material.value;
    models.replaceChildren();

    const params = new URLSearchParams({ interest: "Discuss a sample", job: "rigid", material: material.value });
    if (!hasSize) {
      message.textContent = "Enter a positive width and height in millimetres.";
    } else {
      params.set("sheetWidth", w);
      params.set("sheetHeight", h);
      const fitting = referenceModels.filter(({ limits: [a, b] }) =>
        (w <= a && h <= b) || (h <= a && w <= b)
      );
      message.textContent = fitting.length
        ? "Based on the listed printing areas. The panel may be rotated to fit."
        : "This panel is larger than the listed printing areas here. Ask Infinity about other options.";
      for (const model of fitting) {
        const row = document.createElement("li");
        const link = document.createElement("a");
        link.href = "machines/" + model.id + ".html";
        link.textContent = model.name;
        row.append(link);
        models.append(row);
      }
    }
    enquiry.href = "contact.html?" + params + "#quote";
  }

  const fileStatus = proof.querySelector("#proof-file-status");

  function clearArtwork() {
    if (artworkUrl) URL.revokeObjectURL(artworkUrl);
    artworkUrl = undefined;
    preview.hidden = true;
    preview.removeAttribute("src");
    artwork.removeAttribute("hidden");
    reset.hidden = true;
  }

  file.addEventListener("change", async () => {
    const selected = file.files[0];
    const request = ++fileRequest;
    if (!selected) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type) || selected.size > 20 * 1024 * 1024) {
      fileStatus.textContent = "Choose a JPG, PNG or WebP file smaller than 20 MB.";
      file.value = "";
      return;
    }

    const candidate = URL.createObjectURL(selected);
    const probe = new Image();
    probe.src = candidate;
    try {
      await probe.decode();
    } catch {
      URL.revokeObjectURL(candidate);
      if (request !== fileRequest) return;
      fileStatus.textContent = "This image couldn’t be opened. Try another file.";
      file.value = "";
      return;
    }
    if (request !== fileRequest) {
      URL.revokeObjectURL(candidate);
      return;
    }
    clearArtwork();
    artworkUrl = candidate;
    preview.src = artworkUrl;
    preview.hidden = false;
    artwork.setAttribute("hidden", "");
    reset.hidden = false;
    fileStatus.textContent = "Your artwork is ready to preview.";
    setPrinted("true");
  });

  reset.addEventListener("click", () => {
    fileRequest++;
    clearArtwork();
    file.value = "";
    fileStatus.textContent = "Sample artwork restored.";
    setPrinted("true");
  });
  for (const button of modeButtons) {
    button.addEventListener("click", () => setPrinted(button.dataset.printed));
  }
  for (const control of [material, width, height]) control.addEventListener("input", render);
  proof.querySelector(".proof-workspace").hidden = false;
  proof.querySelector(".proof-results").hidden = false;
  setPrinted("true");
  render();
})();
