// Both camera views advance the same saved match as the match summary.
(() => {
  function startCameraMatch(root, ctx, opponent, render) {
    const engine = window.footMatchEngine;
    const saved = ctx.activeSave?.liveMatch;
    const fresh = () =>
      engine.createMatch(Date.now() ^ Math.floor(Math.random() * 4294967296), opponent);
    let current = saved?.version === 1 ? saved : fresh();
    let running = false, interval = current.minute === 45, timer = null;
    const voice = document.createElement("span");
    voice.className = "flv-sr-only";
    voice.setAttribute("role", "status");
    root.append(voice);

    function stop() {
      clearTimeout(timer);
      timer = null;
      running = false;
    }

    function schedule() {
      timer = setTimeout(tick, 440);
    }

    function tick() {
      if (!running || !root.isConnected) return stop();
      if (document.querySelector("dialog[open]")) return schedule();
      const next = engine.stepMatch(current, ctx.activeSave);
      const patch = { liveMatch: next };
      if (current.minute < 90 && next.minute === 90) {
        const previous = Array.isArray(ctx.activeSave?.matchHistory)
          ? ctx.activeSave.matchHistory : [];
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
        current = next;
        voice.textContent = window.footReportMatchTick?.(current, ctx) || "";
        interval = current.minute === 45;
        if (interval || current.minute >= 90) stop();
      }
      refresh();
      if (running) schedule();
    }

    function refresh() {
      render({
        match: current,
        running,
        period: current.minute >= 90 ? "FIM" : current.minute > 45 ? "2ºT" : "1ºT",
        status: current.minute >= 90 ? "Fim de jogo"
          : interval ? "Intervalo" : running ? "Bola rolando"
          : current.minute ? "Partida pausada" : "À espera do início",
        highlight: current.chances.at(-1),
      });
    }

    return {
      refresh,
      toggle() {
        if (current.minute >= 90) return;
        if (running) stop();
        else {
          window.footPrimeMatchAudio?.(ctx.prefs);
          if (!current.minute) voice.textContent = window.footMatchFeedback?.({ kickoff: true, minute: 0 }, ctx.prefs) || "";
          running = true;
          interval = false;
          schedule();
        }
        refresh();
      },
      highlights(club) {
        return current.chances.slice(-12).reverse().map(({ minute, side, goal, onTarget }) =>
          minute + "′ · " + (side ? club : current.opponent) + " · " +
          (goal ? "Gol!" : onTarget ? "Finalização no gol" : "Finalização para fora")
        );
      },
    };
  }

  function showCameraHighlights(root, items, trigger) {
    if (root.querySelector("dialog[open]")) return;
    const dialog = document.createElement("dialog");
    dialog.className = "football-camera-highlights";
    dialog.setAttribute("aria-label", "Melhores momentos");
    const title = document.createElement("h2");
    title.textContent = "Melhores momentos";
    dialog.append(title);
    if (items.length) {
      const list = document.createElement("ol");
      for (const text of items) {
        const item = document.createElement("li");
        item.textContent = text;
        list.append(item);
      }
      dialog.append(list);
    } else {
      const empty = document.createElement("p");
      empty.textContent = "Ainda não houve finalizações nesta partida.";
      dialog.append(empty);
    }
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Fechar";
    close.onclick = () => dialog.close();
    dialog.append(close);
    dialog.addEventListener("close", () => {
      dialog.remove();
      trigger?.focus();
    });
    root.append(dialog);
    dialog.showModal();
  }

  window.footMatchCamera = { startCameraMatch, showCameraHighlights };
})();

