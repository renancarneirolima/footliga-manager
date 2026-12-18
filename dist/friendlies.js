(() => {
  const lower = new Set([
    "Ceará",
    "Novorizontino",
    "Norwich City",
    "Preston North End",
    "Sporting de Gijón",
    "Bari",
    "Fortuna Düsseldorf",
    "Grenoble Foot 38",
    "Leixões",
  ]);
  const clean = (s) =>
    s.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{M}/gu, "");
  window.renderFootFriendlies = (app, ctx) => {
    const save = ctx.activeSave || {},
      c = window.footCatalog || {},
      countries = (save.countries || Object.keys(c)).filter((k) =>
        Array.isArray(c[k]),
      );
    const season = [save.season, save.year].find((year) =>
      Number.isInteger(year) && year > 1900 && year < 2200
    ) ?? 2027;
    let opponent = "",
      home = true;
    app.innerHTML =
      '<div class="fl-friend"><header><h1>▣ Marcar amistosos</h1><button type="button" data-info aria-expanded="false">ⓘ Info</button></header><p data-note hidden>Agenda de demonstração. Datas e forças são ilustrativas; nenhum cachê é cobrado.</p><div class="ff-tools"><button type="button" data-auto>⤨ Marcar automático</button><div class="ff-grid"><label>Data disponível<select name="date"></select></label><div class="ff-where"><button type="button" aria-pressed="true">Em casa</button><button type="button" aria-pressed="false">Fora</button></div><label>País<select name="country"></select></label><label>Divisão<select name="division"><option value="">Todas as divisões</option><option value="1">1ª divisão</option><option value="2">2ª divisão</option></select></label><input type="search" aria-label="Buscar adversário" placeholder="Buscar adversário"><select name="sort" aria-label="Ordenar clubes"><option value="strong">Mais fortes</option><option value="weak">Menos fortes</option><option value="alpha">Ordem alfabética</option></select></div></div><div class="ff-label"><span></span><span>Força • amostra</span></div><div class="ff-list"></div><footer><p role="status"></p><button type="button" data-submit>▣ Marcar amistoso</button></footer></div>';
    const root = app.querySelector(".fl-friend"),
      q = (s) => root.querySelector(s),
      date = q("[name=date]"),
      country = q("[name=country]"),
      division = q("[name=division]"),
      search = q("input"),
      sort = q("[name=sort]"),
      list = q(".ff-list"),
      go = q("[data-submit]"),
      auto = q("[data-auto]");
    const booked = () =>
      Array.isArray(ctx.activeSave?.friendlies)
        ? ctx.activeSave.friendlies
        : [];
    function dates() {
      date.replaceChildren();
      for (let d of ["03", "06", "10", "13", "17", "20", "24", "27", "31"]) {
        const v = season + "-01-" + d;
        if (!booked().some((x) => x.date === v))
          date.add(new Option(d + "/01", v));
      }
      if (!date.options.length) date.add(new Option("Sem datas livres", ""));
    }
    dates();
    countries.forEach((k) => country.add(new Option(k, k)));
    if (countries.includes(save.clubCountry)) country.value = save.clubCountry;
    const candidates = () =>
      (c[country.value] || [])
        .slice(1)
        .map((name, i) => ({
          name,
          div: lower.has(name) ? 2 : 1,
          strength: Math.max(35, (lower.has(name) ? 46 : 55) - i),
        }))
        .filter(
          (x) =>
            x.name !== save.club &&
            (!division.value || x.div === Number(division.value)) &&
            clean(x.name).includes(clean(search.value)),
        )
        .sort((a, b) =>
          sort.value === "alpha"
            ? a.name.localeCompare(b.name, "pt-BR")
            : sort.value === "weak"
              ? a.strength - b.strength
              : b.strength - a.strength,
        );
    function draw(focus) {
      const clubs = candidates();
      if (!clubs.some((x) => x.name === opponent)) opponent = "";
      list.replaceChildren();
      q(".ff-label span").textContent = "Time (" + clubs.length + ")";
      for (const club of clubs) {
        let btn = document.createElement("button"),
          name = document.createElement("span"),
          rating = document.createElement("strong"),
          sub = document.createElement("small");
        name.textContent = club.name;
        sub.textContent = club.div + "ª divisão";
        name.append(sub);
        rating.textContent = club.strength;
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(opponent === club.name));
        btn.append(name, rating);
        btn.onclick = () => {
          opponent = club.name;
          draw(true);
        };
        list.append(btn);
        if (focus && opponent === club.name) btn.focus({ preventScroll: true });
      }
      if (!clubs.length)
        list.textContent = "Nenhum adversário com esses filtros.";
      go.disabled = !(date.value && opponent) || save.club === "Sem clube";
      auto.disabled = !clubs.length || !date.value || save.club === "Sem clube";
      q("footer p").textContent =
        save.club === "Sem clube"
          ? "Assuma um clube para marcar amistosos."
          : !date.value
            ? "Não há mais datas na agenda de janeiro."
            : opponent
              ? opponent + " · " + (home ? "Em casa" : "Fora")
              : "Escolha o adversário na lista.";
    }
    root.querySelectorAll(".ff-where button").forEach(
      (b, i, all) =>
        (b.onclick = () => {
          home = i === 0;
          all.forEach((x, j) =>
            x.setAttribute("aria-pressed", String(i === j)),
          );
          draw();
        }),
    );
    [date, country, division, sort].forEach(
      (el) => (el.onchange = () => draw()),
    );
    search.oninput = () => draw();
    q("[data-info]").onclick = (e) => {
      q("[data-note]").hidden = !q("[data-note]").hidden;
      e.currentTarget.setAttribute(
        "aria-expanded",
        String(!q("[data-note]").hidden),
      );
    };
    auto.onclick = () => {
      const clubs = candidates();
      if (clubs.length) {
        opponent = clubs[Math.floor(Math.random() * clubs.length)].name;
        draw();
      }
    };
    go.onclick = () => {
      if (go.disabled || booked().some((x) => x.date === date.value)) return;
      const match = { opponent, date: date.value, home };
      if (ctx.updateCurrent?.({ friendlies: [...booked(), match] }) !== false) {
        opponent = "";
        dates();
        draw();
        ctx.toast?.("Amistoso marcado.");
      }
    };
    draw();
    const nav = window.renderFootNav?.(ctx, "career");
    if (nav instanceof Node) app.append(nav);
    else if (typeof nav === "string") app.insertAdjacentHTML("beforeend", nav);
  };
})();
