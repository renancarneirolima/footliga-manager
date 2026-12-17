(() => {
  const names = [
    "Adeli Mara Monte…",
    "Alex Gomes Stef…",
    "Allan Ricardo Frei…",
    "Ana Caroline D El…",
    "Anderson Daronco",
    "Andre Ricardo M…",
    "Andressa Hartma…",
    "Braulio da Silva M…",
    "Breno Vieira Souza",
    "Bruno Arleu de Ar…",
    "Bruno Mota Corr…",
    "Bruno Rezende d…",
  ];
  const presidents = [
    ["Finn van Maas", "Ajax", "🇳🇱", "Holanda", "Eredivisie", "Exigente", 2, 4],
    [
      "Bernard Reed",
      "Arsenal",
      "🏴",
      "Inglaterra",
      "Premier League",
      "Exigente",
      1,
      3,
    ],
    [
      "Aleix Bermúdez",
      "Atlético de Madrid",
      "🇪🇸",
      "Espanha",
      "La Liga",
      "Esquentado",
      1,
      3,
    ],
    [
      "Gustavo Negrão",
      "Atlético–MG",
      "🇧🇷",
      "Brasil",
      "Campeonato Brasileiro",
      "Exigente",
      3,
      5,
    ],
    [
      "Emilio Puyol Román",
      "Barcelona",
      "🇪🇸",
      "Espanha",
      "La Liga",
      "Exigente",
      1,
      3,
    ],
    [
      "Florian Scholz",
      "Bayer Leverkusen",
      "🇩🇪",
      "Alemanha",
      "Bundesliga",
      "Exigente",
      1,
      5,
    ],
  ];
  const clean = (s) =>
    s
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();
  window.renderFootReferees = (app, ctx) => {
    const view = window.footWorld(app, ctx, "Ranking de árbitros", "◔");
    view.innerHTML =
      '<div class="fwo"><div class="fwo-filters"><select aria-label="País"><option>🇧🇷 Brasil</option>' +
      Object.keys(window.footCatalog ?? {})
        .filter((x) => x !== "Brasil")
        .map((x) => "<option>" + x + "</option>")
        .join("") +
      '</select><select aria-label="Ordenação"><option>Mais jogos</option><option>Nome (A–Z)</option></select></div><p class="fwo-note">Amostra do início da temporada. Não são estatísticas reais.</p><table><thead><tr><th scope="col">#</th><th scope="col">Árbitro</th><th scope="col" aria-label="Jogos">J</th><th scope="col" aria-label="Amarelos"><i class="fwo-card"></i></th><th scope="col" aria-label="Vermelhos"><i class="fwo-card red"></i></th><th scope="col">Média</th></tr></thead><tbody></tbody></table></div>';
    const [country, sort] = view.querySelectorAll("select"),
      body = view.querySelector("tbody");
    function draw() {
      const roster = country.selectedIndex === 0 ? [...names] : [];
      if (sort.selectedIndex)
        roster.sort((a, b) => a.localeCompare(b, "pt-BR"));
      body.innerHTML =
        roster
          .map(
            (name, i) =>
              "<tr><td>" +
              (i + 1) +
              '</td><th scope="row"><span class="fwo-profile" aria-hidden="true">♟</span>' +
              name +
              "</th><td>0</td><td>0</td><td>0</td><td>—</td></tr>",
          )
          .join("") ||
        '<tr><td colspan="6">Nenhum árbitro de exemplo para este país.</td></tr>';
    }
    country.onchange = sort.onchange = draw;
    draw();
  };
  window.renderFootPresidents = (app, ctx) => {
    const view = window.footWorld(app, ctx, "Presidentes", "▣");
    let old = false;
    view.innerHTML =
      '<div class="fwo"><div class="fwo-tabs" role="group" aria-label="Mandatos"><button type="button">Atuais</button><button type="button">Anteriores</button></div><p class="fwo-note">Presidentes fictícios, vinculados a clubes reais apenas nesta amostra.</p><div class="fwo-controls"><input type="search" placeholder="Buscar presidente ou clube" aria-label="Buscar presidente ou clube"><div class="fwo-filters"><select aria-label="País do clube"><option value="">Todos os países</option></select><select aria-label="Ordenação"><option>Maior clube · ordem de exemplo</option><option>Presidente (A–Z)</option><option>Clube (A–Z)</option></select></div></div><ul class="fwo-pres" aria-live="polite"></ul></div>';
    const [country, sort] = view.querySelectorAll("select"),
      search = view.querySelector("input"),
      list = view.querySelector("ul"),
      buttons = [...view.querySelectorAll("button")];
    [...new Set(presidents.map((p) => p[3]))]
      .sort((a, b) => a.localeCompare(b, "pt-BR"))
      .forEach((c) => country.add(new Option(c, c)));
    function draw() {
      buttons.forEach((b, i) =>
        b.setAttribute("aria-pressed", String(Number(old) === i)),
      );
      view.querySelector(".fwo-controls").hidden = old;
      const rows = old
        ? []
        : presidents.filter(
            (p) =>
              (!country.value || p[3] === country.value) &&
              clean(p[0] + " " + p[1]).includes(clean(search.value)),
          );
      if (sort.selectedIndex)
        rows.sort((a, b) =>
          a[sort.selectedIndex - 1].localeCompare(
            b[sort.selectedIndex - 1],
            "pt-BR",
          ),
        );
      list.innerHTML =
        rows
          .map(
            ([n, t, flag, c, l, s, y, len]) =>
              '<li><span class="fwo-profile" aria-hidden="true">♟</span><div><b>' +
              n +
              "</b><span>" +
              t +
              "</span><small>" +
              flag +
              " " +
              c +
              " · " +
              l +
              "</small></div><div><b>" +
              s +
              "</b><small>Temporada " +
              y +
              " de " +
              len +
              "</small></div></li>",
          )
          .join("") ||
        '<li class="fwo-empty">' +
          (old
            ? "Nenhum mandato anterior registrado no protótipo."
            : "Nenhum presidente encontrado.") +
          "</li>";
    }
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          old = Boolean(i);
          draw();
        }),
    );
    country.onchange = sort.onchange = search.oninput = draw;
    draw();
  };
})();
