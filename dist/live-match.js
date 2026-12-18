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
  // Local deterministic simulation. Store the seed so a saved match can resume.
  const orderEffects = {
    "Incentivar": [0.045, 0, 0.015],
    "Cobrar mais": [0.035, 0.02, 0],
    "Pilhar o time": [0.035, 0.03, 0],
    "Concentração": [0, -0.015, 0.02],
    "Elogiar": [0.025, 0, 0.015],
    "Acalmar": [-0.015, -0.03, 0],
    "Fechar a casinha": [-0.04, -0.035, 0.015],
    "Fazer cera": [-0.035, -0.02, -0.01],
    "Ligação direta": [0.04, 0.02, -0.025],
    "Chuveirinho": [0.03, 0.015, -0.02],
    "Toque de bola": [0.005, -0.025, 0.025],
    "Abafa": [0.07, 0.03, 0.01],
    "Bola pro mato": [-0.035, -0.035, 0],
  };
  const styleEffects = {
    "Ataque Total": [0.065, 0.035, 0.015],
    "Contra-ataque": [0.015, 0.005, -0.025],
    "Retranca": [-0.06, -0.045, -0.02],
    "Posse de bola": [0.005, -0.015, 0.055],
    "Jogo direto": [0.035, 0.02, -0.02],
    "Jogo vertical": [0.04, 0.015, -0.01],
    "Pressão alta": [0.025, 0.025, 0.045],
    "Pressão pós-perda": [0.02, 0.015, 0.03],
    "Bloco baixo": [-0.025, -0.025, -0.025],
  };
  const below = (value, limit) => Math.max(0, Math.min(limit, value));

  function createMatch(seed, opponent) {
    return {
      version: 1,
      seed: (seed >>> 0) || 1,
      opponent,
      minute: 0,
      homeScore: 0,
      awayScore: 0,
      shots: [0, 0],
      onTarget: [0, 0],
      chances: [],
      possession: [],
    };
  }

  function stepMatch(state, save = {}) {
    if (state.minute >= 90) return state;
    const next = {
      ...state,
      minute: state.minute + 1,
      shots: [...state.shots],
      onTarget: [...state.onTarget],
      chances: [...state.chances],
      possession: [...state.possession],
    };
    function random() {
      next.seed = (Math.imul(next.seed, 1664525) + 1013904223) >>> 0;
      return next.seed / 4294967296;
    }
    const style = Object.hasOwn(styleEffects, save.tactics?.game)
      ? styleEffects[save.tactics.game]
      : [0, 0, 0];
    const order = Object.hasOwn(orderEffects, save.touchlineOrder)
      ? orderEffects[save.touchlineOrder]
      : [0, 0, 0];
    const subs = Array.isArray(save.demoSubs) ? below(save.demoSubs.length, 5) : 0;
    const fatigue = Math.max(0, (next.minute - 55) / 1000 - subs * 0.006);
    const pressure = 0.52 + style[2] + order[2];
    next.possession.push(random() < pressure ? 1 : 0);
    if (next.possession.length > 15) next.possession.shift();

    for (let side = 0; side < 2; side++) {
      const club = side === 1;
      const chance = club
        ? 0.135 + style[0] + order[0] - fatigue
        : 0.12 + style[1] + order[1] + fatigue;
      if (random() >= below(chance, 1)) continue;
      const onTarget = random() < (club && save.tactics?.focus === "Pelo meio" ? 0.43 : 0.37);
      const goal = onTarget && random() < (club ? 0.27 : 0.25);
      const x = 18 + Math.floor(random() * 65);
      const y = club ? 13 + Math.floor(random() * 28) : 60 + Math.floor(random() * 28);
      next.shots[side]++;
      if (onTarget) next.onTarget[side]++;
      if (goal) next[club ? "homeScore" : "awayScore"]++;
      next.chances.push({ minute: next.minute, side, onTarget, goal, x, y });
    }
    return next;
  }

  window.footMatchEngine = { createMatch, stepMatch };
  window.footMatchView = (save = {}) => {
    const match = save.liveMatch ?? {};
    const club = save.club || "Seu clube";
    const count = (n) => Number.isSafeInteger(n) ? below(n, 90) : 0;
    const pair = (xs) => [count(xs?.[0]), count(xs?.[1])];
    const possession = Array.isArray(match.possession)
      ? match.possession.slice(-15).filter((v) => v === 0 || v === 1)
      : [];
    const ownPossession = possession.length
      ? Math.round(100 * possession.filter(Boolean).length / possession.length)
      : 50;
    return {
      club,
      opponent: typeof match.opponent === "string" && match.opponent ? match.opponent : club === "Ceará" ? "Iguatu" : "Adversário",
      minute: count(match.minute),
      score: count(match.awayScore) + " × " + count(match.homeScore),
      shots: pair(match.shots),
      onTarget: pair(match.onTarget),
      possession: [100 - ownPossession, ownPossession],
      chances: Array.isArray(match.chances)
        ? match.chances.filter((event) => event && (event.side === 0 || event.side === 1) &&
            Number.isFinite(event.x) && Number.isFinite(event.y) &&
            below(event.x, 100) === event.x && below(event.y, 100) === event.y)
        : [],
    };
  };
  window.footReportMatchTick = (state, ctx) => {
    const goals = state.chances.filter((event) => event.goal && event.minute === state.minute);
    const say = (detail) => window.footMatchFeedback?.({ minute: state.minute, ...detail }, ctx.prefs) || "";
    const messages = goals.map((event) => say({
      goal: true,
      team: event.side ? ctx.activeSave?.club || "Seu clube" : state.opponent,
    }));
    if (state.minute === 45 || state.minute === 90) {
      messages.push(say({ halfTime: state.minute === 45, fullTime: state.minute === 90 }));
    }
    return messages.filter(Boolean).join(" ");
  };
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
      saved = ctx.activeSave?.liveMatch,
      home = saved?.version === 1 && typeof saved.opponent === "string"
        ? saved.opponent
        : ce ? "Iguatu" : "Adversário";
    let state = saved?.version === 1
      ? saved
      : createMatch(Date.now() ^ Math.floor(Math.random() * 4294967296), home);
    let currentView = 0;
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
    const clock = e("span", "flv-clock"),
      minute = e("span", "", "0′"),
      period = e("small", "", "1ºT"),
      league = e("div", "flv-league");
    league.append(
      e("strong", "", ce && !state.fixtureKey ? "Cearense · 1ª rodada" : "Partida amistosa"),
      e("small", "", ce ? "Dom., 10/01/2027" : "Modo offline"),
    );
    clock.append(minute, period);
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
    const awayGoals = e("strong", "flv-num", "0"),
      clubGoals = e("strong", "flv-num", "0"),
      phase = e("p", "flv-preview", "Aguardando início");
    score.append(
      local,
      awayGoals,
      e("span", "", "×"),
      clubGoals,
      visiting,
    );
    header.append(
      top,
      score,
      phase,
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
    const events = e("div", "flv-events"),
      recent = [e("div"), e("div")];
    events.append(...recent);
    const controls = e("div", "flv-controls"),
      status = e("span", "flv-status");
    const voice = e("span", "flv-sr-only");
    voice.setAttribute("role", "status");
    let running = false,
      atInterval = state.minute === 45,
      timer = null,
      speed = 0;
    const speeds = ["20s", "10s", "5s"],
      tickMs = [440, 220, 110];
    function stop() {
      running = false;
      clearTimeout(timer);
      timer = null;
    }
    function schedule() {
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(tick, tickMs[speed]);
    }
    function tick() {
      if (!root.isConnected) return stop();
      if (document.querySelector("dialog[open]")) return schedule();
      const next = stepMatch(state, ctx.activeSave);
      const patch = { liveMatch: next };
      if (state.minute < 90 && next.minute === 90) {
        const previous = Array.isArray(ctx.activeSave?.matchHistory)
          ? ctx.activeSave.matchHistory
          : [];
        patch.matchHistory = [{
          opponent: next.opponent,
          clubGoals: next.homeScore,
          opponentGoals: next.awayScore,
          ...(next.fixtureKey ? { fixtureKey: next.fixtureKey } : {}),
          playedAt: new Date().toISOString(),
        }, ...previous].slice(0, 50);
      }
      if (ctx.updateCurrent?.(patch) === false) {
        stop();
        ctx.toast?.("Não foi possível salvar o andamento da partida.");
      } else {
        state = next;
        voice.textContent = window.footReportMatchTick(state, ctx);
        atInterval = state.minute === 45;
        if (atInterval || state.minute >= 90) stop();
      }
      refresh();
      if (running) schedule();
    }
    const start = b("flv-start", "▶", () => {
      if (state.minute >= 90) return;
      if (running) stop();
      else {
        window.footPrimeMatchAudio?.(ctx.prefs);
        if (!state.minute) voice.textContent = window.footMatchFeedback?.({ kickoff: true, minute: 0 }, ctx.prefs) || "";
        running = true;
        atInterval = false;
        schedule();
      }
      refresh();
    });
    start.setAttribute("aria-label", "Iniciar ou pausar a partida");
    const pace = b("", "◴ " + speeds[0], () => {
      speed = (speed + 1) % speeds.length;
      pace.textContent = "◴ " + speeds[speed];
      root.style.setProperty("--flv-pace", ["3s", "1.5s", ".75s"][speed]);
      if (running) schedule();
    });
    pace.setAttribute("aria-label", "Alterar velocidade da partida");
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
    const rematch = b("flv-rematch", "Jogar revanche", () => {
      const next = createMatch(Date.now() ^ Math.floor(Math.random() * 4294967296), home);
      if (ctx.updateCurrent?.({ liveMatch: next, demoSubs: [], touchlineOrder: null }) === false) {
        ctx.toast?.("Não foi possível criar a revanche.");
        return;
      }
      state = next;
      atInterval = false;
      sub.textContent = "⇄ Sub (0/5)";
      refresh();
    });
    rematch.hidden = true;
    const press = e("div", "flv-press"),
      bar = e("div", "flv-bar"),
      labels = e("div", "flv-pace-row"),
      shots = e("div", "flv-shots");
    const leftPressure = e("strong"), rightPressure = e("strong"),
      leftShots = e("strong"), rightShots = e("strong");
    labels.append(leftPressure, bar, rightPressure);
    shots.append(
      leftShots,
      e("span", "", "Finalizações (no gol)"),
      rightShots,
    );
    function refresh() {
      minute.textContent = state.minute + "′";
      period.textContent = state.minute >= 90 ? "FIM" : state.minute > 45 ? "2ºT" : "1ºT";
      awayGoals.textContent = state.awayScore;
      clubGoals.textContent = state.homeScore;
      phase.textContent = state.minute >= 90
        ? "Fim de jogo"
        : atInterval
          ? "Intervalo"
          : running ? "Em andamento" : state.minute ? "Pausada" : "Aguardando início";
      start.textContent = running ? "Ⅱ" : "▶";
      start.disabled = state.minute >= 90;
      rematch.hidden = state.minute < 90;
      sub.disabled = state.minute >= 90;
      guide.disabled = state.minute >= 90;
      start.setAttribute("aria-pressed", String(running));
      root.classList.toggle("flv-running", running);
      const latestGoal = state.chances.find((event) =>
        event.minute === state.minute && event.goal
      );
      if (latestGoal || atInterval || state.minute === 90 || state.minute === 0) {
        status.textContent = (latestGoal ? "Gol! " : phase.textContent + ". ") +
          home + " " + state.awayScore + " × " + state.homeScore + " " + club;
      }
      const local = state.possession.length
        ? Math.round(100 * (1 - state.possession.reduce((sum, x) => sum + x, 0) / state.possession.length))
        : 50;
      leftPressure.textContent = local + "%";
      rightPressure.textContent = 100 - local + "%";
      bar.style.setProperty("--flv-pressure", local + "%");
      leftShots.textContent = state.shots[0] + " (" + state.onTarget[0] + ")";
      rightShots.textContent = state.shots[1] + " (" + state.onTarget[1] + ")";
      recent.forEach((box, side) => {
        const goals = state.chances.filter((x) => x.side === side && x.goal);
        const name = side ? club : home;
        box.replaceChildren(
          e("strong", "", name),
          e("small", "", goals.length ? "⚽ " + goals.map((x) => x.minute + "′").join(", ") : "Sem gols"),
        );
      });
      if (currentView === 1 && heat) updateHeat();
    }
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
      currentView = i;
      buttons.forEach((btn, j) =>
        btn.setAttribute("aria-pressed", String(i === j)),
      );
      content.replaceChildren();
      if (i === 1) {
        drawField();
        return;
      }
      if (!ce || state.fixtureKey) {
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
    function updateHeat() {
      const pitch = content.querySelector(".flv-pitch");
      if (!pitch) return;
      pitch.querySelectorAll(".flv-hotspot").forEach((point) => point.remove());
      state.chances
        .filter(({ side }) => heatSide === "Os dois" || heatSide === (side ? club : home))
        .forEach(({ x, y, minute, goal }) => {
          const point = e("span", "flv-hotspot", goal ? "⚽" : "·");
          point.style.left = x + "%";
          point.style.top = y + "%";
          point.title = (goal ? "Gol" : "Finalização") + " aos " + minute + "′";
          pitch.append(point);
        });
      const note = content.querySelector(".flv-heat-note");
      if (note) note.textContent = state.chances.some(({ side }) =>
        heatSide === "Os dois" || heatSide === (side ? club : home)
      ) ? "Finalizações registradas nesta partida." : "Sem finalizações registradas nesta vista.";
    }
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
        content.append(type, side, pitch, e("p", "flv-empty flv-heat-note"));
        updateHeat();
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
    body.append(events, controls, rematch, status, voice, press, tabs, content);
    root.append(header, body);
    app.replaceChildren(root);
    draw(0);
    refresh();
  };
})();
