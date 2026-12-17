window.renderFootGames = (app, ctx) => {
  const club = String(ctx.activeSave?.club || "");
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
  const saveYear = Number(ctx.activeSave?.year) || 2026;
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
      "Amistoso · criado no protótipo",
      dt.getUTCFullYear(),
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
    "</small></div></article>";
  function draw() {
    app.innerHTML =
      '<section class="fg-page"><div class="fg-shell"><header><span aria-hidden="true">▦</span><h1>Meus jogos</h1></header><div class="fg-tabs" role="group" aria-label="Visualização dos jogos"><button data-view="list" aria-pressed="' +
      !calendar +
      '">Lista</button><button data-view="calendar" aria-pressed="' +
      calendar +
      '">Calendário</button></div><div class="fg-stats"><div><b>0</b>Vitórias</div><div><b>0</b>Empates</div><div><b>0</b>Derrotas</div><div><b>0 × 0</b>Gols pró × contra</div></div><p class="fg-note">Agenda ilustrativa do protótipo · não oficial</p>' +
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
