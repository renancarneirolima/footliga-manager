(() => {
  const rows = [
    [
      "Sávio",
      "LE",
      72,
      "Esquerdo",
      650000,
      18000,
      "Velocidade",
      "Brasil",
      28,
      "listed",
    ],
    [
      "Éder",
      "ZAG",
      73,
      "Direito",
      1200000,
      24000,
      "Marcação",
      "Brasil",
      31,
      "",
    ],
    [
      "Luizão",
      "ZAG",
      70,
      "Direito",
      800000,
      14000,
      "Marcação",
      "Brasil",
      25,
      "loan",
    ],
    [
      "Rafael Ramos",
      "LD",
      72,
      "Direito",
      500000,
      21000,
      "Velocidade",
      "Portugal",
      31,
      "",
    ],
    [
      "Richardson",
      "VOL",
      71,
      "Direito",
      420000,
      17000,
      "Marcação",
      "Brasil",
      35,
      "",
    ],
    [
      "Vina",
      "MEI",
      77,
      "Direito",
      1800000,
      46000,
      "Passe",
      "Brasil",
      35,
      "star",
    ],
    [
      "Giovanni Pavani",
      "MEI",
      72,
      "Direito",
      860000,
      23000,
      "Passe",
      "Brasil",
      29,
      "listed",
    ],
    [
      "Melk",
      "ATA",
      67,
      "Esquerdo",
      350000,
      7000,
      "Finalização",
      "Brasil",
      20,
      "junior",
    ],
    [
      "Lucca",
      "ATA",
      70,
      "Direito",
      640000,
      17000,
      "Finalização",
      "Brasil",
      30,
      "",
    ],
    [
      "Stanley Boateng",
      "ATA",
      66,
      "Direito",
      0,
      6000,
      "Velocidade",
      "Gana",
      19,
      "free junior",
    ],
  ];
  const flags = [
    ["favorites", "Favoritos"],
    ["star", "Destaques"],
    ["listed", "Listados"],
    ["loan", "Para empréstimo"],
    ["free", "Sem contrato"],
    ["junior", "Juniores"],
  ];
  window.renderFootPlayerSearch = (app, ctx) => {
    const section = document.createElement("section");
    section.className = "fps";
    app.replaceChildren(section);
    const initial = ctx.activeSave?.playerFavorites,
      favorites = new Set(Array.isArray(initial) ? initial : []);
    if (
      app.dataset.screen === "playerFavorites" ||
      app.dataset.screen === "favorites"
    )
      section.dataset.favorites = "true";
    const text = (label, key, type = "number") =>
      "<label>" +
      label +
      '<input type="' +
      type +
      '" name="' +
      key +
      '" ' +
      (type === "number" ? 'min="0" step="1"' : "") +
      "></label>";
    const select = (label, key, values) =>
      "<label>" +
      label +
      '<select name="' +
      key +
      '"><option value="">Todos</option>' +
      values.map((x) => "<option>" + x + "</option>").join("") +
      "</select></label>";
    section.innerHTML =
      '<h1>PROCURAR JOGADORES</h1><p>Catálogo de demonstração. Preços e perfis ilustrativos, sem transferências reais.</p><div class="fps-actions"><button data-tab="filters" aria-pressed="true">Filtros</button><button data-tab="list" aria-pressed="false">Lista</button></div><form>' +
      text("Nome", "name", "search") +
      select("Posição", "pos", ["LE", "LD", "ZAG", "VOL", "MEI", "ATA"]) +
      text("Força mínima", "ratingMin") +
      text("Força máxima", "ratingMax") +
      select("Pé dominante", "foot", ["Direito", "Esquerdo"]) +
      text("Preço máximo (R$)", "price") +
      '<button type="button" data-cash>Até meu caixa</button>' +
      text("Salário mínimo (R$)", "wageMin") +
      text("Salário máximo (R$)", "wageMax") +
      select("Característica", "trait", [
        "Velocidade",
        "Marcação",
        "Passe",
        "Finalização",
      ]) +
      select("País", "country", ["Brasil", "Portugal", "Gana"]) +
      text("Idade mínima", "ageMin") +
      text("Idade máxima", "ageMax") +
      "<fieldset><legend>Situação</legend>" +
      flags
        .map(
          ([k, label]) =>
            '<label><input type="checkbox" name="' +
            k +
            '"> ' +
            label +
            "</label>",
        )
        .join("") +
      '</fieldset><button type="reset">Limpar</button><button type="submit">Buscar</button></form><div data-results hidden></div>';
    const form = section.querySelector("form"),
      results = section.querySelector("[data-results]"),
      tabs = [...section.querySelectorAll("[data-tab]")];
    const money = (n) =>
      n.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
        maximumFractionDigits: 0,
      });
    const fold = (s) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
    function list() {
      const f = new FormData(form),
        same = (k, v) => !f.get(k) || f.get(k) === v,
        limit = (k, v, sign) =>
          f.get(k) === "" || sign * (v - Number(f.get(k))) >= 0;
      const matches = rows.filter(
        ([name, pos, rating, foot, price, wage, trait, country, age, status]) =>
          fold(name).includes(fold(String(f.get("name")))) &&
          same("pos", pos) &&
          same("foot", foot) &&
          same("trait", trait) &&
          same("country", country) &&
          limit("ratingMin", rating, 1) &&
          limit("ratingMax", rating, -1) &&
          limit("price", price, -1) &&
          limit("wageMin", wage, 1) &&
          limit("wageMax", wage, -1) &&
          limit("ageMin", age, 1) &&
          limit("ageMax", age, -1) &&
          flags.every(
            ([k]) =>
              !f.has(k) ||
              (k === "favorites"
                ? favorites.has(name)
                : status.split(" ").includes(k)),
          ),
      );
      results.innerHTML =
        '<p role="status">' +
        matches.length +
        " " +
        (matches.length === 1
          ? "jogador encontrado"
          : "jogadores encontrados") +
        "</p>";
      for (const [
        name,
        pos,
        rating,
        foot,
        price,
        wage,
        trait,
        country,
        age,
      ] of matches) {
        const card = document.createElement("article");
        card.innerHTML =
          "<details><summary>" +
          name +
          " · " +
          pos +
          " · " +
          rating +
          "</summary><p>" +
          country +
          " · " +
          age +
          " anos · Pé " +
          foot.toLowerCase() +
          " · " +
          trait +
          "</p><p>Valor: " +
          money(price) +
          " · Salário: " +
          money(wage) +
          "</p></details>";
        const b = document.createElement("button");
        b.type = "button";
        const refresh = () => {
          b.textContent = favorites.has(name) ? "★ Favorito" : "☆ Favoritar";
          b.setAttribute("aria-pressed", String(favorites.has(name)));
          b.setAttribute(
            "aria-label",
            favorites.has(name)
              ? "Remover " + name + " dos favoritos"
              : "Favoritar " + name,
          );
        };
        b.onclick = () => {
          favorites.has(name) ? favorites.delete(name) : favorites.add(name);
          ctx.updateCurrent?.({ playerFavorites: [...favorites] });
          if (f.has("favorites")) list();
          else refresh();
        };
        refresh();
        card.append(b);
        results.append(card);
      }
    }
    function go(show) {
      form.hidden = show;
      results.hidden = !show;
      tabs.forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String((b.dataset.tab === "list") === show),
        ),
      );
      if (show) list();
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      go(true);
      tabs[1].focus();
    };
    tabs.forEach((b) => (b.onclick = () => go(b.dataset.tab === "list")));
    form.querySelector("[data-cash]").onclick = () => {
      form.elements.price.value = 13900000;
    };
    if (section.dataset.favorites) {
      form.elements.favorites.checked = true;
      go(true);
    }
    const nav = window.renderFootNav?.(ctx, "football");
    if (typeof nav === "string") section.insertAdjacentHTML("beforeend", nav);
    else if (nav?.nodeType) section.append(nav);
  };
})();
