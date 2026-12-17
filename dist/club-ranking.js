(() => {
  const clubs = [
    ["07 Vestur", "Ilhas Faroe"],
    ["1. FC Bocholt", "Alemanha"],
    ["1. FC Lokomotive Leipzig", "Alemanha"],
    ["1. FC Saarbrücken", "Alemanha"],
    ["1. FC Schweinfurt 05", "Alemanha"],
    ["1.º Maio Funchal", "Portugal"],
    ["1º de Maio", "Brasil"],
    ["12 Bingölspor", "Turquia"],
    ["12 de Junio", "Paraguai"],
    ["1461 Trabzon", "Turquia"],
    ["1860 München", "Alemanha"],
    ["1º de Agosto", "Angola"],
  ];
  const icon =
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="1.55" stroke-linejoin="round"><path d="M2 22V9h6v13m0 0V4h7v18m0 0V12h7v10Zm-13 0h6"/></svg>';
  window.renderFootClubRanking = (app, ctx) => {
    const root = document.createElement("div");
    root.className = "fl-club-ranking";
    let mode = 1;
    root.innerHTML =
      "<header>" +
      icon +
      '<h1>Ranking de clubes</h1></header><main><div class="fcr-switch" role="group" aria-label="Tipo de ranking"><button type="button">▥ Colocação</button><button type="button">▥ Pontos corridos</button><button type="button">☆ Reputação</button></div><select aria-label="País do ranking"><option value="">◎ Internacional</option></select><p class="fcr-note" aria-live="polite"></p><div class="fcr-head"><span>#</span><span>Time</span><span>Pontos (jogos, gols sofridos)</span></div><ol aria-label="Ranking demonstrativo"></ol></main>';
    const select = root.querySelector("select"),
      list = root.querySelector("ol"),
      label = root.querySelector(".fcr-note"),
      head = root.querySelector(".fcr-head"),
      buttons = [...root.querySelectorAll("button")];
    [...new Set(clubs.map(([, c]) => c))]
      .sort((a, b) => a.localeCompare(b, "pt-BR"))
      .forEach((c) => select.add(new Option(c, c)));
    function draw() {
      const rows = clubs.filter(([, c]) => !select.value || c === select.value);
      buttons.forEach((b, i) =>
        b.setAttribute("aria-pressed", String(i === mode)),
      );
      head.hidden = mode !== 1;
      list.replaceChildren();
      label.textContent =
        mode === 1
          ? "Amostra · " +
            rows.length +
            " clubes · Início da temporada, sem partidas."
          : mode === 0
            ? "Não há colocações calculadas. Nenhuma partida foi simulada."
            : "O protótipo não calcula reputação de clubes.";
      if (mode !== 1) return;
      rows.forEach(([name, country], i) => {
        const row = document.createElement("li");
        row.innerHTML =
          '<span class="fcr-index">' +
          (i + 1) +
          '</span><span class="fcr-badge" aria-hidden="true">⬡</span><div><b></b><small></small></div><div class="fcr-points"><b>0</b><small>0 jogos, 0 GC</small></div>';
        if (window.footCrest)
          row
            .querySelector(".fcr-badge")
            .replaceChildren(window.footCrest(name, 24));
        row.querySelector("b").textContent = name;
        row.querySelector("small").textContent = country;
        list.append(row);
      });
    }
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          mode = i;
          draw();
        }),
    );
    select.onchange = draw;
    draw();
    root.append(window.renderFootNav(ctx, "world"));
    app.replaceChildren(root);
  };
})();
