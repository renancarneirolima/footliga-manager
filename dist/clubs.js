(() => {
  const demo = [
    ["Botafogo", 40],
    ["Internacional", 38],
    ["Remo", 37],
    ["Chapecoense", 36],
    ["Sport", 35],
    ["Criciúma", 34],
    ["Ceará", 34],
    ["CRB", 34],
    ["Goiás", 34],
    ["Operário PR", 34],
    ["Cuiabá", 33],
    ["Atlético-GO", 33],
    ["Botafogo SP", 33],
    ["Náutico", 32],
    ["São Bernardo", 32],
    ["Maringá", 31],
  ];
  const clean = (s) =>
    String(s ?? "")
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();
  const shield =
    '<svg viewBox="0 0 24 24" aria-hidden="true" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 2c3 2 6 3 9 3 0 7-3 13-9 17-6-4-9-10-9-17 3 0 6-1 9-3Z"/><path d="M12 7v10m-4-5h8"/></svg>';
  window.renderFootClubs = (app, ctx) => {
    const root = document.createElement("div");
    root.className = "fl-clubs";
    root.innerHTML =
      "<header>" +
      shield +
      '<h1>Times</h1><output aria-live="polite"></output></header><main><label class="fcl-search"><span aria-hidden="true">⚲</span><input type="search" placeholder="Buscar time…" aria-label="Buscar time"></label><div class="fcl-filters"><select aria-label="País e divisão"><option value="demo">🇧🇷 Brasil · Série B</option></select><select aria-label="Ordenar times"><option value="strength">Mais fortes</option><option value="az">Ordem alfabética</option></select></div><p class="fcl-note"></p><div class="fcl-legend"><span></span><span></span><span>Força</span></div><ul aria-label="Times disponíveis"></ul></main>';
    const [league, sorting] = root.querySelectorAll("select"),
      query = root.querySelector("input"),
      list = root.querySelector("ul"),
      legend = root.querySelector(".fcl-legend span:nth-child(2)"),
      count = root.querySelector("output"),
      note = root.querySelector(".fcl-note"),
      catalog = window.footCatalog ?? {};
    Object.keys(catalog)
      .sort((a, b) => a.localeCompare(b, "pt-BR"))
      .forEach((k) =>
        league.add(new Option(catalog[k][0] + " " + k + " · Catálogo", k)),
      );
    function draw() {
      const isDemo = league.value === "demo";
      const rows = (
        isDemo
          ? demo
          : catalog[league.value].slice(1).map((name) => [name, null])
      ).filter(([n]) => clean(n).includes(clean(query.value)));
      rows.sort(
        sorting.value === "az"
          ? (a, b) => a[0].localeCompare(b[0], "pt-BR")
          : (a, b) => (b[1] ?? -1) - (a[1] ?? -1),
      );
      list.replaceChildren();
      count.textContent =
        rows.length + (rows.length === 1 ? " time" : " times");
      legend.textContent = "Time (" + rows.length + ")";
      note.textContent = isDemo
        ? "Série B demonstrativa. Forças de exemplo, sem dados ao vivo."
        : "Catálogo demonstrativo, sem divisão ou força confirmadas.";
      for (const [name, power] of rows) {
        const row = document.createElement("li");
        row.innerHTML =
          '<span class="fcl-badge">' +
          shield +
          "</span><b></b><strong></strong>";
        if (window.footCrest)
          row
            .querySelector(".fcl-badge")
            .replaceChildren(window.footCrest(name, 26));
        row.querySelector("b").textContent = name;
        row.querySelector("strong").textContent = power ?? "—";
        if (clean(name) === clean(ctx.activeSave?.club)) {
          row.classList.add("fcl-current");
          const badge = document.createElement("span");
          badge.className = "fcl-my";
          badge.textContent = " ★";
          badge.setAttribute("aria-label", "Seu clube");
          row.querySelector("b").append(badge);
        }
        list.append(row);
      }
      if (!rows.length) {
        const item = document.createElement("li");
        item.className = "fcl-empty";
        item.textContent = "Nenhum time encontrado.";
        list.append(item);
      }
    }
    query.oninput = league.onchange = sorting.onchange = draw;
    draw();
    root.append(window.renderFootNav(ctx, "football"));
    app.replaceChildren(root);
  };
})();
