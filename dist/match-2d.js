window.renderFootMatch2D = (app, ctx) => {
  const club = ctx.activeSave?.club || "Ceará",
    opp = /cear[aá]/i.test(club) ? "Iguatu" : "Adversário";
  const short = (n) =>
    n === "Iguatu"
      ? "IGU"
      : /cear[aá]/i.test(n)
        ? "CEA"
        : n
            .trim()
            .slice(0, 3)
            .toUpperCase()
            .replace(/[^\p{L}]/gu, "");
  const players = [
    [45, 6, "1", "Rafael", 0],
    [36, 21, "4", "Mineiro", 1],
    [54, 22, "5", "Hudson", 1],
    [65, 25, "8", "López", 0],
    [70, 25, "6", "Vina", 0],
    [41, 28, "9", "Leandro", 1],
    [44, 36, "10", "Thalisson", 1],
    [9, 39, "3", "Sávio", 0],
    [27, 38, "7", "Araújo", 0],
    [37, 39, "19", "Richardson", 0],
    [57, 37, "23", "Zanocelo", 0],
    [60, 46, "11", "Lucca", 0],
    [32, 48, "2", "Paulo", 1],
    [42, 49, "14", "Éder", 0],
    [49, 49, "26", "Klaivert", 1],
    [61, 49, "21", "Pindoretama", 1],
    [17, 51, "6", "Pedrinho", 1],
    [83, 48, "2", "Ramos", 0],
    [45, 90, "12", "Costa", 2],
  ];
  app.innerHTML =
    '<section class="m2-screen"><div class="m2-wrap"><div class="m2-competition"><span>♜ ' +
    (opp === "Iguatu" ? "Cearense · 1ª Rodada" : "Prévia da estreia") +
    '</span><button data-mute aria-label="Som da prévia" aria-pressed="false">◖))</button></div><header class="m2-score"><span><b>●</b> 7′</span><div><span>' +
    short(opp) +
    '</span><i data-crest="opp"></i><strong>0 × 0</strong><i data-crest="club"></i><span>' +
    short(club) +
    '</span><em>↑</em></div><span>1ºT</span></header><div class="m2-field"><div class="m2-grass"><div class="m2-box m2-top"><i></i></div><div class="m2-mid"></div><div class="m2-box m2-bottom"><i></i></div><div class="m2-attack">ATAQUE <i></i></div><span class="m2-ball" aria-hidden="true">⚽</span>' +
    players
      .map(
        ([x, y, n, label, team]) =>
          '<div class="m2-player m2-team' +
          team +
          '" style="left:' +
          x +
          "%;top:" +
          y +
          '%"><b>' +
          n +
          "</b><small>" +
          label +
          "</small></div>",
      )
      .join("") +
    '</div><button class="m2-share" data-action="share" aria-label="Opções da visualização">∴</button></div><div class="m2-status"><span aria-hidden="true">⚽</span><strong data-status>PRÉVIA PAUSADA</strong><small>EXEMPLO</small></div><div class="m2-controls"><div><button data-action="play">▶<small>Retomar</small></button><button data-action="highlights">▤<small>Melhores momentos</small></button></div><div><button data-action="sub">⇄<small>0/5</small></button><button data-action="tactics">♙<small>Táticas</small></button><button data-action="guide">♟<small>Orientar</small></button></div><div><button data-action="visual">◎<small>Visual</small></button><button data-action="round">♜<small>Rodada</small></button><button data-action="field">⚽<small>Campo</small></button><button data-action="camera" aria-current="true">2D / 3D<small>Câmera</small></button></div></div></div></section>';
  const root = app.querySelector(".m2-screen");
  if (opp === "Iguatu" && ctx.prefs?.photos !== false) {
    const ix = {
      Mineiro: 9,
      López: 10,
      Vina: 8,
      Sávio: 1,
      Araújo: 7,
      Richardson: 5,
      Zanocelo: 6,
      Éder: 2,
      Ramos: 4,
      Costa: 0,
      Lucca: 21,
    };
    root.querySelectorAll(".m2-player").forEach((el) => {
      const i = ix[el.querySelector("small").textContent];
      if (i !== undefined) {
        el.classList.add("m2-face");
        el.style.setProperty("--face-x", (i * 100) / 21 + "%");
      }
    });
  }
  const subCounter = root.querySelector("[data-action=sub] small");
  const refreshCount = () => {
    subCounter.textContent =
      (Array.isArray(ctx.activeSave?.demoSubs)
        ? ctx.activeSave.demoSubs.length
        : 0) + "/5";
  };
  refreshCount();
  for (const [k, n] of [
    ["opp", opp],
    ["club", club],
  ]) {
    const crest = window.footCrest?.(n, 16);
    if (crest && typeof crest === "object")
      root.querySelector('[data-crest="' + k + '"]').append(crest);
  }
  const status = root.querySelector("[data-status]");
  let playing = false;
  root.querySelector("[data-mute]").onclick = () =>
    ctx.toast("A prévia do protótipo não tem áudio.");
  root.querySelectorAll("[data-action]").forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.action;
        if (k === "play") {
          playing = !playing;
          root.classList.toggle("m2-playing", playing);
          b.innerHTML = playing
            ? "Ⅱ<small>Pausar</small>"
            : "▶<small>Retomar</small>";
          status.textContent = playing ? "BOLA ROLANDO" : "PRÉVIA PAUSADA";
          return;
        }
        if (k === "tactics") return window.openFootLiveTactics?.(ctx);
        if (k === "sub")
          return window.openFootSubstitutions?.(ctx, refreshCount);
        if (k === "guide") return window.openFootTouchline?.(ctx);
        if (k === "camera") return ctx.go("match3d");
        if (["visual", "round", "camera"].includes(k))
          return ctx.go("liveMatch");
        if (k === "field") {
          root
            .querySelector(".m2-field")
            .scrollIntoView({ block: "nearest", behavior: "instant" });
          return;
        }
        ctx.toast(
          {
            sub: "Substituições não são executadas na prévia.",
            guide: "Orientações não alteram a prévia.",
            highlights: "Esta prévia ainda não tem melhores momentos.",
            share: "Visualização ilustrativa do protótipo.",
          }[k],
        );
      }),
  );
};
