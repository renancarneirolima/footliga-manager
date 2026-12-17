window.renderFootPlay = function (app, ctx) {
  const save = ctx.activeSave;
  const club = save?.club || "Seu clube";
  const initials = club
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => w.charAt(0))
    .join("")
    .toUpperCase();
  const rawYear = Number(save?.year);
  const year =
    Number.isInteger(rawYear) && rawYear > 1900 && rawYear < 2200
      ? rawYear
      : 2026;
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
  const crest =
    '<div class="fp-shield" aria-hidden="true"><svg viewBox="0 0 60 70" fill="none"><path d="M30 4 54 11v20c0 15-12 25-24 34C18 56 6 46 6 31V11z" fill="#232e25" stroke="#8ed465" stroke-width="3"/><path d="M19 11v35m22-35v35" stroke="#79c64e" opacity=".45" stroke-width="4"/></svg><b>' +
    esc(initials) +
    "</b></div>";
  let fixture = false;
  function draw() {
    app.innerHTML =
      '<section class="fp-screen"><div class="fp-wrap"><header class="fp-hero">' +
      crest +
      "<p>" +
      esc(club) +
      "</p><h1>" +
      year +
      '</h1><small>INÍCIO DE TEMPORADA</small></header><div class="fp-metrics"><div><strong>0</strong><small>JOGOS</small></div><div><strong>0</strong><small>VITÓRIAS</small></div><div><strong>0</strong><small>GOLS</small></div></div><article class="fp-match"><span class="fp-tag">DEMONSTRAÇÃO</span><h2>' +
      (fixture ? "Prévia da estreia" : "Sua estreia") +
      "</h2><p>" +
      esc(club) +
      ' <b class="fp-vs">×</b> Adversário da estreia</p>' +
      (fixture
        ? '<p class="fp-note">Esta tela demonstra o pré-jogo. Não há simulação de partida no protótipo.</p><button class="fp-secondary" data-action="back">Voltar à temporada</button>'
        : '<button class="fp-primary" data-action="debut">Ir direto para a estreia</button><button class="fp-secondary" data-action="roster">Preparar o time</button>') +
      "</article></div></section>";
    const section = app.querySelector(".fp-screen");
    if (window.footCrest)
      section
        .querySelector(".fp-shield")
        .replaceWith(window.footCrest(club, 68));
    if (typeof window.renderFootNav === "function") {
      const nav = window.renderFootNav(ctx, "play");
      if (nav instanceof Node) section.append(nav);
    }
    section.querySelectorAll("[data-action]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        if (action === "roster") return ctx.go("roster");
        if (action === "debut") return ctx.go("match");
        fixture = action === "debut";
        draw();
        const heading = app.querySelector(".fp-match h2");
        heading.tabIndex = -1;
        heading.focus();
      }),
    );
  }
  draw();
};
