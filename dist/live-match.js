(() => {
  "use strict";
  const matches = [
    ["Maranguape", "0 × 1", "Ferroviário"],
    ["Floresta", "0 × 0", "Maracanã"],
    ["Icasa", "0 × 0", "Horizonte"],
  ];
  const groups = [
    [
      ["Ferroviário", 3, 1, 1, 1, 0, 1],
      ["Ceará", 1, 1, 0, 0, 0, 0],
      ["Iguatu", 1, 1, 0, 0, 0, 0],
      ["Itapipoca", 0, 0, 0, 0, 0, 0],
      ["Maranguape", 0, 1, 0, 0, 1, -1],
    ],
    [
      ["Floresta", 1, 1, 0, 0, 0, 0],
      ["Maracanã", 1, 1, 0, 0, 0, 0],
      ["Horizonte", 1, 1, 0, 0, 0, 0],
      ["Icasa", 1, 1, 0, 0, 0, 0],
      ["Fortaleza", 0, 0, 0, 0, 0, 0],
    ],
  ];
  function e(tag, cl, txt) {
    const x = document.createElement(tag);
    if (cl) x.className = cl;
    if (txt !== undefined) x.textContent = txt;
    return x;
  }
  function b(cl, text, fn) {
    const x = e("button", cl, text);
    x.type = "button";
    x.onclick = fn;
    return x;
  }
  window.renderFootLiveMatch = (app, ctx) => {
    const root = e("section", "flv"),
      header = e("header", "flv-hero"),
      body = e("div", "flv-body"),
      p = ctx.prefs || {},
      club = ctx.activeSave?.club || "Meu clube";
    const ce = club === "Ceará",
      home = ce ? "Iguatu" : "Adversário";
    function crest(name, size) {
      const c =
        p.crests !== false && ce ? window.footCrest?.(name, size) : null;
      return c instanceof Node ? c : null;
    }
    function showDialog(title, desc, trigger) {
      const d = e("dialog", "flv-dialog");
      d.append(
        e("h2", "", title),
        e("p", "", desc),
        b("", "Fechar", () => d.close()),
      );
      d.addEventListener("close", () => {
        d.remove();
        trigger.focus();
      });
      root.append(d);
      d.showModal();
    }
    const top = e("div", "flv-top"),
      back = b("", "←", () => ctx.go("match"));
    back.setAttribute("aria-label", "Voltar à preparação");
    const clock = e("span", "flv-clock", "7′"),
      league = e("div", "flv-league");
    league.append(
      e("strong", "", ce ? "Cearense · 1ª rodada" : "Prévia de partida"),
      e("small", "", ce ? "Dom., 10/01/2027" : "Modo demonstração"),
    );
    clock.append(e("small", "", "1ºT"));
    top.append(back, clock, league);
    const score = e("div", "flv-score");
    function team(name) {
      const t = e("div", "flv-team"),
        c = crest(name, 34);
      if (c) t.append(c);
      t.append(e("strong", "", name));
      return t;
    }
    const local = team(home),
      visiting = team(club);
    local.classList.add("flv-local");
    visiting.classList.add("flv-visiting");
    if (ce) {
      local.append(e("small", "flv-rank", "3º"));
      visiting.append(e("small", "flv-rank", "2º"));
    }
    score.append(
      local,
      e("strong", "flv-num", "0"),
      e("span", "", "×"),
      e("strong", "flv-num", "0"),
      visiting,
    );
    header.append(
      top,
      score,
      e("p", "flv-preview", "Prévia · placar fixo"),
      e(
        "p",
        "flv-venue",
        ce
          ? "Estádio Antônio Moreno de Mello · Público 3.340"
          : "Estádio sem dados",
      ),
      e(
        "p",
        "flv-weather",
        ce
          ? "Chuva · 15:00 · Eduardo Fernandes Bastos"
          : "Sem condições registradas",
      ),
    );
    const events = e("div", "flv-events");
    events.append(
      e("div", "", "⚽ " + (ce ? "IGU" : "CAS")),
      e("div", "", "⚽ " + (ce ? "CEA" : "VIS")),
    );
    const controls = e("div", "flv-controls"),
      status = e("span", "flv-status", "Prévia pausada");
    status.setAttribute("role", "status");
    let running = false,
      speed = 0;
    const speeds = ["20s", "10s", "5s"];
    const start = b("flv-start", "▶", () => {
      running = !running;
      start.textContent = running ? "Ⅱ" : "▶";
      start.setAttribute("aria-pressed", String(running));
      status.textContent = running
        ? "Prévia ativa · placar fixo"
        : "Prévia pausada";
      root.classList.toggle("flv-running", running);
    });
    start.setAttribute("aria-label", "Alternar animação de prévia");
    start.setAttribute("aria-pressed", "false");
    const pace = b("", "◴ " + speeds[0], () => {
      speed = (speed + 1) % speeds.length;
      pace.textContent = "◴ " + speeds[speed];
      root.style.setProperty("--flv-pace", ["3s", "1.5s", ".75s"][speed]);
    });
    pace.setAttribute("aria-label", "Alterar velocidade visual da prévia");
    const count = () =>
      Array.isArray(ctx.activeSave?.demoSubs)
        ? ctx.activeSave.demoSubs.length
        : 0;
    const sub = b("flv-sub", "⇄ Sub (" + count() + "/5)", () =>
      window.openFootSubstitutions?.(ctx, () => {
        sub.textContent = "⇄ Sub (" + count() + "/5)";
      }),
    );
    const guide = b("", "♟", () => window.openFootTouchline?.(ctx));
    guide.setAttribute("aria-label", "Orientar");
    const tactics = b("", "▤", () => window.openFootLiveTactics?.(ctx));
    tactics.setAttribute("aria-label", "Táticas na partida");
    const tacticalField = b("", "◎", () => window.openFootLiveField?.(ctx));
    tacticalField.setAttribute("aria-label", "Campo tático na partida");
    controls.append(start, pace, guide, sub);
    const press = e("div", "flv-press"),
      bar = e("div", "flv-bar"),
      labels = e("div", "flv-pace-row"),
      shots = e("div", "flv-shots");
    labels.append(e("strong", "", "39%"), bar, e("strong", "", "61%"));
    shots.append(
      e("strong", "", "1 (0)"),
      e("span", "", "Finalizações (no gol)"),
      e("strong", "", "1 (0)"),
    );
    press.append(labels, e("small", "", "Pressão nos últimos 15 min"), shots);
    const tabs = e("div", "flv-tabs"),
      content = e("div", "flv-content");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "Vistas da partida");
    const options = ["♜ Rodada", "⚽ Campo", "▷ 2D/3D"];
    const buttons = options.map((t, i) => {
      const btn = b("", t, () => (i === 2 ? ctx.go("match2d") : draw(i)));
      tabs.append(btn);
      return btn;
    });
    function draw(i) {
      buttons.forEach((btn, j) =>
        btn.setAttribute("aria-pressed", String(i === j)),
      );
      content.replaceChildren();
      if (i === 2) {
        content.append(
          e(
            "p",
            "flv-card flv-empty",
            "A visualização 2D/3D não está disponível nesta demonstração.",
          ),
        );
        return;
      }
      if (i === 1) {
        drawField();
        return;
      }
      if (!ce) {
        content.append(
          e(
            "p",
            "flv-card flv-empty",
            "Nenhum jogo simultâneo ou classificação para esta carreira.",
          ),
        );
        return;
      }
      const games = e("div", "flv-card"),
        tableBox = e("div", "flv-card");
      games.append(e("h2", "", "Jogos simultâneos · exemplo"));
      tableBox.append(
        e("h2", "", "Classificação ao vivo · exemplo"),
        e("p", "flv-group", "Cearense"),
      );
      matches.forEach(([l, goals, r], n) => {
        if (n < 2)
          games.append(
            e("h3", "flv-group", "Cearense · Grupo " + (n === 0 ? "A" : "B")),
          );
        const row = e("div", "flv-result");
        row.append(team(l), e("strong", "", goals), team(r));
        games.append(row);
      });
      groups.forEach((rows, index) => {
        tableBox.append(e("h3", "", "Grupo " + (index === 0 ? "A" : "B")));
        const table = e("table", "flv-table");
        table.setAttribute(
          "aria-label",
          "Classificação de exemplo do Grupo " + (index === 0 ? "A" : "B"),
        );
        const th = e("tr");
        ["#", "Time", "PG", "J", "V", "GP", "GC", "SG"].forEach((x) => {
          const n = e("th", "", x);
          n.scope = "col";
          th.append(n);
        });
        const thead = e("thead");
        thead.append(th);
        table.append(thead);
        const tbody = e("tbody");
        rows.forEach(([name, ...stats], k) => {
          const row = e("tr", name === "Ceará" ? "flv-current" : "");
          const n = e("th", "", k + 1);
          n.scope = "row";
          const label = e("td", "flv-teamcell");
          const c = crest(name, 15);
          if (c) label.append(c);
          label.append(e("span", "", name));
          row.append(n, label);
          stats.forEach((v) => row.append(e("td", "", v)));
          tbody.append(row);
        });
        table.append(tbody);
        tableBox.append(table);
      });
      tableBox.append(e("p", "flv-key", "● Classificação ao mata-mata"));
      content.append(games, tableBox);
    }
    let heat = false,
      lineSide = club,
      heatSide = "Os dois";
    const ceara = [
      ["Mineiro", 39, "ATA"],
      ["López", 9, "ATA"],
      ["Araújo", 8, "MC"],
      ["Vina", 29, "MA"],
      ["Richardson", 26, "VOL"],
      ["Zanocelo", 25, "VOL"],
      ["Sávio", 6, "LE"],
      ["Éder", 33, "ZD"],
      ["Luizão", 4, "ZD"],
      ["Ramos", 2, "LD"],
      ["Costa", 1, "G"],
    ];
    function drawField() {
      content.replaceChildren();
      function makeTabs(labels, active, change, withCrest) {
        const tabs = e("div", "flv-tabs flv-field-tabs");
        tabs.style.gridTemplateColumns =
          "repeat(" + labels.length + ",minmax(0,1fr))";
        for (const name of labels) {
          const btn = b("", "", () => {
            change(name);
            drawField();
            [...content.querySelectorAll("button[aria-pressed=true]")]
              .find((el) => el.textContent === name)
              ?.focus();
          });
          if (withCrest) {
            const c = crest(name, 15);
            if (c) btn.append(c);
          }
          btn.append(e("span", "", name));
          btn.setAttribute("aria-pressed", String(name === active));
          tabs.append(btn);
        }
        return tabs;
      }
      const type = makeTabs(
        ["Escalações", "Mapa de calor"],
        heat ? "Mapa de calor" : "Escalações",
        (x) => {
          heat = x === "Mapa de calor";
        },
        false,
      );
      const side = heat
        ? makeTabs(
            ["Os dois", home, club],
            heatSide,
            (x) => {
              heatSide = x;
            },
            true,
          )
        : makeTabs(
            [club, home],
            lineSide,
            (x) => {
              lineSide = x;
            },
            true,
          );
      const pitch = e("div", "flv-pitch");
      for (const c of [
        "flv-mid",
        "flv-circle",
        "flv-area flv-upper",
        "flv-area flv-lower",
        "flv-small-area flv-upper",
        "flv-small-area flv-lower",
      ])
        pitch.append(e("span", c));
      if (heat) {
        pitch.append(
          e(
            "small",
            "flv-pitch-label",
            heatSide === "Os dois" ? home + " × " + club : heatSide,
          ),
        );
        if (ce && heatSide !== club)
          pitch.append(e("span", "flv-hotspot", "2"));
        content.append(
          type,
          side,
          pitch,
          e(
            "p",
            "flv-empty",
            "Lado do ataque · " +
              (ce && heatSide !== club
                ? home + " · pontos ilustrativos"
                : "Sem pontos registrados nesta vista."),
          ),
        );
      } else {
        const real = ce && lineSide === club,
          formation = real
            ? ctx.activeSave?.formation || "4–4–2"
            : lineSide === home && ce
              ? "4–4–2 ofensivo"
              : "4–4–2";
        pitch.append(
          e("small", "flv-pitch-label", lineSide + " · " + formation),
        );
        const roster = real
          ? ceara
          : Array.from({ length: 11 }, (_, i) => [
              "Jogador " + (i + 1),
              11 - i,
              i === 10 ? "G" : i < 2 ? "ATA" : i < 6 ? "MC" : "DEF",
            ]);
        let nums = formation.match(/\d+/g)?.map(Number) || [];
        if (nums.reduce((a, v) => a + v, 0) !== 10) nums = [4, 4, 2];
        if (nums.join() === "4,4,2") nums = [4, 2, 2, 2];
        let index = 0;
        for (const n of nums.reverse().concat(1)) {
          const line = e("div", "flv-line");
          roster.slice(index, index + n).forEach(([name, num, pos]) => {
            const player = b("flv-player", "", () =>
              showDialog(
                name,
                "Camisa " +
                  num +
                  " · " +
                  pos +
                  " · Nenhuma estatística individual registrada nesta demonstração.",
                player,
              ),
            );
            const shirt = e(
              "span",
              "flv-shirt " + (lineSide === home ? "flv-away" : ""),
            );
            shirt.innerHTML =
              '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 5 19 3Q24 9 29 3L35 5 46 15 38 25 34 22 36 44H12l2-22-4 3-8-10z" fill="currentColor" stroke="#858585"/></svg>';
            shirt.append(e("strong", "", num));
            player.append(
              shirt,
              e("span", "flv-pname", name),
              e("small", "flv-prole", pos),
            );
            line.append(player);
          });
          pitch.append(line);
          index += n;
        }
        content.append(
          type,
          side,
          pitch,
          e(
            "p",
            "flv-empty",
            "Toque num jogador para ver os seus dados de exemplo.",
          ),
        );
      }
    }
    body.append(events, controls, status, press, tabs, content);
    root.append(header, body);
    app.replaceChildren(root);
    draw(0);
  };
})();
