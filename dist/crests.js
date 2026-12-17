// Public demo: render an original monogram instead of bundling club marks.
window.footCrest = function (name, size = 26) {
  const crest = document.createElement("span");
  const dimension = Math.max(12, Math.min(128, Number(size) || 26));
  crest.className = "fl-real-crest fl-crest-fallback";
  crest.setAttribute("aria-hidden", "true");
  crest.style.width = crest.style.height = dimension + "px";
  crest.textContent = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase("pt-BR") || "FL";
  return crest;
};
