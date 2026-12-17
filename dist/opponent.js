(() => {
  window.renderFootOpponent = (app, ctx) => {
    const page = document.createElement("section");
    page.className = "fop";
    app.replaceChildren(page);
    const club = String(ctx.activeSave?.club ?? ""),
      demo = club === "Ceará";
    page.innerHTML =
      '<header><button data-back aria-label="Voltar para a partida">←</button><h1>DOSSIÊ DO ADVERSÁRIO</h1></header><p>Prévia de demonstração · sem análise esportiva real</p><div data-content></div><section><h2>Últimos jogos</h2><p>Sem resultados registrados.</p></section><section><h2>Confrontos diretos</h2><p>Sem confrontos registrados.</p></section><button data-draw>Sorteio de campeonatos</button>';
    const output = page.querySelector("[data-content]");
    if (demo) {
      output.innerHTML =
        '<section><div class="fop-match"><div data-club="Ceará">Ceará</div><span>×</span><div data-club="Iguatu">Iguatu</div></div><p><strong class="fop-chip">Favorito: Ceará</strong> <small>Cenário de exemplo</small></p></section><section><h2>Força por setor</h2><div data-sectors></div></section><section><h2>Análise tática</h2><p>4–4–2 ofensivo · Contra-ataque</p><p><strong>Destaques de demonstração:</strong> Zé Rafael, Talisson Calcinha, Thalison e Klalvert.</p><h3>Relatório</h3><p>No cenário de exemplo, o adversário explora transições rápidas. Reforce a cobertura antes de avançar com os laterais.</p><h3>Projeção da escalação</h3><div class="fop-pitch" aria-label="Posições ilustrativas, sem escalação real"></div></section>';
      for (const node of output.querySelectorAll("[data-club]")) {
        const crest = window.footCrest?.(node.dataset.club);
        if (crest?.nodeType) node.prepend(crest);
      }
      const sector = output.querySelector("[data-sectors]");
      for (const [label, a, b] of [
        ["Goleiro", 38, 18],
        ["Defesa", 39, 20],
        ["Meio-campo", 39, 15],
        ["Ataque", 38, 18],
      ]) {
        const row = document.createElement("div");
        row.className = "fop-sector";
        row.innerHTML =
          "<span>" +
          label +
          '</span><div><meter min="0" max="40" value="' +
          a +
          '" aria-label="Ceará: ' +
          label +
          '"></meter><b>' +
          a +
          '</b></div><div><meter min="0" max="40" value="' +
          b +
          '" aria-label="Iguatu: ' +
          label +
          '"></meter><b>' +
          b +
          "</b></div>";
        sector.append(row);
      }
      for (const markers of [
        ["ATA 1", "ATA 2"],
        ["ME 1", "MC 1", "MC 2", "MD 1"],
        ["LE 1", "ZAG 1", "ZAG 2", "LD 1"],
        ["GOL 1"],
      ]) {
        const line = document.createElement("div");
        for (const marker of markers) {
          const p = document.createElement("span");
          p.textContent = marker;
          line.append(p);
        }
        output.querySelector(".fop-pitch").append(line);
      }
    } else {
      const blank = document.createElement("p");
      blank.textContent =
        "Nenhum relatório de adversário disponível para " +
        (club || "esta carreira") +
        ".";
      output.append(blank);
    }
    page.querySelector("[data-back]").onclick = () => ctx.go("match");
    const draw = page.querySelector("[data-draw]");
    draw.disabled = typeof window.openFootCompetitionDraw !== "function";
    draw.onclick = () => window.openFootCompetitionDraw?.(ctx);
    const nav = window.renderFootNav?.(ctx, "play");
    if (typeof nav === "string") page.insertAdjacentHTML("beforeend", nav);
    else if (nav?.nodeType) page.append(nav);
  };
})();
