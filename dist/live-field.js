(() => {
  "use strict";
  const example = [
    ["Mineiro", 39, "ATA"],
    ["López", 9, "ATA"],
    ["Araújo", 8, "MC"],
    ["Vina", 29, "MA"],
    ["Richardson", 26, "VOL"],
    ["Zanocelo", 25, "VOL"],
    ["Sávio", 6, "LE"],
    ["Éder", 33, "ZD"],
    ["Luizão", 4, "ZD"],
    ["Ramos", 2, "LD"],
    ["Costa", 1, "G"],
  ];
  function el(t, c, txt) {
    const x = document.createElement(t);
    if (c) x.className = c;
    if (txt !== undefined) x.textContent = txt;
    return x;
  }
  function button(c, txt, fn) {
    const x = el("button", c, txt);
    x.type = "button";
    x.onclick = fn;
    return x;
  }
  window.openFootLiveField = (ctx) => {
    document.querySelector(".fvl-field-dialog")?.close();
    const d = el("dialog", "fvl-field-dialog"),
      head = el("header", "fvl-head"),
      score = el("div", "fvl-score"),
      tabs = el("div", "fvl-tabs"),
      body = el("div", "fvl-field-body"),
      panel = el("section", "fvl-panel");
    d.setAttribute("aria-label", "Campo durante a partida");
    const save = ctx.activeSave || {},
      match = window.footMatchView(save),
      club = match.club,
      opp = match.opponent;
    let heat = false,
      side = club,
      heatSide = "Os dois";
    const count = Array.isArray(save.demoSubs)
      ? Math.min(5, save.demoSubs.length)
      : 0;
    function crest(name) {
      const n =
        ctx.prefs?.crests !== false && name !== "Os dois"
          ? window.footCrest?.(name, 18)
          : null;
      return n instanceof Node ? n : null;
    }
    function team(name) {
      const n = el("span", "fvl-team"),
        c = crest(name);
      if (c) n.append(c);
      n.append(el("strong", "", name));
      return n;
    }
    function route(fn) {
      if (typeof fn === "function") {
        d.close();
        fn(ctx);
      } else ctx.toast("Controle não disponível nesta versão.");
    }
    head.append(
      el("strong", "", match.minute + "′"),
      el("small", "", "Partida offline"),
      button("fvl-swaps", "⇄ Trocas " + count + "/5", () =>
        route(window.openFootSubstitutions),
      ),
      button("", "×", () => d.close()),
    );
    score.append(team(opp), el("strong", "fvl-scoreline", match.score), team(club));
    for (const [text, key] of [
      ["⇄ Substituição", "openFootSubstitutions"],
      ["▤ Táticas", "openFootLiveTactics"],
      ["♟ Orientar", "openFootTouchline"],
      ["⚽ Campo", ""],
    ]) {
      const b = button("", text, () => {
        if (key) route(window[key]);
      });
      if (!key) b.setAttribute("aria-current", "page");
      tabs.append(b);
    }
    const edit = button("fvl-edit", "▣  Mexer no campo tático", () => {
      d.close();
      window.footOpenMatchPitch = true;
      ctx.go("match");
    });
    body.append(edit, panel);
    d.append(head, score, tabs, body);
    function switching(names, current, onPick, crests) {
      const wrap = el("div", "fvl-tabs fvl-picker");
      wrap.style.setProperty("--fvl-columns", names.length);
      for (const name of names) {
        const b = button("", "", () => {
          onPick(name);
          draw();
          [...panel.querySelectorAll("button[aria-pressed=true]")]
            .find((n) => n.textContent === name)
            ?.focus();
        });
        b.setAttribute("aria-pressed", String(name === current));
        if (crests) b.append(team(name));
        else b.textContent = name;
        wrap.append(b);
      }
      return wrap;
    }
    function draw() {
      panel.replaceChildren();
      const pitch = el("div", "flv-pitch"),
        current = heat ? heatSide : side,
        formation = current === club ? save.formation || "4–4–2" : "4–4–2";
      for (const c of [
        "flv-mid",
        "flv-circle",
        "flv-area flv-upper",
        "flv-area flv-lower",
        "flv-small-area flv-upper",
        "flv-small-area flv-lower",
      ])
        pitch.append(el("span", c));
      pitch.append(
        el(
          "small",
          "flv-pitch-label",
          current + (heat ? "" : " · " + formation),
        ),
      );
      if (heat) {
        for (const event of match.chances) {
          if (current !== "Os dois" && event.side !== (current === club ? 1 : 0)) continue;
          const point = el("span", "flv-hotspot", event.goal ? "⚽" : "·");
          point.style.left = event.x + "%";
          point.style.top = event.y + "%";
          pitch.append(point);
        }
      } else {
        const records =
          club === "Ceará" && side === club
            ? example
            : Array.from({ length: 11 }, (_, i) => [
                "Jogador " + (i + 1),
                i + 1,
                i === 10 ? "G" : i < 2 ? "ATA" : i < 6 ? "MC" : "DEF",
              ]);
        let parts = formation.match(/\d+/g)?.map(Number) || [];
        if (parts.reduce((a, v) => a + v, 0) !== 10 || parts.join() === "4,4,2")
          parts = [4, 2, 2, 2];
        let i = 0;
        for (const n of parts.reverse().concat(1)) {
          const line = el("div", "flv-line");
          records.slice(i, i + n).forEach(([name, num, pos]) => {
            const player = button("flv-player", "", () =>
                ctx.toast(
                  name +
                    " · Camisa " +
                    num +
                    " · " +
                    pos +
                    " · dados de exemplo",
                ),
              ),
              shirt = el("span", "flv-shirt");
            shirt.innerHTML =
              '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 5 19 3Q24 9 29 3L35 5 46 15 38 25 34 22 36 44H12l2-22-4 3-8-10z" fill="currentColor" stroke="#858585"/></svg>';
            shirt.append(el("strong", "", num));
            if (side === opp) shirt.classList.add("flv-away");
            player.append(
              shirt,
              el("span", "flv-pname", name),
              el("small", "flv-prole", pos),
            );
            line.append(player);
          });
          pitch.append(line);
          i += n;
        }
      }
      panel.append(
        switching(
          ["Escalações", "Mapa de calor"],
          heat ? "Mapa de calor" : "Escalações",
          (v) => {
            heat = v === "Mapa de calor";
          },
          false,
        ),
        heat
          ? switching(
              ["Os dois", opp, club],
              heatSide,
              (v) => {
                heatSide = v;
              },
              true,
            )
          : switching(
              [club, opp],
              side,
              (v) => {
                side = v;
              },
              true,
            ),
        pitch,
        el(
          "p",
          "fvl-footnote",
          heat
            ? "Lado do ataque · mapa demonstrativo"
            : "Toque num jogador para ver os dados de exemplo.",
        ),
      );
    }
    d.addEventListener("close", () => d.remove(), { once: true });
    document.body.append(d);
    draw();
    d.showModal();
  };
})();
