window.renderFootMatch3D = function (app, ctx) {
  const club = ctx.activeSave?.club || "Ceará",
    opponent =
      ctx.activeSave?.opponent ||
      (/cear[aá]/i.test(club) ? "Iguatu" : "Adversário");
  app.innerHTML =
    '<main class="fl-m3"><div class="fl-m3-competition"><button type="button" data-back aria-label="Voltar à partida">‹ Voltar</button><span>♜ <span data-competition></span></span><span>1ºT · 7′</span></div><header class="fl-m3-score"><span class="fl-m3-home"></span><strong>0 × 0</strong><span class="fl-m3-away"></span></header><p class="fl-m3-status" aria-live="polite">Pausado · Perspectiva 3D de demonstração</p><figure><img src="match-media/stadium-perspective.svg" alt="Vista em perspectiva do gramado, da área e dos jogadores" width="390" height="610"><i class="fl-m3-rain" aria-hidden="true"></i></figure><section class="fl-m3-controls" aria-label="Controles da partida"></section><dialog><form method="dialog"><h2></h2><p></p><button>Fechar</button></form></dialog></main>';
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
    opponent === "Iguatu" ? "Cearense · 1ª Rodada" : "Prévia da estreia";
  let paused = true;
  function details(title, body) {
    q("dialog h2").textContent = title;
    q("dialog p").textContent = body;
    q("dialog").showModal();
  }
  const actions = [
    [
      "Retomar",
      (b) => {
        paused = !paused;
        root.dataset.playing = String(!paused);
        b.textContent = paused ? "▶ Retomar" : "⏸ Pausar";
        q(".fl-m3-status").textContent =
          (paused ? "Pausado" : "Animação em andamento") +
          " · Perspectiva 3D de demonstração";
      },
    ],
    [
      "Highlights",
      () =>
        details("Highlights", "Não há lances registrados nesta demonstração."),
    ],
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
    if (i === 5 || i === 7) b.setAttribute("aria-pressed", "false");
    b.onclick = () => action(b);
    q(".fl-m3-controls").append(b);
  });
};
