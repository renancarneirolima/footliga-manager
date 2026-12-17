(() => {
  "use strict";
  const rows = [
    [
      22,
      "G",
      "Matheus Nogueira",
      "🇧🇷",
      "Def. Pênalti/Colocação",
      "D",
      29,
      "1.6M",
      51,
      30,
    ],
    [
      1,
      "G",
      "Richard Costa",
      "🇧🇷",
      "Saída do gol/Colocação",
      "D",
      35,
      "1.1M",
      60,
      37,
    ],
    [
      16,
      "LE",
      "Sánchez",
      "🇧🇷",
      "Cruzamento/Velocidade",
      "E",
      31,
      "1.7M",
      54,
      29,
    ],
    [
      31,
      "LD",
      "Bryan Borges",
      "🇧🇷",
      "Cruzamento/Velocidade",
      "D",
      30,
      "2.0M",
      58,
      31,
    ],
    [6, "LE", "Sávio", "🇧🇷", "Passe/Velocidade", "E", 31, "2.4M", 71, 38],
    [
      24,
      "LD",
      "Rodrigo Ferreira",
      "🇧🇷",
      "Cruzamento/Velocidade",
      "D",
      31,
      "2.9M",
      71,
      38,
    ],
    [
      2,
      "LD",
      "Rafael Ramos",
      "🇵🇹",
      "Cruzamento/Passe",
      "D",
      31,
      "3.0M",
      73,
      39,
    ],
    [
      19,
      "ZD",
      "Stanley Boateng",
      "🇬🇭",
      "Desarme/Cabeceio",
      "D",
      21,
      "2.7M",
      53,
      29,
    ],
    [
      14,
      "ZD",
      "Júlio César",
      "🇧🇷",
      "Desarme/Marcação",
      "D",
      22,
      "2.9M",
      55,
      30,
    ],
  ];
  const groups = {
    G: "Goleiros",
    LE: "Laterais",
    LD: "Laterais",
    ZD: "Zagueiros",
  };
  function e(tag, cl, txt) {
    const el = document.createElement(tag);
    if (cl) el.className = cl;
    if (txt !== undefined) el.textContent = txt;
    return el;
  }
  function btn(cl, txt, fn) {
    const b = e("button", cl, txt);
    b.type = "button";
    b.onclick = fn;
    return b;
  }
  window.renderFootRoster = (app, ctx) => {
    const s = ctx.activeSave;
    if (!s) return ctx.go("saves");
    const p = ctx.prefs || {},
      club = s.club || "Sem clube",
      ce = club === "Ceará",
      free = club === "Sem clube";
    const data = ce
      ? rows
      : free
        ? []
        : rows
            .filter((_, i) => [0, 2, 7].includes(i))
            .map((r) => [
              r[0],
              r[1],
              { G: "Goleiro", LE: "Lateral", ZD: "Zagueiro" }[r[1]] +
                " exemplo",
              "",
              "",
              r[5],
              r[6],
              r[7],
              r[8],
              r[9],
            ]);
    const root = e("section", "fr-app"),
      hero = e("header", "fr-hero"),
      kit = e("span", "fr-kit");
    kit.setAttribute("aria-hidden", "true");
    kit.innerHTML =
      '<svg viewBox="0 0 180 135"><defs><pattern id="fr-stripe" width="25" height="135" patternUnits="userSpaceOnUse"><rect width="25" height="135" fill="#c9c9ce"/><rect width="12" height="135" fill="#262628"/></pattern></defs><path d="M26 35 50 25 63 28 82 36 94 60 77 65 71 58 75 118 37 120 34 66 23 69 16 64Z" fill="#666" stroke="#bbb"/><path d="M91 23 116 12 133 14 158 25 176 53 154 60 146 51 145 125 95 124 99 52 88 62 70 54Z" fill="url(#fr-stripe)" stroke="#bbb"/><path d="m115 13 9 12 10-10M50 26l6 6 7-4" fill="none" stroke="#161616" stroke-width="4"/></svg>';
    if (ce) {
      const art = e("img", "fr-real-kit");
      art.alt = "";
      art.src = "portraits/kits-ceara.webp";
      kit.replaceChildren(art);
    }
    const ascii = (name) =>
      name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
    const shapes = {
      calendar:
        '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m3 0h2"/>',
      user: '<circle cx="12" cy="8" r="3"/><path d="M5 19q1-6 7-6t7 6z"/>',
      dossier: '<path d="M9 4h6v2h3a1 1 0 0 1 1 1v13H5V7a1 1 0 0 1 1-1h3z"/>',
      duel: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v7a4 4 0 0 0 4 4m8-1v-7a4 4 0 0 0-4-4"/>',
      wallet:
        '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M4 6l11-3m1 9h4"/>',
      cup: '<path d="M7 3h10v5q0 5-5 5T7 8zM7 5H4q0 5 4 5m9-5h3q0 5-4 5m-4 3v5m-4 2h8"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l3 2"/>',
      globe:
        '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
      activity: '<path d="M2 12h4l3-7 5 14 3-7h5"/>',
      team: '<circle cx="9" cy="8" r="3"/><path d="M2 19q1-6 7-6t7 6m0-13q5 0 4 5m-3 2q4 0 5 5"/>',
      strength: '<path d="M2 12h5l3-5 3 10 3-5h6"/>',
      list: '<path d="M4 5h16M4 12h16M4 19h16"/>',
    };
    function icon(key) {
      const n = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      n.setAttribute("viewBox", "0 0 24 24");
      n.setAttribute("aria-hidden", "true");
      n.classList.add("fr-icon");
      n.innerHTML = shapes[key] || shapes.list;
      return n;
    }
    const info = e("div", "fr-heading");
    if (p.crests !== false) {
      const crest =
        window.footCrest?.(club, 42) || e("span", "fr-crest", "CSC");
      crest.setAttribute("aria-hidden", "true");
      info.append(crest);
    }
    const titles = e("div");
    const manager = e("p", "fr-muted", s.name || "Minha carreira");
    manager.prepend(icon("user"));
    titles.append(e("h1", "", club), manager);
    info.append(titles);
    const actions = e("div", "fr-actions");
    const notice = () => ctx.toast("Área não disponível neste protótipo.");
    let asc = true;
    const file = btn("", "Dossiê", () => ctx.go("opponent")),
      duel = btn("", "Confrontos", notice);
    file.prepend(icon("dossier"));
    duel.prepend(icon("duel"));
    actions.append(file, duel);
    const sort = btn("fr-sort", "Ordenar por Força ↑", () => {
      asc = !asc;
      sort.textContent = "Ordenar por Força " + (asc ? "↑" : "↓");
      draw();
    });
    sort.setAttribute("aria-label", "Inverter ordem por força");
    actions.append(sort);
    const fixture = e("div", "fr-fixture");
    if (ce) {
      const crest =
        p.crests !== false ? window.footCrest?.("Iguatu", 32) : null;
      if (crest) fixture.append(crest);
      const copy = e("div");
      const competition = e("span", "", "Cearense");
      competition.prepend(icon("cup"));
      copy.append(
        e("small", "", "1ª RODADA"),
        e("strong", "", "Iguatu"),
        competition,
      );
      fixture.append(copy);
    }
    const season = e(
      "span",
      "fr-season",
      s.season === 2027
        ? "Dom., 03/01/27 | 2027"
        : String(s.season || "Temporada"),
    );
    season.prepend(icon("calendar"));
    hero.append(
      kit,
      season,
      info,
      ce ? fixture : e("p", "fr-tag", "ELENCO · AMOSTRA"),
      actions,
    );
    const stats = e("div", "fr-stats");
    const age = data.length
      ? (data.reduce((t, r) => t + r[6], 0) / data.length)
          .toFixed(1)
          .replace(".", ",")
      : "—";
    function stat(key, value, label) {
      const n = e("span", "fr-stat", value);
      n.prepend(icon(key));
      n.title = label;
      n.setAttribute("aria-label", label);
      return n;
    }
    const cash = e("span", "fr-cash");
    cash.append(e("small", "", "CAIXA"), e("b", "", ce ? "€ 13.9M" : "—"));
    cash.title = "Valor demonstrativo";
    const intl = data.filter((r) => r[3] && r[3] !== "🇧🇷").length;
    stats.append(
      stat("team", String(data.length), data.length + " jogadores na amostra"),
      stat("clock", age, "Idade média: " + age),
      stat("globe", ce ? intl + "/8" : "—", "Estrangeiros na amostra: " + intl),
      stat("activity", ce ? "100%" : "—", "Energia ilustrativa"),
      stat("strength", ce ? "85%" : "—", "Forma ilustrativa"),
      cash,
    );

    const wrap = e("div", "fr-filter"),
      select = e("select");
    select.setAttribute("aria-label", "Filtrar por posição");
    const categories = [...new Set(data.map((r) => groups[r[1]]))];
    const options = ["Todos", ...categories];
    options.forEach((g) => {
      const op = e(
        "option",
        "",
        g +
          " (" +
          (g === "Todos"
            ? data.length
            : data.filter((r) => groups[r[1]] === g).length) +
          ")",
      );
      op.value = g;
      select.append(op);
    });
    select.onchange = () => draw();
    wrap.append(select);
    const list = e("div", "fr-list");
    function detail(row, trigger) {
      const dialog = e("dialog", "fr-dialog");
      const [n, pos, name, flag, traits, foot, a, value, wages, power] = row;
      dialog.append(
        e("h2", "", name),
        e("p", "", n + " · " + pos + " · " + a + " anos"),
        e(
          "p",
          "",
          "Pé " +
            (foot === "D" ? "direito" : "esquerdo") +
            " · Força " +
            power +
            " · Valor " +
            value,
        ),
      );
      if (p.traits !== false && traits) dialog.append(e("p", "", traits));
      if (p.wages !== false)
        dialog.append(e("p", "", "Salário " + wages + "k/m"));
      if (p.energy !== false) dialog.append(e("p", "", "Energia 100"));
      dialog.append(btn("", "Fechar", () => dialog.close()));
      root.append(dialog);
      dialog.addEventListener("close", () => {
        dialog.remove();
        trigger.focus();
      });
      dialog.showModal();
    }
    function draw() {
      list.replaceChildren();
      if (!data.length) {
        list.append(e("p", "fr-empty", "Você ainda não comanda um clube."));
        return;
      }
      categories
        .filter((x) => select.value === "Todos" || select.value === x)
        .forEach((g) => {
          const group = data
            .filter((r) => groups[r[1]] === g)
            .sort((a, b) => (a[9] - b[9]) * (asc ? 1 : -1));
          list.append(
            e(
              "h2",
              "fr-group " +
                (p.positionColor !== false && g !== "Goleiros"
                  ? "fr-cyan"
                  : ""),
              g + " (" + group.length + ")",
            ),
          );
          group.forEach((row) => {
            const [n, pos, name, flag, traits, foot, a, value, wages, power] =
                row,
              b = btn("fr-player", "", () => detail(row, b)),
              body = e("span", "fr-body"),
              main = e("span", "fr-main"),
              sub = e("span", "fr-sub"),
              strength = e("span", "fr-strength");
            if (p.photos !== false) {
              const avatar = e(ce ? "img" : "span", "fr-avatar");
              avatar.setAttribute("aria-hidden", "true");
              if (ce) {
                avatar.src = "portraits/" + ascii(name) + ".webp";
                avatar.alt = "";
                avatar.width = 36;
                avatar.height = 36;
              } else {
                avatar.textContent = "●";
              }
              b.append(avatar);
            }
            main.append(
              e("span", "fr-number", n),
              e(
                "span",
                "fr-pos " +
                  (pos === "G" && p.positionColor !== false ? "fr-goal" : ""),
                pos,
              ),
              e("strong", "", name),
            );
            if (p.flags !== false && flag) sub.append(e("span", "", flag));
            if (p.traits !== false && traits)
              sub.append(e("span", "fr-traits", traits));
            sub.append(
              e("span", "fr-foot", "Pé:" + foot),
              e("span", "fr-age", a + "a"),
              e("span", "fr-value", value),
            );
            if (p.wages !== false)
              sub.append(e("span", "fr-wage", wages + "k/m"));
            strength.append(e("strong", "", "− " + power));
            if (p.energy !== false) strength.append(e("small", "", "ϟ100"));
            body.append(main, sub);
            b.append(body, strength);
            list.append(b);
          });
        });
    }
    const nav = window.renderFootNav(ctx, "roster");
    root.append(hero, stats, wrap, list, nav);
    app.replaceChildren(root);
    draw();
  };
})();
