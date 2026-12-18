window.openFootLiveTactics = (ctx) => {
  const save = ctx.activeSave || {},
    t = { ...save.tactics };
  const match = window.footMatchView(save);
  const groups = [
    [
      "game",
      "Estilo de jogo",
      [
        "Equilibrado",
        "Ataque Total",
        "Contra-ataque",
        "Retranca",
        "Posse de bola",
        "Jogo direto",
        "Jogo vertical",
        "Pressão alta",
        "Pressão pós-perda",
        "Bloco baixo",
      ],
      0,
    ],
    ["mark", "Marcação", ["Leve", "Pesada", "Muito Pesada"], 0],
    ["focus", "Foco de ataque", ["Pelo meio", "Pelas laterais"], 0],
    ["line", "Linha defensiva", ["Baixa", "Normal", "Alta"], 1],
    ["pass", "Estilo de passe", ["Curto", "Misto", "Longo"], 1],
    ["keeper", "Distribuição do goleiro", ["Curta", "Normal", "Longa"], 1],
  ];
  const stats = [
    ["Posse", ...match.possession, true],
    ["Finalizações", ...match.shots],
    ["No gol", ...match.onTarget],
  ];
  const dialog = document.createElement("dialog");
  dialog.className = "flt-dialog";
  dialog.setAttribute("aria-label", "Táticas durante a partida");
  const subCount = Array.isArray(save.demoSubs) ? save.demoSubs.length : 0;
  const formation =
    String(save.formation || "4-4-2").replace(/[–—]/g, "-").replace(/[^0-9-]/g, "") || "4-4-2";
  dialog.innerHTML =
    "<header><b>" + match.minute + "′</b><span>⇄ Trocas " +
    Math.min(subCount, 5) +
    '/5</span><button type="button" data-close aria-label="Fechar">×</button></header><div class="flt-score"><span></span><i data-away></i><strong></strong><i data-home></i><span></span></div><nav aria-label="Ações da partida"><button data-route="subs">⇄<small>Substituição</small></button><button aria-current="true">♙<small>Táticas</small></button><button data-route="guide">♟<small>Orientar</small></button><button data-route="field">◎<small>Campo</small></button></nav><div class="flt-metrics"><h2>Estatísticas (' + match.minute + '′)</h2>' +
    stats
      .map(
        ([label, a, b, pct]) =>
          '<div style="--left:' +
          (a + b ? (100 * a) / (a + b) : 50) +
          '%"><span>' +
          a +
          (pct ? "%" : "") +
          "</span><small>" +
          label +
          "</small><span>" +
          b +
          (pct ? "%" : "") +
          "</span></div>",
      )
      .join("") +
    '</div><section class="flt-section"><h2>Auxiliar técnico</h2><small>⌛ Ainda é cedo: o auxiliar está observando o jogo.</small></section><section class="flt-section"><h2>Formação</h2><button class="flt-form" data-route="formation">♙ ' +
    formation +
    " <span>⌄</span></button></section>" +
    groups
      .map(
        ([k, label, values, defaultIndex]) =>
          '<section class="flt-section"><h2>' +
          label +
          (k === "game" ? "<button data-info>ⓘ Info</button>" : "") +
          '</h2><div class="flt-choices ' +
          (k === "game" || k === "focus" ? "flt-two" : "") +
          '">' +
          values
            .map(
              (v) =>
                '<button data-key="' +
                k +
                '" data-value="' +
                v +
                '" aria-pressed="' +
                ((t[k] || values[defaultIndex]) === v) +
                '">' +
                v +
                "</button>",
            )
            .join("") +
          "</div></section>",
      )
      .join("");
  const home = save.club || "Ceará",
    away = match.opponent;
  dialog.querySelector(".flt-score strong").textContent = match.score;
  dialog.querySelector(".flt-score span:first-child").textContent = away;
  dialog.querySelector(".flt-score span:last-child").textContent = home;
  for (const [side, club] of [
    ["home", home],
    ["away", away],
  ]) {
    const el = window.footCrest?.(club, 16);
    if (el instanceof Node)
      dialog.querySelector("[data-" + side + "]").append(el);
  }
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  dialog.querySelector("[data-info]").onclick = () =>
    ctx.toast("Os ajustes ficam no save. O estilo e o foco de ataque afetam a simulação local.");
  dialog.querySelectorAll("[data-key]").forEach(
    (b) =>
      (b.onclick = () => {
        t[b.dataset.key] = b.dataset.value;
        ctx.updateCurrent({ tactics: { ...t } });
        b.parentElement
          .querySelectorAll("button")
          .forEach((x) => x.setAttribute("aria-pressed", x === b));
      }),
  );
  dialog.querySelectorAll("[data-route]").forEach(
    (b) =>
      (b.onclick = () => {
        const key = b.dataset.route;
        const helper = {
          subs: window.openFootSubstitutions,
          guide: window.openFootTouchline,
          field: window.openFootLiveField,
          formation: window.openFootFormation,
        }[key];
        dialog.close();
        if (typeof helper !== "function")
          return ctx.go(key === "formation" ? "tactics" : "liveMatch");
        if (key === "formation") {
          helper(ctx, (value) => {
            if (typeof value === "string")
              ctx.updateCurrent({ formation: value });
            window.openFootLiveTactics(ctx);
          });
          return;
        }
        helper(ctx);
      }),
  );
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
};
