const SPECTRUM_LAYERS = [
  "red",
  "amber",
  "green",
  "cyan",
  "blue",
  "violet",
];

export function initializePrismTitles(root = document) {
  for (const element of root.querySelectorAll("[data-prism-title]")) {
    const text = element.dataset.prismTitle || element.textContent || "";
    setPrismTitle(element, text);
  }
}

export function setPrismTitle(element, text) {
  if (!element) {
    return;
  }

  const value = String(text || "").trim();
  element.dataset.prismTitle = value;
  element.setAttribute("aria-label", value);
  element.classList.add("prism-title");
  element.replaceChildren();

  for (const layer of SPECTRUM_LAYERS) {
    const span = document.createElement("span");
    span.className = `prism-title-spectrum spectrum-${layer}`;
    span.setAttribute("aria-hidden", "true");
    span.textContent = value;
    element.append(span);
  }

  const main = document.createElement("span");
  main.className = "prism-title-main";
  main.textContent = value;
  element.append(main);
}

export function getPrismTitleText(element) {
  return element?.dataset?.prismTitle || element?.getAttribute("aria-label") || element?.textContent || "";
}
