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
  // Complementos vindos da base demonstrativa de Escalação e Estatísticas.
  // Dados não presentes nessa base ficam nulos, em vez de serem fabricados.
  const otherRosterRows = [
    [3, "ZD", "Pedro Gilmar", null, null, 30],
    [null, "ZD", "Luiz Otávio", "🇧🇷", 38, 30],
    [33, "ZD", "Éder", "🇧🇷", 31, 38],
    [4, "ZD", "Luizão", "🇧🇷", 33, 39],
    [null, "VOL", "João Gabriel", "🇧🇷", 20, 30],
    [5, "VOL", "Lucas Marques", "🇧🇷", 31, 31],
    [7, "VOL", "Giovanni Pavani", "🇧🇷", 29, 37],
    [26, "VOL", "Richardson", "🇧🇷", 35, 38],
    [25, "VOL", "Zanocelo", null, null, 39],
    [8, "MC", "Matheus Araújo", null, null, 39],
    [10, "MC", "Lucas Mugni", "🇦🇷", 34, 39],
    [20, "MA", "Melk", "🇧🇷", 20, 31],
    [29, "MA", "Vina", "🇧🇷", 35, 39],
    [17, "PD", "Kauã", "🇧🇷", 20, 31],
    [99, "ATA", "Lucca", "🇧🇷", 23, 37],
    [39, "ATA", "Saulo Mineiro", null, null, 38],
    [9, "ATA", "Renzo López", "🇺🇾", null, 39],
  ].map(([number, position, name, flag, age, power]) => [
    number, position, name, flag, null, null, age, null, null, power,
  ]);
  rows.push(...otherRosterRows);
  const groups = {
    G: "Goleiros",
    LE: "Laterais",
    LD: "Laterais",
    ZD: "Zagueiros",
    VOL: "Volantes",
    MC: "Meio-campistas",
    MA: "Meias ofensivos",
    PD: "Pontas",
    ATA: "Atacantes",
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
      share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4M9 13l6 4"/>',
      sort: '<path d="M8 4v16m-4-4 4 4 4-4M16 20V4m-4 4 4-4 4 4"/>',
      fans: '<path d="M3 9v6h4l9 4V5l-9 4H3Zm4 6 2 5m11-12 2-2m-2 6h3m-3 4 2 2"/>',
      bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6z" fill="currentColor" stroke="none"/>',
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
    let asc = true;
    const file = btn("", "Dossiê", () => ctx.go("opponent")),
      duel = btn("", "Confrontos", () => openConfrontos());
    file.prepend(icon("dossier"));
    duel.prepend(icon("duel"));
    actions.append(file, duel);
    const sort = btn("fr-sort", "", () => {
      asc = !asc;
      updateSortLabel();
      draw();
    });
    function updateSortLabel() {
      sort.replaceChildren(
        icon("sort"),
        e("span", "", "Ordenar por"),
        e("b", "", "Força"),
        e("strong", "fr-direction", asc ? "↑" : "↓"),
      );
      sort.setAttribute("aria-label", "Ordenar por força: " + (asc ? "crescente" : "decrescente"));
    }
    updateSortLabel();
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
    const tools = e("div", "fr-hero-tools");
    const copyText = async (allowShare) => {
      const message = [club + " · " + data.length + " jogadores (amostra)", ...data.map((player) =>
        [player[0], player[1], player[2]].filter((part) => part != null).join(" "),
      )].join("\n");
      try {
        if (allowShare && navigator.share) {
          await navigator.share({ title: "Elenco de " + club, text: message });
          return;
        }
        await navigator.clipboard.writeText(message);
        ctx.toast("Elenco copiado.");
      } catch (error) {
        if (error?.name !== "AbortError")
          ctx.toast("Não foi possível compartilhar ou copiar o elenco neste navegador.");
      }
    };
    for (const [shape, label, allowShare] of [
      ["share", "Compartilhar elenco", true],
      ["dossier", "Copiar elenco", false],
    ]) {
      const tool = btn("fr-hero-tool", "", () => copyText(allowShare));
      tool.title = label;
      tool.setAttribute("aria-label", label);
      tool.append(icon(shape));
      tools.append(tool);
    }
    if (!data.length) {
      file.disabled = duel.disabled = sort.disabled = true;
      tools.hidden = true;
    }
    hero.append(
      kit,
      season,
      tools,
      info,
      ce ? fixture : e("p", "fr-tag", "ELENCO · AMOSTRA"),
      actions,
    );
    const stats = e("div", "fr-stats");
    const ages = data.map((row) => row[6]).filter(Number.isFinite);
    const age = ages.length
      ? (ages.reduce((sum, n) => sum + n, 0) / ages.length).toFixed(1)
      : "—";
    function stat(key, value, label) {
      const n = e("span", "fr-stat", value);
      n.prepend(icon(key));
      n.title = label;
      n.setAttribute("aria-label", label + ": " + value);
      return n;
    }
    const cash = e("span", "fr-cash");
    cash.append(icon("wallet"), e("small", "", "CAIXA"), e("b", "", ce ? "€ 13.9M" : "—"));
    cash.title = "Valor demonstrativo";
    const intl = data.filter((r) => r[3] && r[3] !== "🇧🇷").length;
    stats.append(
      stat("team", String(data.length), data.length + " jogadores na amostra"),
      stat("clock", age, "Idade média dos jogadores com idade conhecida"),
      stat("globe", ce ? intl + "/8" : "—", "Estrangeiros na amostra: " + intl),
      stat("activity", ce ? "100%" : "—", "Energia ilustrativa"),
      stat("strength", ce ? "85%" : "—", "Forma ilustrativa"),
      stat("fans", "—", "Apoio da torcida sem dados na amostra"),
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
    function openDialog(title, trigger) {
      const dialog = e("dialog", "fr-dialog");
      dialog.setAttribute("aria-label", title);
      const content = e("div", "fr-dialog-content");
      dialog.append(e("h2", "", title), content, btn("", "Fechar", () => dialog.close()));
      root.append(dialog);
      dialog.addEventListener("close", () => {
        dialog.remove();
        trigger?.focus();
      });
      dialog.showModal();
      return content;
    }
    function openConfrontos() {
      const content = openDialog("Confrontos", duel);
      renderConfrontos(content, ctx.activeSave);
      content.append(btn("", "Meus jogos", () => ctx.go("games")));
    }
    function detail(row, trigger) {
      const [n, pos, name, flag, traits, foot, a, value, wages, power] = row;
      const content = openDialog(name, trigger);
      const specs = [
        ["Camisa", n], ["Posição", pos], ["Nacionalidade", p.flags !== false ? flag : null],
        ["Idade", a == null ? null : a + " anos"],
        ["Pé", foot == null ? null : foot === "D" ? "Direito" : "Esquerdo"],
        ["Força", power], ["Valor", value],
        ["Salário", p.wages !== false && wages != null ? wages + "k/m" : null],
        ["Energia", p.energy !== false ? "100" : null],
        ["Características", p.traits !== false ? traits : null],
      ];
      const list = e("dl", "fr-player-details");
      for (const [label, value] of specs)
        if (value != null && value !== "") list.append(e("dt", "", label), e("dd", "", value));
      content.append(list);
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
              const fallbackAvatar = () => {
                const placeholder = e("span", "fr-avatar fr-avatar-fallback", name.split(/\s+/).slice(0, 2).map((part) => part[0]).join(""));
                placeholder.setAttribute("aria-hidden", "true");
                return placeholder;
              };
              if (ce) {
                const avatar = e("img", "fr-avatar");
                avatar.setAttribute("aria-hidden", "true");
                avatar.src = "portraits/" + ascii(name) + ".webp";
                avatar.alt = "";
                avatar.width = 36;
                avatar.height = 36;
                avatar.loading = "lazy";
                avatar.addEventListener("error", () => avatar.replaceWith(fallbackAvatar()), { once: true });
                b.append(avatar);
              } else {
                b.append(fallbackAvatar());
              }
            }
            main.append(
              e("span", "fr-number", n ?? "–"),
              e(
                "span",
                "fr-pos " +
                  (pos === "G" && p.positionColor !== false ? "fr-goal" : ""),
                pos,
              ),
              e("strong", "", name),
            );
            if (p.flags !== false && flag) sub.append(e("span", "", flag));
            sub.append(e("span", "fr-traits", p.traits !== false && traits ? traits : ""));
            sub.append(
              e("span", "fr-foot", foot ? "Pé:" + foot : "—"),
              e("span", "fr-age " + (a == null ? "fr-age-unknown" : a >= 34 ? "fr-age-senior" : a >= 30 ? "fr-age-prime" : a <= 23 ? "fr-age-young" : "fr-age-neutral"), a == null ? "—" : a + "a"),
              e("span", "fr-value", value ?? "—"),
            );
            if (p.wages !== false)
              sub.append(e("span", "fr-wage", wages == null ? "—" : wages + "k/m"));
            const rating = e("strong", "", power);
            rating.prepend(e("span", "fr-trend", "−"));
            strength.append(rating);
            if (p.energy !== false) {
              const energy = e("small", "", "100");
              energy.prepend(icon("bolt"));
              strength.append(energy);
            }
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
  function renderConfrontos(content, save) {
    const results = Array.isArray(save?.matchHistory) ? save.matchHistory.filter(
      (r) => r && typeof r.opponent === "string" &&
        Number.isInteger(r.clubGoals) && r.clubGoals >= 0 &&
        Number.isInteger(r.opponentGoals) && r.opponentGoals >= 0,
    ) : [];
    if (!results.length) {
      content.append(e("p", "", "Nenhum confronto registrado nesta carreira."));
      return;
    }
    const list = e("ul", "fr-history");
    for (const r of results.slice(0, 12)) {
      const row = e("li", "fr-history-row");
      const score = r.clubGoals + " × " + r.opponentGoals;
      row.append(e("span", "", save.club), e("b", "", score), e("span", "", r.opponent));
      list.append(row);
    }
    content.append(list);
  }
})();
