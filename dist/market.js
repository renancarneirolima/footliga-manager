(() => {
  const bag =
    '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="6" width="20" height="15" rx="2"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M2 12h20m-13 0v2h6v-2"/></svg>';
  window.renderFootMarket = (app, ctx) => {
    const save = ctx.activeSave || {},
      countries = [
        ...new Set(
          (Array.isArray(save.countries)
            ? save.countries
            : [save.clubCountry]
          ).filter((c) => typeof c === "string" && c),
        ),
      ].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const catalog = window.footCatalog || {};
    app.innerHTML =
      '<div class="fl-market"><header>' +
      bag +
      '<h1>Vagas no mercado</h1></header><div class="fm-body"><div class="fm-status"><p>Reputação do técnico: <strong></strong> · Nenhuma sondagem em andamento</p><button type="button" data-info aria-expanded="false" aria-controls="fm-info">ⓘ Info</button></div><p id="fm-info" hidden>O país de interesse fica registrado no save. Neste protótipo, o mercado não simula demissões, vagas ou convites.</p><label class="fm-field">País de interesse <select><option value="">Nenhum</option></select></label><p class="fm-note"></p><div class="fm-switch"><button type="button" aria-pressed="true">Vagas abertas</button><button type="button" aria-pressed="false">Todos os clubes</button></div><div class="fm-results" aria-live="polite"></div></div></div>';
    const root = app.querySelector(".fl-market"),
      results = root.querySelector(".fm-results"),
      buttons = [...root.querySelectorAll(".fm-switch button")],
      select = root.querySelector("select");
    let all = false;
    root.querySelector("strong").textContent = save.reputation || "Pelo clube";
    root.querySelector(".fm-note").textContent =
      "Países ativos neste save: " +
      countries.length +
      ". Para jogar em outros países, inclua as ligas em um novo jogo.";
    countries.forEach((c) => select.add(new Option(c, c)));
    select.value = countries.includes(save.interestCountry)
      ? save.interestCountry
      : "";
    select.addEventListener("change", () =>
      ctx.updateCurrent?.({ interestCountry: select.value }),
    );
    const info = root.querySelector("[data-info]");
    info.onclick = () => {
      const open = info.getAttribute("aria-expanded") === "true";
      info.setAttribute("aria-expanded", String(!open));
      root.querySelector("#fm-info").hidden = open;
    };
    function draw() {
      buttons.forEach((b, i) =>
        b.setAttribute("aria-pressed", String(all === Boolean(i))),
      );
      if (!all) {
        results.className = "fm-results";
        results.innerHTML =
          '<div class="fm-empty"><div>' +
          bag +
          "</div><p>Nenhuma vaga aberta agora.<br>As trocas de técnico não são simuladas nesta versão.</p></div>";
        return;
      }
      results.className = "fm-results fm-all";
      results.replaceChildren();
      const title = document.createElement("p");
      title.textContent = "Clubes da amostra neste save";
      results.append(title);
      for (const country of countries) {
        const teams = Array.isArray(catalog[country])
          ? catalog[country].slice(1)
          : save.clubCountry === country && save.club !== "Sem clube"
            ? [save.club]
            : [];
        if (!teams.length) continue;
        const section = document.createElement("section"),
          heading = document.createElement("h2"),
          list = document.createElement("ul");
        heading.textContent = country;
        for (const team of teams) {
          const li = document.createElement("li");
          li.textContent = team;
          list.append(li);
        }
        section.append(heading, list);
        results.append(section);
      }
      if (results.childElementCount === 1) {
        const p = document.createElement("p");
        p.textContent = "Nenhum clube disponível neste save.";
        results.append(p);
      }
    }
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          all = Boolean(i);
          draw();
        }),
    );
    draw();
    const nav = window.renderFootNav?.(ctx, "career");
    if (nav instanceof Node) app.append(nav);
    else if (typeof nav === "string") app.insertAdjacentHTML("beforeend", nav);
  };
})();
