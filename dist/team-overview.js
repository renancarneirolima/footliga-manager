(() => {
  window.renderFootTeamOverview = (app, ctx) => {
    const save = ctx.activeSave || {},
      demo = save.club === "Ceará";
    app.innerHTML =
      '<div class="fl-team-overview"><header><h1>Raio-X do time</h1><p class="ft-club"></p></header><section><h2>Próximos jogos</h2><div class="ft-fixtures"></div></section><section><h2>Força do elenco</h2><div class="ft-strength"></div></section><section><h2>Tabela e projeção</h2><p class="ft-table"></p></section><section><h2>Olheiro</h2><p class="ft-scout"></p><button type="button">Ver elenco</button></section></div>';
    const q = (s) => app.querySelector(".fl-team-overview " + s);
    q(".ft-club").textContent = save.club || "Nenhum clube selecionado";
    if (save.club && window.footCrest)
      q(".ft-club").prepend(window.footCrest(save.club, 24), " ");
    const fixtures = q(".ft-fixtures");
    const row = (title, subtitle, result) => {
      const el = document.createElement("article"),
        strong = document.createElement("strong"),
        small = document.createElement("small");
      strong.textContent = title;
      if (window.footCrest) strong.prepend(window.footCrest(title, 20), " ");
      small.textContent = subtitle;
      el.append(strong, small);
      if (result) {
        const bars = document.createElement("div");
        bars.className = "ft-outcome";
        bars.setAttribute(
          "aria-label",
          "Indicador ilustrativo, sem previsão real",
        );
        for (const n of result) {
          const i = document.createElement("i");
          i.style.flex = n;
          bars.append(i);
        }
        el.append(bars);
      }
      fixtures.append(el);
    };
    if (demo) {
      const p = document.createElement("p");
      p.textContent = "Calendário e indicadores ilustrativos";
      fixtures.append(p);
      for (const [team, date, bar] of [
        ["Iguatu", "10/01", [46, 22, 32]],
        ["Maranguape", "14/01", [55, 20, 25]],
        ["Ferroviário", "17/01", [40, 25, 35]],
      ])
        row(team, date + " · Estadual (amostra)", bar);
    }
    const local = Array.isArray(save.friendlies)
      ? [...save.friendlies]
          .filter((f) => f?.opponent && f?.date)
          .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      : [];
    for (const f of local)
      row(
        f.opponent,
        String(f.date).slice(8, 10) +
          "/" +
          String(f.date).slice(5, 7) +
          " · Amistoso · " +
          (f.home ? "Em casa" : "Fora"),
      );
    if (!fixtures.childElementCount)
      fixtures.textContent = "Nenhum jogo na agenda deste save.";
    q(".ft-strength").innerHTML = demo
      ? '<div class="ft-stats"><p>Defesa <strong>38</strong></p><p>Meio <strong>39</strong></p><p>Ataque <strong>39</strong></p></div><p>Exemplo: a defesa é o setor mais fraco.</p>'
      : "Dados detalhados indisponíveis para este clube.";
    q(".ft-table").textContent = demo
      ? "5º lugar · 56 pontos (cenário ilustrativo)"
      : "Sem classificação ou projeção neste save.";
    q(".ft-scout").textContent = demo
      ? "Prioridade de observação: zagueiros e laterais, para reforçar a defesa."
      : "Consulte o elenco para avaliar onde reforçar.";
    q("button").onclick = () => ctx.go("playerSearch");
    const nav = window.renderFootNav?.(ctx, "football");
    if (nav instanceof Node) app.append(nav);
    else if (typeof nav === "string") app.insertAdjacentHTML("beforeend", nav);
  };
})();
