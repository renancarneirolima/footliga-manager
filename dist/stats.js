window.renderFootStats = (app, ctx) => {
  const rows = /cear[aá]/i.test(ctx.activeSave?.club || "")
    ? [
        ["Bryan Borges", "LD", 30, 31],
        ["Éder", "ZD", 31, 38],
        ["Giovanni Pavani", "VOL", 29, 37],
        ["João Gabriel", "VOL", 20, 30],
        ["Júlio César", "ZD", 22, 30],
        ["Kauã", "PD", 20, 31],
        ["Lucas Marques", "VOL", 31, 31],
        ["Lucas Mugni", "MC", 34, 39],
        ["Lucca", "ATA", 23, 37],
        ["Luiz Otávio", "ZD", 38, 30],
      ]
    : [];
  const filters = {
    Todos: null,
    Goleiro: ["GOL"],
    Defesa: ["LD", "ZD"],
    "Meio-campo": ["VOL", "MC"],
    Ataque: ["PD", "ATA"],
  };
  const portrait = (name) =>
    "portraits/" +
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-") +
    ".webp";
  const columns = ["Jogador", "J", "G", "A", "CA", "CV", "MIN", "NT", "FOR"];
  const labels = [
    "Jogador",
    "Jogos",
    "Gols",
    "Assistências",
    "Cartões amarelos",
    "Cartões vermelhos",
    "Minutos",
    "Nota",
    "Força",
  ];
  let filter = "Todos",
    sort = 1,
    dir = 1,
    competition = "Todas as competições";
  function draw() {
    const dataset = rows
      .filter((r) => !filters[filter] || filters[filter].includes(r[1]))
      .map(([name, pos, age, force]) => [
        name,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        force,
        pos,
        age,
      ]);
    const comparator = (a, b) =>
      typeof a[sort] === "string"
        ? a[sort].localeCompare(b[sort], "pt-BR")
        : a[sort] - b[sort];
    dataset.sort((a, b) => dir * comparator(a, b));
    app.innerHTML =
      '<section class="fst-screen"><div class="fst-wrap"><h1><span aria-hidden="true">▤</span> Estatísticas do elenco</h1><p class="fst-tip">Números de cada jogador pelo clube na temporada. Escolha a coluna para ordenar.</p><div class="fst-controls"><label>Temporada <select aria-label="Temporada"><option>2027</option></select></label><label>Competição <select data-competition>' +
      ["Todas as competições", "Campeonato Cearense", "Série B", "Amistosos"]
        .map(
          (v) =>
            "<option" +
            (v === competition ? " selected" : "") +
            ">" +
            v +
            "</option>",
        )
        .join("") +
      '</select></label></div><div class="fst-tabs" role="group" aria-label="Posição">' +
      Object.keys(filters)
        .map(
          (v) =>
            '<button data-filter="' +
            v +
            '" aria-pressed="' +
            (v === filter) +
            '">' +
            v +
            "</button>",
        )
        .join("") +
      '</div><div class="fst-scroll" tabindex="0" role="region" aria-label="Tabela de estatísticas"><table><thead><tr>' +
      columns
        .map(
          (c, i) =>
            '<th scope="col" aria-sort="' +
            (i === sort ? (dir === 1 ? "ascending" : "descending") : "none") +
            '"><button data-sort="' +
            i +
            '" title="' +
            labels[i] +
            '">' +
            c +
            (i === sort ? (dir === 1 ? " ↑" : " ↓") : "") +
            "</button></th>",
        )
        .join("") +
      "</tr></thead><tbody>" +
      (dataset.length
        ? dataset
            .map(
              (r) =>
                '<tr><th scope="row">' +
                (ctx.prefs?.photos !== false
                  ? '<img class="fst-face" alt="" src="' + portrait(r[0]) + '">'
                  : "") +
                "<strong>" +
                r[0] +
                "</strong><small>" +
                r[9] +
                " · " +
                r[10] +
                " anos</small></th>" +
                r
                  .slice(1, 9)
                  .map(
                    (v, i) =>
                      "<td" +
                      (i === 7 ? ' class="fst-force"' : "") +
                      ">" +
                      (i === 6 && !v ? "–" : v) +
                      "</td>",
                  )
                  .join("") +
                "</tr>",
            )
            .join("")
        : '<tr><td colspan="9" class="fst-empty">Nenhum jogador disponível nesta seleção.</td></tr>') +
      "</tbody></table></div></div></section>";
    const root = app.querySelector(".fst-screen");
    const nav = window.renderFootNav?.(ctx, "football");
    if (nav && typeof nav === "object") root.append(nav);
    root.querySelectorAll("[data-filter],[data-sort]").forEach(
      (b) =>
        (b.onclick = () => {
          const q = b.hasAttribute("data-filter") ? "data-filter" : "data-sort";
          const v = b.getAttribute(q);
          if (q === "data-filter") filter = v;
          else {
            dir = sort === Number(v) ? -dir : 1;
            sort = Number(v);
          }
          draw();
          app.querySelector("[" + q + '="' + v + '"]').focus();
        }),
    );
    root.querySelector("[data-competition]").onchange = (e) => {
      competition = e.target.value;
      draw();
      app.querySelector("[data-competition]").focus();
    };
  }
  draw();
};
