(() => {
  const elem = (tag, cls, val) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (val != null) n.textContent = val;
    return n;
  };
  const outlines = {
    "★": "M3 3h18l-4 6H7z M12 19a5 5 0 1 0 0-10 5 5 0 1 0 0 10z M9 19l-2 3-2-1 2-5m8 3 2 3 2-1-2-5",
    "☆": "M12 2l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z",
    "✓": "M4 22V3l7-2 8 3v11l-8-3-7 2",
    "◈": "M2 21V10h4v11zm7 0V3h4v18zm7 0V7h4v14z",
    "↔": "M7 2v18m-4-5 4 5 4-5M16 22V4m-4 5 4-5 4 5",
    "▣": "M3 7h18v14H3z M5 4h14M8 1h8",
    "◷": "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20zm0-15v6l4 2",
    "⇄": "M3 7h17m-5-5 5 5-5 5m6 5H4m5-5-5 5 5 5",
    "🏆": "M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v3a5 5 0 0 0 5 5m9-8h4v3a5 5 0 0 1-5 5m-4 1v6m-5 1h10",
    "👕": "M8 3 2 7l3 6 3-2v10h8V11l3 2 3-6-6-4c-2 3-6 3-8 0z",
    "⚽": "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20zM8 10l4-3 4 3-2 5h-4z M12 7V3m-4 7-5-1m7 6-3 5m7-5 3 5m-1-10 5-1",
  };
  function mark(el, key) {
    if (!outlines[key]) return;
    el.innerHTML =
      '<svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="' +
      outlines[key] +
      '"/></svg>';
  }
  window.footWorld = (app, ctx, title, icon) => {
    const stage = elem("section", "fw-stage"),
      head = elem("header", "fw-head"),
      body = elem("div", "fw-body");
    const symbol = elem("span", "fw-icon", icon);
    symbol.setAttribute("aria-hidden", "true");
    mark(symbol, icon);
    head.append(symbol, elem("h1", "", title));
    stage.append(head, body);
    app.replaceChildren(stage);
    app.append(window.renderFootNav(ctx, "world"));
    return body;
  };
  window.footWorldEmpty = (icon, title, detail) => {
    const row = elem("div", "fw-empty"),
      sym = elem("span", "fw-empty-icon", icon);
    sym.setAttribute("aria-hidden", "true");
    mark(sym, icon);
    row.append(sym, elem("p", "", title));
    if (detail) row.append(elem("p", "fw-empty-detail", detail));
    return row;
  };
})();
