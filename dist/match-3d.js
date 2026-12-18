window.renderFootMatch3D = function (app, ctx) {
  const club = ctx.activeSave?.club || "Ceará",
    opponent =
      ctx.activeSave?.liveMatch?.opponent ||
      (/cear[aá]/i.test(club) ? "Iguatu" : "Adversário");
  app.innerHTML =
    '<main class="fl-m3"><div class="fl-m3-competition"><button type="button" data-back aria-label="Voltar à partida">‹ Voltar</button><span>♜ <span data-competition></span></span><span data-clock>1ºT · 0′</span></div><header class="fl-m3-score"><span class="fl-m3-home"></span><strong data-score>0 × 0</strong><span class="fl-m3-away"></span></header><p class="fl-m3-status" aria-live="polite">À espera do início · Perspectiva ilustrada</p><figure><img src="match-media/stadium-perspective.svg" alt="Vista em perspectiva do gramado, da área e dos jogadores" width="390" height="610"><i class="fl-m3-rain" aria-hidden="true"></i><span class="fl-m3-ball" aria-hidden="true">⚽</span></figure><section class="fl-m3-controls" aria-label="Controles da partida"></section></main>';
  const root = app.firstElementChild,
    q = (s) => root.querySelector(s),
    hero = [q(".fl-m3-home"), q(".fl-m3-away")];
  [opponent, club].forEach((n, i) => {
    if (window.footCrest) hero[i].append(window.footCrest(n, 26));
    hero[i].append(n === "Iguatu" ? "IGU" : n === "Ceará" ? "CEA" : n);
  });
  root.classList.add("fl-m3-updated");
  q("[data-back]").onclick = () => ctx.go("liveMatch");
  q("[data-competition]").textContent =
    opponent === "Iguatu" && !ctx.activeSave?.liveMatch?.fixtureKey ? "Cearense · 1ª Rodada" : "Partida amistosa";
  let play;
  const visual = window.footMatchCamera.startCameraMatch(root, ctx, opponent, ({
    match, running, period, status, highlight,
  }) => {
    q("[data-clock]").textContent = period + " · " + match.minute + "′";
    q("[data-score]").textContent = match.awayScore + " × " + match.homeScore;
    root.dataset.playing = String(running);
    play.disabled = match.minute >= 90;
    play.textContent = running ? "⏸ Pausar" : "▶ Retomar";
    const message = highlight?.minute === match.minute && highlight.goal && running
      ? "Gol! " + (highlight.side ? club : opponent)
      : status + " · Perspectiva ilustrada";
    const label = q(".fl-m3-status");
    if (label.textContent !== message) label.textContent = message;
    const y = 26 + 0.58 * (highlight?.y ?? 50);
    const x = 50 + ((highlight?.x ?? 50) - 50) * (0.38 + y / 160);
    q(".fl-m3-ball").style.left = x + "%";
    q(".fl-m3-ball").style.top = y + "%";
  });
  const actions = [
    ["Retomar", () => visual.toggle()],
    ["Melhores momentos", (b) =>
      window.footMatchCamera.showCameraHighlights(root, visual.highlights(club), b)],
    ["Sub", () => window.openFootSubstitutions?.(ctx)],
    ["Táticas", () => window.openFootLiveTactics?.(ctx)],
    ["Orientar", () => window.openFootTouchline?.(ctx)],
    [
      "Visual",
      (b) => {
        root.classList.toggle("fl-m3-clear");
        b.setAttribute(
          "aria-pressed",
          String(root.classList.contains("fl-m3-clear")),
        );
      },
    ],
    ["Rodada", () => ctx.go("liveMatch")],
    [
      "Campo",
      (b) => {
        root.classList.toggle("fl-m3-closeup");
        b.setAttribute(
          "aria-pressed",
          String(root.classList.contains("fl-m3-closeup")),
        );
      },
    ],
    ["Câmera", () => ctx.go("match2d")],
  ];
  actions.forEach(([label, action], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = i === 0 ? "▶ " + label : label;
    if (i === 0) play = b;
    if (i === 5 || i === 7) b.setAttribute("aria-pressed", "false");
    b.onclick = () => action(b);
    q(".fl-m3-controls").append(b);
  });
  visual.refresh();
};