window.renderFootMatch2D = (app, ctx) => {
  const club = ctx.activeSave?.club || "Ceará",
    opp = ctx.activeSave?.liveMatch?.opponent || (/cear[aá]/i.test(club) ? "Iguatu" : "Adversário");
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
  const lineup = opp === "Iguatu" ? players : players.map(([x, y, n, , team]) =>
    [x, y, n, "Jogador " + n, team]
  );
  app.innerHTML =
    '<section class="m2-screen"><div class="m2-wrap"><div class="m2-competition"><span>♜ ' +
    (opp === "Iguatu" && !ctx.activeSave?.liveMatch?.fixtureKey ? "Cearense · 1ª Rodada" : "Partida amistosa") +
    '</span><button data-mute aria-label="Som da visualização" aria-pressed="false">◖))</button></div><header class="m2-score"><span><b>●</b> <time data-minute>0′</time></span><div><span>' +
    short(opp) +
    '</span><i data-crest="opp"></i><strong data-score>0 × 0</strong><i data-crest="club"></i><span>' +
    short(club) +
    '</span><em>↑</em></div><span data-period>1ºT</span></header><div class="m2-field"><div class="m2-grass"><div class="m2-box m2-top"><i></i></div><div class="m2-mid"></div><div class="m2-box m2-bottom"><i></i></div><div class="m2-attack">ATAQUE <i></i></div><span class="m2-ball" aria-hidden="true">⚽</span>' +
    lineup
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
    '</div><button class="m2-share" data-action="share" aria-label="Opções da visualização">∴</button></div><div class="m2-status"><span aria-hidden="true">⚽</span><strong data-status>À ESPERA DO INÍCIO</strong><small>2D</small></div><div class="m2-controls"><div><button data-action="play">▶<small>Retomar</small></button><button data-action="highlights">▤<small>Melhores momentos</small></button></div><div><button data-action="sub">⇄<small>0/5</small></button><button data-action="tactics">♙<small>Táticas</small></button><button data-action="guide">♟<small>Orientar</small></button></div><div><button data-action="visual">◎<small>Visual</small></button><button data-action="round">♜<small>Rodada</small></button><button data-action="field">⚽<small>Campo</small></button><button data-action="camera" aria-current="true">2D / 3D<small>Câmera</small></button></div></div></div></section>';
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
  const play = root.querySelector("[data-action=play]");
  const ball = root.querySelector(".m2-ball");
  const visual = window.footMatchCamera.startCameraMatch(root, ctx, opp, ({
    match, running, period, status: phase, highlight,
  }) => {
    root.querySelector("[data-minute]").textContent = match.minute + "′";
    root.querySelector("[data-score]").textContent = match.awayScore + " × " + match.homeScore;
    root.querySelector("[data-period]").textContent = period;
    root.classList.toggle("m2-playing", running);
    play.disabled = match.minute >= 90;
    const label = running ? "Ⅱ<small>Pausar</small>" : "▶<small>Retomar</small>";
    if (play.innerHTML !== label) play.innerHTML = label;
    const message = highlight?.minute === match.minute && highlight.goal && running
      ? "GOL! " + (highlight.side ? club : opp)
      : phase.toLocaleUpperCase("pt-BR");
    if (status.textContent !== message) status.textContent = message;
    ball.style.left = (highlight?.x ?? 50) + "%";
    ball.style.top = (highlight?.y ?? 50) + "%";
  });
  visual.refresh();
  root.querySelector("[data-mute]").onclick = () =>
    ctx.toast("A visualização não tem áudio.");
  root.querySelectorAll("[data-action]").forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.action;
        if (k === "play") return visual.toggle();
        if (k === "highlights") {
          return window.footMatchCamera.showCameraHighlights(root, visual.highlights(club), b);
        }
        if (k === "tactics") return window.openFootLiveTactics?.(ctx);
        if (k === "sub")
          return window.openFootSubstitutions?.(ctx, refreshCount);
        if (k === "guide") return window.openFootTouchline?.(ctx);
        if (k === "camera") return ctx.go("match3d");
        if (["visual", "round"].includes(k))
          return ctx.go("liveMatch");
        if (k === "field") {
          root
            .querySelector(".m2-field")
            .scrollIntoView({ block: "nearest", behavior: "instant" });
          return;
        }
        if (k === "share") ctx.toast("Posições ilustrativas; placar e lances da partida real do save.");
      }),
  );
};
