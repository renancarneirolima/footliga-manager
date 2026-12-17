window.renderFootYearChampions = function (app, ctx) {
  const b = window.footWorld(app, ctx, "Campeões do ano", "🏆");
  b.innerHTML =
    '<section class="wt"><article><h2>Mundial de Clubes</h2><p>Edição de exemplo · 2027 · Demo</p></article><div class="wt-tabs"><button>Por temporada</button><button>Últimos campeões</button><button>Ranking de títulos</button></div><div class="wt-filters"><label>Ano<select><option>2027</option><option>2026</option><option>2025</option></select></label><label>Tipo<select><option>Todos</option><option>Clubes</option><option>Seleções</option></select></label><label>Região<select><option>Todas</option><option>Mundial</option><option>Ásia</option><option>América do Sul</option></select></label><label>País<select><option>Todos</option><option>Brasil</option><option>Indonésia</option></select></label><label>Buscar<input type="search" placeholder="Nome da competição"></label></div><p class="wt-summary" aria-live="polite"></p><div class="wt-results"></div></section>';
  const q = (s) => b.querySelector(s),
    [year, type, region, country] = b.querySelectorAll("select"),
    search = q("input"),
    tabs = [...b.querySelectorAll("button")];
  let current = 0;
  const rows = [
    ["Mundial de Clubes", "Clubes", "Mundial", ""],
    ["ASEAN Club Championship", "Clubes", "Ásia", "Indonésia"],
    ["Copa do Brasil", "Clubes", "América do Sul", "Brasil"],
    ["Copa do Mundo", "Seleções", "Mundial", ""],
  ];
  function clean(s) {
    return s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }
  function render() {
    tabs.forEach((t, i) =>
      t.setAttribute("aria-pressed", String(i === current)),
    );
    const selected = rows.filter(
      (r) =>
        (!type.selectedIndex || r[1] === type.value) &&
        (!region.selectedIndex || r[2] === region.value) &&
        (!country.selectedIndex || r[3] === country.value) &&
        clean(r[0]).includes(clean(search.value.trim())),
    );
    q(".wt-summary").textContent =
      year.value +
      " · " +
      selected.length +
      " competições no recorte · 0 decididas";
    const results = q(".wt-results");
    results.replaceChildren();
    if (current || !selected.length) {
      results.append(
        window.footWorldEmpty(
          "🏆",
          current
            ? "Sem resultados registrados"
            : "Nenhuma competição no filtro",
          "Este recorte demonstrativo não inclui resultados.",
        ),
      );
      return;
    }
    selected.forEach((r) => {
      const item = document.createElement("article");
      const h = document.createElement("h3");
      h.textContent = r[0];
      const p = document.createElement("p");
      p.textContent = r[2] + " · Sem campeão registrado";
      item.append(h, p);
      results.append(item);
    });
  }
  tabs.forEach(
    (t, i) =>
      (t.onclick = () => {
        current = i;
        render();
      }),
  );
  [year, type, region, country, search].forEach((f) =>
    f.addEventListener("input", render),
  );
  render();
};
window.renderFootWorldRecords = function (app, ctx) {
  const b = window.footWorld(app, ctx, "Recordes do mundo", "◈");
  b.innerHTML =
    '<section class="wt"><h2>Recordes</h2><div class="wt-empty"></div><h2>Top 10</h2><div class="wt-tabs wt-top"><button>Goleadas</button><button>Gols no ano</button><button>Transferências</button></div><div class="wt-top-results"></div><h2>Campeões por década</h2><div class="wt-decades"></div><h2>Artilheiros de todos os tempos</h2><div class="wt-tabs wt-goals"><button>Com amistosos</button><button>Só oficiais</button></div><p class="wt-note">Valores exibidos na referência ao fim de 2025, sem atualização nem auditoria histórica.</p><ol></ol></section>';
  const q = (s) => b.querySelector(s);
  q(".wt-empty").append(
    window.footWorldEmpty(
      "◈",
      "Nenhum recorde registrado",
      "Os recordes aparecem conforme os resultados forem registrados.",
    ),
  );
  q(".wt-decades").append(
    window.footWorldEmpty(
      "🏆",
      "Nenhum campeão registrado",
      "Ainda não há resultados por década neste recorte.",
    ),
  );
  const top = [...b.querySelectorAll(".wt-top button")],
    goals = [...b.querySelectorAll(".wt-goals button")];
  function setTop(i) {
    top.forEach((t, k) => t.setAttribute("aria-pressed", String(i === k)));
    q(".wt-top-results").replaceChildren(
      window.footWorldEmpty(
        "◈",
        top[i].textContent,
        "Nenhum registro nesta categoria.",
      ),
    );
  }
  function setGoals(i) {
    goals.forEach((t, k) => t.setAttribute("aria-pressed", String(i === k)));
    const base = [
      ["Pelé", 1281, 767],
      ["Romário", 1000, 772],
      ["Cristiano Ronaldo", 957, 957],
      ["Lionel Messi", 896, 896],
      ["Josef Bican", 805, 805],
      ["Ferenc Puskás", 746, 746],
      ["Robert Lewandowski", 736, 736],
      ["Gerd Müller", 735, 735],
    ];
    const list = q("ol");
    list.replaceChildren();
    base
      .sort((a, c) => c[i + 1] - a[i + 1])
      .forEach((row) => {
        const li = document.createElement("li"),
          name = document.createElement("span"),
          value = document.createElement("strong");
        name.textContent = row[0];
        value.textContent = row[i + 1].toLocaleString("pt-BR");
        li.append(name, value);
        list.append(li);
      });
  }
  top.forEach((t, i) => (t.onclick = () => setTop(i)));
  goals.forEach((t, i) => (t.onclick = () => setGoals(i)));
  setTop(0);
  setGoals(0);
};
