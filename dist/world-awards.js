(() => {
  const w = (app, ctx, title, icon) => window.footWorld(app, ctx, title, icon);
  const empty = (view, ...args) => view.append(window.footWorldEmpty(...args));
  function node(tag, text, cls) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  function selector(label, choices) {
    const wrap = node("label", label, "fwa-select"),
      select = document.createElement("select");
    for (const [value, title] of choices) select.add(new Option(title, value));
    wrap.append(select);
    return [wrap, select];
  }
  window.renderFootAwards = (app, ctx) => {
    const view = w(app, ctx, "Prêmios", "★"),
      year = Number(ctx.activeSave?.season) || 2027;
    const [control, select] = selector("Temporada", [
      [year, year + " (em andamento)"],
      [year - 1, year - 1],
    ]);
    const results = document.createElement("div");
    const draw = () => {
      results.replaceChildren();
      empty(
        results,
        "★",
        Number(select.value) === year
          ? "Os prêmios aparecem depois das primeiras rodadas."
          : "Nenhum prêmio registrado em " + select.value + ".",
      );
    };
    select.onchange = draw;
    view.append(control, results);
    draw();
  };
  window.renderFootQualified = (app, ctx) => {
    const view = w(app, ctx, "Classificados", "✓"),
      countries = Array.isArray(ctx.activeSave?.countries)
        ? ctx.activeSave.countries
        : [],
      list = countries.length ? [...new Set(countries)] : ["Brasil"];
    const [countryBlock, country] = selector(
      "País",
      list.map((x) => [x, x]),
    );
    if (list.includes("Brasil")) country.value = "Brasil";
    const [compBlock, comp] = selector("Competição", [
      ["liga", "Campeonato nacional"],
      ["copa", "Copa nacional"],
    ]);
    const info = node("details", "", "fwa-info");
    info.append(
      node("summary", "ⓘ Info"),
      node(
        "p",
        "A zona de classificação é provisória e muda com a tabela. O quadro do Brasil é apenas um exemplo, não são resultados do save.",
      ),
    );
    const filters = node("div", "", "fwa-grid"),
      results = document.createElement("div");
    filters.append(countryBlock, compBlock);
    function draw() {
      results.replaceChildren();
      if (country.value === "Brasil" && comp.value === "liga") {
        const box = node("section", "", "fwa-example");
        box.append(
          node("h2", "Zona de classificação · exemplo"),
          node("p", "Campeonato de 38 rodadas (cenário ilustrativo)"),
          node("div", "Ceará · Na zona provisória", "fwa-row"),
          node("div", "Sport · Na zona provisória", "fwa-row"),
        );
        results.append(box);
      } else
        empty(
          results,
          "✓",
          "Nenhuma classificação registrada",
          "Ainda não há classificados para esta competição neste save.",
        );
    }
    country.onchange = comp.onchange = draw;
    view.previousElementSibling.append(info);
    view.append(filters, results);
    draw();
  };
  window.renderFootPlayerRankings = (app, ctx) => {
    const view = w(app, ctx, "Rankings de jogadores", "≡"),
      group = node("div", "", "fwa-tabs"),
      results = document.createElement("div"),
      labels = ["Títulos", "Temporada", "Carreira"],
      messages = [
        "Nenhum título registrado.",
        "Nenhuma estatística da temporada registrada.",
        "Nenhuma estatística de carreira registrada.",
      ];
    const tabs = labels.map((label, i) => {
      const b = node("button", label);
      b.type = "button";
      b.onclick = () => draw(i);
      group.append(b);
      return b;
    });
    function draw(i) {
      tabs.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
      results.replaceChildren();
      empty(results, "≡", "Ranking indisponível", messages[i]);
    }
    view.append(group, results);
    draw(0);
  };
  window.renderFootTeamOfRound = (app, ctx) => {
    const view = w(app, ctx, "Time da rodada", "▦");
    empty(
      view,
      "☆",
      "O time da rodada aparece depois do primeiro jogo da sua divisão.",
    );
  };
})();
