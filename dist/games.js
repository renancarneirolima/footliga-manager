window.footSummarizeHistory = (raw) => {
  const matches = Array.isArray(raw) ? raw.filter((match) =>
    match &&
    typeof match.opponent === "string" &&
    Boolean(match.opponent.trim()) &&
    typeof match.playedAt === "string" &&
    Number.isFinite(Date.parse(match.playedAt)) &&
    [match.clubGoals, match.opponentGoals].every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 90)
  ).slice(0, 50) : [];
  const stats = { wins: 0, draws: 0, losses: 0, scored: 0, conceded: 0 };
  for (const match of matches) {
    stats.scored += match.clubGoals;
    stats.conceded += match.opponentGoals;
    stats[match.clubGoals > match.opponentGoals ? "wins" : match.clubGoals < match.opponentGoals ? "losses" : "draws"] += 1;
  }
  return { matches, ...stats };
};

window.footOpenSavedFriendly = (ctx, date) => {
  const save = ctx.activeSave;
  const source = Array.isArray(save?.friendlies)
    ? save.friendlies.find((booking) => booking?.date === date)
    : null;
  if (!save?.club || save.club === "Sem clube" ||
      !source || typeof source.opponent !== "string" || !source.opponent.trim()) {
    return "Amistoso indisponível.";
  }
  const item = save.liveMatch;
  if (item?.fixtureKey === date && item.minute < 90) {
    ctx.go("match");
    return "";
  }
  if (item && item.minute > 0 && item.minute < 90) {
    return "Termine a partida atual antes de iniciar o amistoso.";
  }
  if (Array.isArray(save.matchHistory) && save.matchHistory.some((result) => result?.fixtureKey === date)) {
    return "Este amistoso já foi jogado.";
  }
  const match = window.footMatchEngine.createMatch(
    Date.now() ^ Math.floor(Math.random() * 4294967296), source.opponent,
  );
  const liveMatch = { ...match, fixtureKey: date, homeFixture: source.home === true };
  if (ctx.updateCurrent({ liveMatch, demoSubs: [], touchlineOrder: null }) === false) {
    return "Não foi possível abrir o amistoso neste save.";
  }
  ctx.go("match");
  return "";
};

