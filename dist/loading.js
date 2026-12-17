window.renderFootLoading = function (app, ctx) {
  const save = ctx.activeSave || {},
    phase = ctx.loadingPhase || 1,
    club = String(save.club || "").trim(),
    nation = String(save.clubCountry || "").trim();
  const brazil = /^(brasil|brazil|bra)$/i.test(nation) || /^ceará$/i.test(club),
    showCrests = ctx.prefs?.crests !== false;
  app.innerHTML =
    '<main class="fl-load"><div class="fl-load-watermark" aria-hidden="true"></div><section class="fl-load-body" role="status" aria-live="polite"><p class="fl-load-club"></p><h1>Criando mundo...</h1><div class="fl-load-ring"><span class="fl-load-crest"></span></div><ul><li><span aria-hidden="true"></span>Montando elencos e calendários</li><li><span aria-hidden="true"></span>Abrindo o clube</li></ul></section><p class="fl-load-foot">O progresso fica neste navegador.</p></main>';
  const root = app.firstElementChild,
    watermark = root.querySelector(".fl-load-watermark");
  root.dataset.phase = phase;
  if (brazil && ctx.prefs?.flags !== false) root.dataset.brazil = "true";
  root.querySelector(".fl-load-club").textContent = [
    brazil && ctx.prefs?.flags !== false ? "🇧🇷" : "",
    club,
    nation ? "· " + nation : "",
  ]
    .filter(Boolean)
    .join(" ");
  const center = root.querySelector(".fl-load-crest");
  if (showCrests && window.footCrest && club && club !== "Sem clube")
    center.replaceWith(window.footCrest(club, 44));
  else
    center.textContent =
      club
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 3)
        .map((x) => Array.from(x)[0])
        .join("")
        .toLocaleUpperCase("pt-BR") || "FL";
  if (showCrests && window.footCrest) {
    const clubs = brazil
      ? [
          "Internacional",
          "Ponte Preta",
          "Ceará",
          "Goiás",
          "Palmeiras",
          "Avaí",
          "Fortaleza",
          "Flamengo",
          "Santos",
          "Botafogo",
          "CRB",
          "Náutico",
          "Remo",
          "Criciúma",
        ]
      : [
          "Arsenal",
          "Real Madrid",
          "Bayern Munique",
          "Milan",
          "Inter de Milão",
          "Liverpool",
          "Barcelona",
          "Chelsea",
          "Manchester City",
          "Juventus",
          "PSG",
          "Dortmund",
          "Tottenham",
          "Manchester United",
        ];
    for (let i = 0; i < 98; i++)
      watermark.append(
        window.footCrest(
          clubs[(i + Math.floor(i / 14) * 3) % clubs.length],
          29,
        ),
      );
  }
};
