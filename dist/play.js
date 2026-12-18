window.renderFootPlay = function (app, ctx) {
  const save = ctx.activeSave ?? {};
  const club = save.club || "Seu clube";
  const ceara = club === "Ceará";
  const noClub = club === "Sem clube";
  const year = [save.season, save.year].find((value) =>
    Number.isInteger(value) && value > 1900 && value < 2200,
  ) || 2027;

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function action(label, hint, symbol, cls, callback) {
    const button = element("button", "fp-action " + cls);
    const icon = element("span", "fp-action-icon", symbol);
    icon.setAttribute("aria-hidden", "true");
    const arrow = element("span", "fp-arrow", "›");
    arrow.setAttribute("aria-hidden", "true");
    const body = element("span", "fp-action-body");
    body.append(element("strong", "", label), element("small", "", hint));
    button.type = "button";
    button.append(icon, body, arrow);
    button.onclick = callback;
    return button;
  }

  const root = element("section", "fp-screen");
  const wrap = element("div", "fp-wrap");
  const hero = element("header", "fp-hero");
  const shield = element("div", "fp-shield");
  const crest = !noClub && window.footCrest?.(club, 98);
  if (crest) shield.append(crest);
  hero.append(
    shield,
    element("p", "fp-club", club),
    element("small", "fp-season-label", "Temporada"),
    element("h1", "", String(year)),
    element("p", "fp-intro", noClub
      ? "Encontre um clube para começar sua carreira."
      : "Pré-temporada: ajuste o elenco, o mercado e as finanças antes de começar."),
  );
  wrap.append(hero);

  if (noClub) {
    wrap.append(action("Vagas no mercado", "Veja as oportunidades disponíveis.", "▣", "fp-primary", () => ctx.go("market")));
  } else {
    const metrics = element("div", "fp-metrics");
    for (const [label, value] of [["Elenco", ceara ? "28" : "—"], ["Força média", ceara ? "34" : "—"], ["Finanças", ceara ? "€ 13,9M" : "—"]]) {
      const metric = element("div", "fp-panel");
      metric.append(element("small", "", label), element("strong", "", value));
      metrics.append(metric);
    }

    const fixture = element("article", "fp-match fp-panel");
    const date = element("div", "fp-date");
    date.append(element("small", "", "Estreia"), element("strong", "", ceara ? "Dom., 10/01" : "A confirmar"));
    const opponent = element("div", "fp-opponent");
    const awayCrest = ceara && window.footCrest?.("Iguatu", 34);
    if (awayCrest) opponent.append(awayCrest);
    const description = element("div", "");
    description.append(element("strong", "", ceara ? "Iguatu" : "Adversário"), element("small", "", ceara ? "Cearense" : "Amistoso"));
    opponent.append(description);
    const calendar = element("button", "fp-calendar", "▦");
    calendar.type = "button";
    calendar.setAttribute("aria-label", "Meus jogos");
    calendar.onclick = () => ctx.go("games");
    fixture.append(date, opponent, calendar);
    wrap.append(metrics, fixture,
      action("Ir direto para a estreia", "Abra a preparação da primeira partida.", "⚽", "fp-primary", () => ctx.go("match")),
      action("Preparar o time", "Veja o elenco antes de entrar em campo.", "⚒", "fp-secondary", () => ctx.go("roster")),
    );
  }
  root.append(wrap);
  const nav = window.renderFootNav?.(ctx, "play");
  if (nav) root.append(nav);
  app.replaceChildren(root);
};