window.renderFootGames = (app, ctx) => {
  const club = String(ctx.activeSave?.club || "");
  const history = window.footSummarizeHistory(ctx.activeSave?.matchHistory);
  const fixtures = /cear[aá]/i.test(club)
    ? [
        [1, 10, "Iguatu", "Ceará", "Cearense"],
        [1, 14, "Ceará", "Maranguape", "Cearense"],
        [1, 17, "Ferroviário", "Ceará", "Cearense"],
        [1, 31, "Ceará", "Itapipoca", "Cearense"],
        [3, 14, "Ceará", "Inter de Limeira", "Série B"],
        [3, 21, "Goiás", "Ceará", "Série B"],
      ]
    : [];
  const monthLabel = (y, m) =>
    new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(y, m - 1, 1)));
  const saveYear = [ctx.activeSave?.season, ctx.activeSave?.year]
    .find((year) => Number.isInteger(year) && year > 1900 && year < 2200) ?? 2027;
  fixtures.forEach((r) => (r[5] = saveYear));
  for (const friendly of Array.isArray(ctx.activeSave?.friendlies)
    ? ctx.activeSave.friendlies
    : []) {
    const key = String(friendly?.date || "").split("T")[0];
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(key) ||
      typeof friendly?.opponent !== "string" ||
      !friendly.opponent.trim()
    )
      continue;
    const dt = new Date(key + "T00:00:00Z");
    if (!Number.isFinite(+dt) || dt.toISOString().slice(0, 10) !== key)
      continue;
    fixtures.push([
      dt.getUTCMonth() + 1,
      dt.getUTCDate(),
      friendly.home ? club : friendly.opponent,
      friendly.home ? friendly.opponent : club,
      "Amistoso",
      dt.getUTCFullYear(),
      key,
    ]);
  }
  fixtures.sort((a, b) => a[5] - b[5] || a[0] - b[0] || a[1] - b[1]);
  const months = [...new Set(fixtures.map((r) => r[5] + "-" + r[0]))];
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const dateLabel = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
  });
  const recent = history.matches.length
    ? '<section class="fg-month"><h2>Resultados do save</h2>' +
      history.matches.map((match) =>
        '<article class="fg-fixture"><time datetime="' + new Date(match.playedAt).toISOString() +
        '">' + dateLabel.format(new Date(match.playedAt)) + '</time><div><strong>' +
        esc(club) + " " + match.clubGoals + " × " + match.opponentGoals + " " +
        esc(match.opponent) + '</strong><small>Jogada offline</small></div></article>'
      ).join("") + "</section>"
    : "";
  let calendar = false;
  const fixture = (r, i) =>
    '<article class="fg-fixture' +
    (i === 0 ? " fg-next" : "") +
    '"><time>' +
    r[1] +
    "/" +
    String(r[0]).padStart(2, "0") +
    "</time><div><strong>" +
    '<span class="fl-crest-label">' +
    (window.footCrest?.(r[2], 22).outerHTML || "") +
    esc(r[2]) +
    '</span> × <span class="fl-crest-label">' +
    (window.footCrest?.(r[3], 22).outerHTML || "") +
    esc(r[3]) +
    "</span>" +
    "</strong><small>" +
    esc(r[4]) +
    "</small></div>" +
    (r[6] && !history.matches.some((match) => match.fixtureKey === r[6])
      ? '<button type="button" class="fg-friendly-action" data-friendly="' + r[6] + '">Jogar</button>'
      : "") +
    "</article>";
  function draw() {
    app.innerHTML =
      '<section class="fg-page"><div class="fg-shell"><header><span aria-hidden="true">▦</span><h1>Meus jogos</h1></header><div class="fg-tabs" role="group" aria-label="Visualização dos jogos"><button data-view="list" aria-pressed="' +
      !calendar +
      '">Lista</button><button data-view="calendar" aria-pressed="' +
      calendar +
      '">Calendário</button></div><div class="fg-stats"><div><b>' + history.wins +
      '</b>Vitórias</div><div><b>' + history.draws +
      '</b>Empates</div><div><b>' + history.losses +
      '</b>Derrotas</div><div><b>' + history.scored + " × " + history.conceded +
      '</b>Gols pró × contra</div></div>' + (!calendar ? recent : "") +
      '<p class="fg-note">Agenda da base de demonstração · não oficial</p>' +
      (fixtures.length
        ? months
            .map((key) => {
              const [y, m] = key.split("-").map(Number);
              const label = monthLabel(y, m);
              const rows = fixtures.filter((r) => r[5] === y && r[0] === m);
              const days = new Date(Date.UTC(y, Number(m), 0)).getUTCDate();
              const offset =
                (new Date(Date.UTC(y, Number(m) - 1, 1)).getUTCDay() + 6) % 7;
              return (
                '<section class="fg-month"><h2>' +
                label +
                "</h2>" +
                (calendar
                  ? '<div class="fg-calendar" aria-label="Calendário de ' +
                    label +
                    '">' +
                    ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]
                      .map((d) => "<b>" + d + "</b>")
                      .join("") +
                    "<i></i>".repeat(offset) +
                    Array.from({ length: days }, (_, i) =>
                      rows.some((r) => r[1] === i + 1)
                        ? '<button data-date="' +
                          key +
                          "-" +
                          (i + 1) +
                          '" aria-label="' +
                          (i + 1) +
                          " de " +
                          label +
                          ', exibir jogo">' +
                          (i + 1) +
                          "</button>"
                        : "<span>" + (i + 1) + "</span>",
                    ).join("") +
                    '</div><div aria-live="polite" data-result="' +
                    key +
                    '"></div>'
                  : rows.map((r) => fixture(r, fixtures.indexOf(r))).join("")) +
                "</section>"
              );
            })
            .join("")
        : '<p class="fg-empty">Nenhuma partida disponível neste save.</p>') +
      "</div></section>";
    const root = app.querySelector(".fg-page");
    const nav = window.renderFootNav?.(ctx, "career");
    if (nav && typeof nav === "object") root.append(nav);
    root.addEventListener("click", (event) => {
      const action = event.target.closest("[data-friendly]");
      if (!action) return;
      const failure = window.footOpenSavedFriendly(ctx, action.dataset.friendly);
      if (failure) ctx.toast(failure);
    });
    root.querySelectorAll("[data-view]").forEach(
      (b) =>
        (b.onclick = () => {
          calendar = b.dataset.view === "calendar";
          draw();
          app.querySelector('[data-view="' + b.dataset.view + '"]').focus();
        }),
    );
    root.querySelectorAll("[data-date]").forEach(
      (b) =>
        (b.onclick = () => {
          const [y, m, d] = b.dataset.date.split("-").map(Number);
          const rows = fixtures.filter(
            (x) => x[5] === y && x[0] === m && x[1] === d,
          );
          root.querySelector('[data-result="' + y + "-" + m + '"]').innerHTML =
            rows.map((r) => fixture(r, fixtures.indexOf(r))).join("");
        }),
    );
  }
  draw();
};
