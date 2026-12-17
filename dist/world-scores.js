(() => {
  const clubs = [
    ["Flamengo", "Brasil"],
    ["Liverpool", "Inglaterra"],
    ["Manchester City", "Inglaterra"],
    ["Arsenal", "Inglaterra"],
    ["Chelsea", "Inglaterra"],
    ["Borussia Dortmund", "Alemanha"],
    ["Manchester United", "Inglaterra"],
    ["Barcelona", "Espanha"],
    ["Inter de Milão", "Itália"],
  ];
  const players = [
    ["Sávio", "Brasil"],
    ["Vina", "Brasil"],
    ["Rafael Ramos", "Portugal"],
    ["Stanley Boateng", "Gana"],
  ];
  const select = (label, values) =>
    "<label>" +
    label +
    "<select>" +
    values.map((x) => "<option>" + x + "</option>").join("") +
    "</select></label>";
  const clean = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  window.renderFootShirts = (app, ctx) => {
    const view = window.footWorld(app, ctx, "Ranking de camisas", "👕");
    const el = document.createElement("section");
    el.className = "fws";
    view.append(el);
    el.innerHTML =
      '<div class="fws-tabs"><button aria-pressed="true">Clubes</button><button aria-pressed="false">Jogadores</button></div><div class="fws-controls"><label>Nome<input type="search" placeholder="Buscar por nome"></label>' +
      select(
        "País",
        [
          "Todos os países",
          ...new Set([...clubs, ...players].map((r) => r[1])),
        ].sort((a, b) =>
          a === "Todos os países"
            ? -1
            : b === "Todos os países"
              ? 1
              : a.localeCompare(b, "pt-BR"),
        ),
      ) +
      select("Período", ["Na temporada", "No mês"]) +
      "</div><p>Amostra do jogo. As vendas ainda não são simuladas.</p><ul></ul>";
    const list = el.querySelector("ul"),
      search = el.querySelector("input"),
      [country, period] = el.querySelectorAll("select"),
      buttons = [...el.querySelectorAll("button")];
    let tab = 0;
    function draw() {
      list.replaceChildren();
      const rows = (tab ? players : clubs).filter(
        ([name, c]) =>
          clean(name).includes(clean(search.value)) &&
          (!country.selectedIndex || country.value === c),
      );
      for (const [name, c] of rows) {
        const li = document.createElement("li"),
          nameEl = document.createElement("strong"),
          caption = document.createElement("small"),
          stat = document.createElement("span");
        nameEl.textContent = name;
        caption.textContent = c;
        stat.textContent =
          "0 vendas " + (period.selectedIndex ? "no mês" : "na temporada");
        li.append(nameEl, caption, stat);
        list.append(li);
      }
      if (!rows.length) {
        const li = document.createElement("li");
        li.textContent = "Nenhum resultado para esses filtros.";
        list.append(li);
      }
    }
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          tab = i;
          buttons.forEach((x) =>
            x.setAttribute("aria-pressed", String(x === b)),
          );
          draw();
        }),
    );
    search.oninput = draw;
    country.onchange = period.onchange = draw;
    draw();
  };
  window.renderFootTopScorers = (app, ctx) => {
    const view = window.footWorld(app, ctx, "Ranking de jogadores", "⚽");
    const el = document.createElement("section");
    el.className = "fws";
    view.append(el);
    el.innerHTML =
      '<div class="fws-controls">' +
      select("Competição", [
        "Campeonato Brasileiro",
        "Copa do Brasil",
        "Libertadores",
      ]) +
      select("Divisão", ["Série B", "Série A", "Série C"]) +
      select("Temporada", ["2027"]) +
      select("Estatística", [
        "Gols",
        "Assistências",
        "Jogos",
        "Nota média",
        "Cartões amarelos",
        "Cartões vermelhos",
      ]) +
      '</div><table><caption>Artilharia</caption><thead><tr><th scope="col">#</th><th scope="col">Jogador</th><th scope="col">Clube</th><th scope="col" data-metric>Gols</th></tr></thead><tbody><tr><td colspan="4" data-empty>Nenhuma estatística registrada nesta temporada.</td></tr></tbody></table><p>As estatísticas não são simuladas nesta versão.</p>';
    const [comp, division, , metric] = el.querySelectorAll("select");
    function draw() {
      division.disabled = comp.selectedIndex !== 0;
      el.querySelector("[data-metric]").textContent = metric.value;
      el.querySelector("[data-empty]").textContent =
        "Sem registros de " +
        metric.value.toLowerCase() +
        " para esta seleção.";
    }
    comp.onchange = division.onchange = metric.onchange = draw;
    draw();
  };
})();
