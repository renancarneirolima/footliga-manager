window.renderFootCoachRanking = (app, ctx) => {
  const view = window.footWorld(app, ctx, "Ranking de técnicos", "♜");
  const rows = [
    ["A. Anishchenko", "Metalist", "Ucrânia"],
    ["A. Basov", "Jelgava", "Letônia"],
    ["A. Dyer", "Briton", "Inglaterra"],
    ["A. Fiorucci", "Kaerjeng", "Luxemburgo"],
    ["A. Laktionov", "Rodina", "Rússia"],
  ];
  view.innerHTML =
    '<div class="fc-panel"><div class="fc-tabs" role="group" aria-label="Ranking">' +
    ["Técnicos do jogo", "Jogadores reais", "Ligas online", "Países"]
      .map(
        (v, i) =>
          '<button data-tab="' +
          i +
          '" aria-pressed="' +
          !i +
          '">' +
          v +
          "</button>",
      )
      .join("") +
    '</div><div class="fc-tools"><label>País<select data-country><option value="">Internacional</option>' +
    rows.map((r) => "<option>" + r[2] + "</option>").join("") +
    '</select></label><label>Pesquisar<input data-search type="search" placeholder="Nome do técnico"></label><label class="fc-check"><input data-free type="checkbox"> Sem clube</label></div><p class="fc-note">Amostra ilustrativa · sem classificação oficial</p><div data-rows></div></div>';
  const tabs = view.querySelectorAll("[data-tab]"),
    country = view.querySelector("[data-country]"),
    search = view.querySelector("[data-search]"),
    free = view.querySelector("[data-free]"),
    out = view.querySelector("[data-rows]");
  let tab = 0;
  const norm = (x) =>
    x
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  function update() {
    tabs.forEach((b, i) => b.setAttribute("aria-pressed", i === tab));
    const r = rows.filter(
      (x) =>
        (!country.value || x[2] === country.value) &&
        norm(x[0]).includes(norm(search.value.trim())) &&
        (!free.checked || !x[1]),
    );
    out.innerHTML =
      tab === 1 || tab === 2
        ? '<div class="fc-empty">Sem conexão com o ranking online nesta prévia.</div>'
        : !r.length
          ? '<div class="fc-empty">Nenhum resultado encontrado.</div>'
          : tab === 0
            ? '<div class="fc-table"><div class="fc-row fc-heading"><span>Técnico / Clube</span><span>J</span><span>V</span><span>E</span><span>D</span></div>' +
              r
                .map(
                  (x) =>
                    '<div class="fc-row"><div><b>' +
                    x[0] +
                    "</b><small>" +
                    x[1] +
                    " · " +
                    x[2] +
                    "</small></div><span>0</span><span>0</span><span>0</span><span>0</span></div>",
                )
                .join("") +
              "</div>"
            : '<div class="fc-table">' +
              r
                .map(
                  (x) =>
                    '<div class="fc-summary"><b>' +
                    x[tab === 2 ? 1 : 2] +
                    "</b><small>" +
                    (tab === 2 ? "Clube da amostra" : "País da amostra") +
                    "</small></div>",
                )
                .join("") +
              "</div>";
  }
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        tab = i;
        update();
      }),
  );
  country.onchange = update;
  search.oninput = update;
  free.onchange = update;
  update();
};
window.renderFootCoachChanges = (app, ctx) => {
  const view = window.footWorld(app, ctx, "Dança dos técnicos", "↔");
  view.innerHTML =
    '<div class="fc-panel"><div class="fc-tabs" role="group" aria-label="Movimentações">' +
    ["Minha liga", "Todas as divisões", "Mundo", "Seleções"]
      .map((v, i) => '<button aria-pressed="' + !i + '">' + v + "</button>")
      .join("") +
    '</div><div class="fc-empty fc-big" aria-live="polite"><span aria-hidden="true">↔</span><small>Nenhum técnico foi demitido ainda. As trocas de comando dos clubes do seu país aparecem aqui.</small></div></div>';
  const buttons = view.querySelectorAll("button"),
    message = view.querySelector(".fc-big small");
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        buttons.forEach((v, j) => v.setAttribute("aria-pressed", i === j));
        message.textContent = [
          "Nenhum técnico foi demitido ainda. As trocas de comando dos clubes do seu país aparecem aqui.",
          "Sem trocas registradas nas divisões.",
          "Sem trocas registradas no mundo.",
          "Sem trocas registradas entre seleções.",
        ][i];
      }),
  );
};
