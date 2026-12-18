(() => {
  const shouts = [
    ["♧", "Incentivar", "O jogo só acaba quando termina."],
    ["⚐", "Cobrar mais", "Treino é treino, jogo é jogo."],
    ["♨", "Pilhar o time", "Futebol se joga com o coração."],
    ["◉", "Concentração", "Cabeça no lugar, olho na bola."],
    ["☺", "Elogiar", "Time que está ganhando não se mexe."],
    ["✋", "Acalmar", "Devagar se vai ao longe."],
  ];
  const orders = [
    ["▣", "Fechar a casinha", "Primeiro não tomar, depois fazer."],
    ["⌛", "Fazer cera", "Catimba também ganha jogo."],
    ["➤", "Ligação direta", "Do goleiro para o centroavante."],
    ["☂", "Chuveirinho", "Joga na área que alguém resolve."],
    ["⇄", "Toque de bola", "Quem tem a bola não leva gol."],
    ["ϟ", "Abafa", "Quem não faz, leva."],
    ["♧", "Bola pro mato", "Bola pro mato que o jogo é de campeonato."],
  ];
  const cards = (items) =>
    '<div class="ftl-grid">' +
    items
      .map(
        ([icon, name, sub]) =>
          '<button type="button" data-order="' +
          name +
          '"><i aria-hidden="true">' +
          icon +
          "</i><span><b>" +
          name +
          "</b><small>" +
          sub +
          "</small></span></button>",
      )
      .join("") +
    "</div>";
  window.openFootTouchline = function (ctx) {
    if (document.querySelector(".ftl-dialog")) return;
    const s = ctx.activeSave ?? {},
      match = s.liveMatch ?? s.match ?? {},
      club = s.club || "Ceará",
      rival = match.opponent || "Iguatu";
    const minute = Number.isFinite(match.minute) ? match.minute : 0,
      swaps = Array.isArray(ctx.activeSave?.demoSubs)
        ? ctx.activeSave.demoSubs.length
        : 0;
    const el = document.createElement("dialog");
    el.className = "ftl-dialog";
    el.setAttribute("aria-label", "Orientar o time");
    el.innerHTML =
      "<header><strong>" +
      minute +
      '′</strong><button type="button" class="ftl-swaps" data-tab="subs">⇄ Trocas <b>' +
      swaps +
      '/5</b></button><button type="button" aria-label="Fechar" data-tab="close">×</button></header><div class="ftl-score"><span></span><b></b><span></span></div><div class="ftl-tabs" role="group" aria-label="Ações da partida"><button type="button" data-tab="subs">⇄<small>Substituição</small></button><button type="button" data-tab="tactics">▤<small>Táticas</small></button><button type="button" aria-pressed="true">♙<small>Orientar</small></button><button type="button" data-tab="liveMatch">⚽<small>Campo</small></button></div><main><div class="ftl-head"><h2>Gritos da beira do campo</h2><button type="button" data-info aria-expanded="false" aria-controls="ftl-info">ⓘ Info</button></div><p>Vale uma orientação por vez. Toque de novo para cancelar.</p><p id="ftl-info" hidden>A orientação fica no save e influencia as próximas jogadas da partida offline.</p>' +
      cards(shouts) +
      "<h2>Ordens de jogo</h2><p>Valem até você trocar.</p>" +
      cards(orders) +
      "</main>";
    const [away, home] = el.querySelectorAll(".ftl-score > span");
    away.append(document.createTextNode(rival));
    home.append(document.createTextNode(club));
    if (window.footCrest) {
      away.append(window.footCrest(rival, 21));
      home.prepend(window.footCrest(club, 21));
    }
    el.querySelector(".ftl-score > b").textContent =
      (match.awayScore ?? 0) + " × " + (match.homeScore ?? 0);
    let selected = s.touchlineOrder ?? null;
    const controls = [...el.querySelectorAll("[data-order]")];
    function apply() {
      controls.forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.order === selected)),
      );
    }
    controls.forEach(
      (b) =>
        (b.onclick = () => {
          const next = selected === b.dataset.order ? null : b.dataset.order;
          if (ctx.updateCurrent({ touchlineOrder: next }) === false) return;
          selected = next;
          apply();
        }),
    );
    el.querySelectorAll("[data-tab]").forEach(
      (b) =>
        (b.onclick = () => {
          const tab = b.dataset.tab;
          if (tab === "subs") {
            if (window.openFootSubstitutions) {
              el.close();
              window.openFootSubstitutions(ctx);
            }
            return;
          }
          el.close();
          if (tab === "tactics" && window.openFootLiveTactics)
            return window.openFootLiveTactics(ctx);
          if (tab === "liveMatch" && window.openFootLiveField)
            return window.openFootLiveField(ctx);
          if (tab !== "close") ctx.go(tab);
        }),
    );
    const info = el.querySelector("[data-info]"),
      details = el.querySelector("#ftl-info");
    info.onclick = () => {
      details.hidden = !details.hidden;
      info.setAttribute("aria-expanded", String(!details.hidden));
    };
    apply();
    document.body.append(el);
    el.addEventListener("close", () => el.remove());
    el.showModal();
  };
})();
