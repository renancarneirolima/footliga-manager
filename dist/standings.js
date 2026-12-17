(() => {
  const serieB = [
    "Ceará",
    "Sport",
    "Internacional",
    "Botafogo",
    "Goiás",
    "Atlético-GO",
    "Cuiabá",
    "Maringá",
    "Chapecoense",
    "Santa Cruz",
    "Botafogo SP",
    "Operário PR",
    "Náutico",
    "Inter de Limeira",
    "Remo",
  ];
  const tabs = [
    "Geral",
    "1º turno",
    "2º turno",
    "Em casa",
    "Fora",
    "Por rodada",
  ];
  window.renderFootStandings = (app, ctx) => {
    const page = document.createElement("section");
    page.className = "fst-page";
    app.replaceChildren(page);
    page.innerHTML =
      '<header><h1>CLASSIFICAÇÃO</h1><button type="button" data-info aria-expanded="false">ⓘ Info</button></header><p data-info-text hidden>Os números mostram o estado inicial de uma temporada de demonstração. Não há partidas simuladas.</p><div class="fst-selects"><label>Campeonato<select data-league><option>Brasil · Nacional</option></select></label><label>Divisão<select data-division><option>Série B</option><option>Série A</option></select></label></div><div class="fst-tabs" aria-label="Recorte da tabela"></div><p class="fst-caption">Amostra, não é tabela oficial.</p><div data-view></div>';
    const group = page.querySelector(".fst-tabs"),
      view = page.querySelector("[data-view]"),
      division = page.querySelector("[data-division]");
    let filter = "Geral";
    for (const name of tabs) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = name;
      btn.setAttribute("aria-pressed", String(name === filter));
      btn.onclick = () => {
        filter = name;
        [...group.children].forEach((b) =>
          b.setAttribute("aria-pressed", String(btn === b)),
        );
        draw();
      };
      group.append(btn);
    }
    function draw() {
      view.replaceChildren();
      if (filter === "Por rodada" || division.value !== "Série B") {
        const empty = document.createElement("p");
        empty.textContent =
          filter === "Por rodada"
            ? "Nenhuma partida agendada no protótipo."
            : "Não há dados de demonstração para esta divisão.";
        view.append(empty);
        return;
      }
      const table = document.createElement("table");
      table.setAttribute(
        "aria-label",
        "Classificação de demonstração · " + filter,
      );
      const header = table.createTHead().insertRow();
      for (const title of [
        "#",
        "TIME",
        "PG",
        "J",
        "V",
        "E",
        "D",
        "GP",
        "GC",
        "SG",
      ]) {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = title;
        header.append(th);
      }
      const body = table.createTBody();
      serieB.forEach((club, i) => {
        const tr = body.insertRow();
        if (club === ctx.activeSave?.club) tr.className = "fst-player";
        [i + 1, club, 0, 0, 0, 0, 0, 0, 0, 0].forEach((value, j) => {
          const td = tr.insertCell();
          if (j === 1 && window.footCrest) {
            const label = document.createElement("span");
            label.className = "fl-crest-label";
            label.append(window.footCrest(club, 19), value);
            td.append(label);
          } else td.textContent = value;
        });
      });
      view.append(table);
    }
    division.onchange = draw;
    draw();
    page.querySelector("[data-info]").onclick = (e) => {
      const note = page.querySelector("[data-info-text]");
      note.hidden = !note.hidden;
      e.currentTarget.setAttribute("aria-expanded", String(!note.hidden));
    };
    const nav = window.renderFootNav?.(ctx, "career");
    if (typeof nav === "string") page.insertAdjacentHTML("beforeend", nav);
    else if (nav?.nodeType) page.append(nav);
  };
})();
