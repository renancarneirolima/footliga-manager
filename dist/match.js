(() => {
  "use strict";
  const starters = [
    ["Richard Costa", "G", 37, 1],
    ["Sávio", "LE", 38, 6],
    ["Éder", "ZD", 38, 33],
    ["Luizão", "ZD", 39, 4],
    ["Rafael Ramos", "LD", 39, 2],
    ["Richardson", "VOL", 38, 26],
    ["Zanocelo", "VOL", 39, 25],
    ["Matheus Araújo", "MC", 39, 8],
    ["Vina", "MA", 39, 29],
    ["Saulo Mineiro", "ATA", 38, 39],
    ["Renzo López", "ATA", 39, 9],
  ];
  const bench = [
    ["Matheus Nogueira", "G", 30, 22],
    ["Sánchez", "LE", 29, 16],
    ["Júlio César", "ZD", 30, 14],
    ["Pedro Gilmar", "ZD", 30, 3],
    ["Bryan Borges", "LD", 31, 31],
    ["Rodrigo Ferreira", "LD", 38, 24],
    ["Giovanni Pavani", "VOL", 37, 7],
    ["Lucas Marques", "VOL", 31, 5],
    ["Lucas Mugni", "MC", 39, 10],
    ["Melk", "MA", 31, 20],
    ["Lucca", "ATA", 37, 99],
    ["Kauã", "ATA", 31, 17],
  ];
  const formations = ["4–4–2", "4–3–3", "4–2–3–1", "3–5–2"];
  const traitsBySquad = [
    "SGo/Col",
    "Pas/Vel",
    "Mar/Des",
    "Mar/Cab",
    "Cru/Pas",
    "Mar/Des",
    "Mar/Des",
    "Fin/Pas",
    "Fin/Pas",
    "Fin/Cab",
    "Fin/Cab",
    "DPe/Col",
    "Cru/Vel",
    "Des/Mar",
    "Des/Mar",
    "Cru/Vel",
    "Cru/Vel",
    "Des/Mar",
    "Des/Mar",
    "Fin/Pas",
    "Fin/Dri",
    "Cab/Vel",
  ];
  const fidx = (name) =>
    [...starters, ...bench].findIndex((r) => r[0] === name);
  function setPortrait(el, i) {
    if (i < 0 || i >= 22) return;
    el.classList.add("fm-portrait");
    el.style.setProperty("--face-x", (i * 100) / 21 + "%");
    el.textContent = "";
  }
  const flags = {
    "Rafael Ramos": "🇵🇹",
    "Renzo López": "🇺🇾",
    "Lucas Mugni": "🇦🇷",
  };
  function e(tag, cl, txt) {
    const x = document.createElement(tag);
    if (cl) x.className = cl;
    if (txt !== undefined) x.textContent = txt;
    return x;
  }
  function b(cl, text, fn) {
    const x = e("button", cl, text);
    x.type = "button";
    x.onclick = fn;
    return x;
  }
  window.renderFootMatch = (app, ctx) => {
    const s = ctx.activeSave || {},
      p = ctx.prefs || {},
      club = s.club || "Meu clube",
      ce = club === "Ceará",
      friendly = s.liveMatch?.fixtureKey,
      opponent = s.liveMatch?.opponent || (ce ? "Iguatu" : "Adversário");
    const root = e("section", "fm-match"),
      hero = e("header", "fm-hero"),
      teams = e("div", "fm-teams"),
      own = e("span", ""),
      content = e("div", "fm-content"),
      controls = e("div", "fm-controls");
    if (ce) root.classList.add("fm-ceara");
    const fromLiveField = window.footOpenMatchPitch === true;
    window.footOpenMatchPitch = false;
    let formation = valid(s.formation) ? s.formation : formations[0],
      field = fromLiveField,
      person = false;
    function valid(f) {
      const digits = typeof f === "string" && f.match(/\d+/g);
      return Boolean(
        digits && digits.reduce((a, v) => a + Number(v), 0) === 10,
      );
    }
    function openDialog(title, txt, trigger) {
      const d = e("dialog", "fm-dialog");
      d.append(
        e("h2", "", title),
        e("p", "", txt),
        b("", "Fechar", () => d.close()),
      );
      d.addEventListener("close", () => {
        d.remove();
        trigger.focus();
      });
      root.append(d);
      d.showModal();
    }
    function side(name, tactic) {
      const block = e("div", "fm-team");
      const crest = p.crests !== false ? window.footCrest?.(name, 34) : null;
      if (crest instanceof Node) block.append(crest);
      block.append(e("strong", "", name), tactic);
      return block;
    }
    const back = b("fm-back", "←", () => ctx.go("play"));
    back.setAttribute("aria-label", "Voltar para Jogar");
    const badge = e(
      "h1",
      "fm-league",
      friendly ? "Amistoso · " + (s.liveMatch.homeFixture ? "Em casa" : "Fora")
        : ce ? "Cearense · 1ª rodada" : "Preparação da partida",
    );
    own.textContent = formation;
    teams.append(
      side(
        opponent,
        e("span", "", ce && !friendly ? "4–4–2 ofensivo" : "—"),
      ),
      e("span", "fm-cross", "×"),
      side(club, own),
    );
    const dossier = b("fm-dossier", "▤", () => ctx.go("opponent"));
    dossier.setAttribute("aria-label", "Dossiê do adversário");
    const details = e("div", "fm-details"),
      conditions = e("div", "fm-conditions");
    details.append(
      e("span", "", ce ? "Dom, 10/01/2027 · 15:00" : "Sem data definida"),
      e(
        "span",
        "",
        ce ? "⚑ Estádio Antônio Moreno de Mello" : "Estádio sem dados",
      ),
    );
    if (ce)
      conditions.append(
        e("span", "", "☂ Chuva"),
        e("span", "", "☀ Eduardo Bastos"),
        e("span", "", "♧ 100%"),
      );
    else conditions.append(e("span", "", "Escalação demonstrativa"));
    badge.setAttribute("title", "Preparação demonstrativa");
    hero.append(back, dossier, badge, teams, details, conditions);
    const tactics = b("fm-tactics", "▤ Táticas", () => ctx.go("tactics"));
    function pickFormation(trigger) {
      const apply = (next) => {
        if (!valid(next)) return;
        formation = next;
        own.textContent = next;
        sel.textContent = next + " ▾";
        draw();
      };
      if (typeof window.openFootFormation === "function")
        return window.openFootFormation(ctx, (next) => {
          apply(next);
          if (field) content.querySelector(".fm-field-head > button")?.focus();
        });
      const d = e("dialog", "fm-dialog");
      d.append(e("h2", "", "Formação"));
      for (const f of formations)
        d.append(
          b("", f, () => {
            if (ctx.updateCurrent?.({ formation: f }) === false) return;
            d.close();
            apply(f);
          }),
        );
      d.append(b("", "Fechar", () => d.close()));
      d.addEventListener("close", () => {
        d.remove();
        if (trigger.isConnected) trigger.focus();
      });
      root.append(d);
      d.showModal();
    }
    const sel = b("fm-formation", formation + " ▾", () => pickFormation(sel));
    sel.setAttribute("aria-label", "Alterar formação");
    const toggle = b("fm-toggle", "▣", () => {
      field = !field;
      toggle.setAttribute("aria-pressed", String(field));
      draw();
    });
    toggle.setAttribute("aria-label", "Ver disposição em campo");
    toggle.setAttribute("aria-pressed", "false");
    const play = b("fm-play", "⚽ Jogar", () => ctx.go("liveMatch"));
    controls.append(tactics, sel, toggle, play);
    const active = ce
      ? starters
      : starters.map((r, i) => ["Titular " + (i + 1), r[1], null, r[3]]);
    const subs = ce
      ? bench
      : bench
          .slice(0, 7)
          .map((r, i) => ["Reserva " + (i + 1), r[1], null, r[3]]);
    function draw() {
      content.replaceChildren();
      root.classList.toggle("fm-full", field);
      if (field) {
        const header = e("header", "fm-field-head"),
          crest = p.crests !== false ? window.footCrest?.(club, 34) : null;
        header.append(crest instanceof Node ? crest : e("strong", "", club));
        const mode = e("div", "fm-field-mode");
        const kitBtn = b("", "♟ Camisa", () => {
          person = false;
          draw();
          content.querySelector(".fm-field-mode button")?.focus();
        });
        const faceBtn = b("", "♙ Jogador", () => {
          person = true;
          draw();
          content.querySelector(".fm-field-mode button:last-child")?.focus();
        });
        kitBtn.setAttribute("aria-pressed", String(!person));
        faceBtn.setAttribute("aria-pressed", String(person));
        mode.append(kitBtn, faceBtn);
        const form = b("", formation + " ▾", () => pickFormation(form));
        const close = b("", "×", () => {
          if (fromLiveField) return ctx.go("liveMatch");
          field = false;
          toggle.setAttribute("aria-pressed", "false");
          draw();
          toggle.focus();
        });
        close.setAttribute("aria-label", "Fechar campinho");
        header.append(mode, form, close);
        const pitch = e("div", "fm-pitch");
        pitch.setAttribute("aria-label", "Formação " + formation + " em campo");
        for (const cl of [
          "fm-midline",
          "fm-circle",
          "fm-box fm-box-top",
          "fm-box fm-box-bottom",
          "fm-goal fm-goal-top",
          "fm-goal fm-goal-bottom",
        ])
          pitch.append(e("span", cl));
        const traits = [
          "SGo/Col",
          "Pas/Vel",
          "Mar/Des",
          "Mar/Cab",
          "Cru/Pas",
          "Mar/Des",
          "Mar/Des",
          "Fin/Pas",
          "Fin/Pas",
          "Fin/Cab",
          "Fin/Cab",
        ];
        let digits = formation.match(/\d+/g).map(Number);
        if (digits.join(",") === "4,4,2") digits = [4, 2, 2, 2];
        const lines = digits.reverse().concat(1);
        let index = active.length;
        const short = (r) => (ce ? r[0].split(" ").at(-1) : r[0]);
        const token = (r, fieldToken) => {
          const player = e("div", "fm-marker"),
            top = e("span", "fm-token");
          if (person || !fieldToken) {
            const face = e(
              "span",
              "fm-person",
              p.photos === false
                ? "♙"
                : r[0]
                    .split(" ")
                    .slice(0, 2)
                    .map((x) => x[0])
                    .join(""),
            );
            if (ce && p.photos !== false) setPortrait(face, fidx(r[0]));
            top.append(face);
          } else {
            const shirt = e("span", "fm-shirt");
            shirt.setAttribute("aria-hidden", "true");
            shirt.innerHTML =
              '<svg viewBox="0 0 48 48"><path d="M13 5 19 3Q24 9 29 3L35 5 46 15 38 25 34 22 36 44H12l2-22-4 3-8-10z" fill="#e8e8e8" stroke="#858585"/><path d="M16 8q8 9 16 0M17 18h14m-14 3h14" fill="none" stroke="#aaa"/></svg>';
            top.append(shirt);
          }
          if (fieldToken) top.append(e("strong", "fm-number", r[3]));
          const trait = traits[active.indexOf(r)];
          player.append(top);
          if (fieldToken && ce && trait && p.traits !== false)
            player.append(e("small", "fm-chip", trait));
          player.append(
            e("strong", "fm-surname", short(r)),
            e("span", "fm-chip fm-tag-" + r[1], r[1] + " " + (r[2] ?? "—")),
          );
          return player;
        };
        for (const num of lines) {
          const line = e("div", "fm-line");
          const squad = active.slice(index - num, index);
          index -= num;
          squad.forEach((r) => line.append(token(r, true)));
          pitch.append(line);
        }
        const lower = e("section", "fm-bench"),
          strip = e("div", "fm-strip");
        subs.forEach((r) => strip.append(token(r, false)));
        lower.append(
          e("h2", "", "Banco"),
          strip,
          b("fm-play", "⚽ Jogar", () => ctx.go("liveMatch")),
        );
        content.append(header, pitch, lower);
        return;
      }
      const cols = e("div", "fm-columns");
      [
        [active, "Titulares (" + formation + ")"],
        [subs, "Banco"],
      ].forEach(([rows, title]) => {
        const col = e("section", "fm-col");
        col.append(e("h2", "", title));
        rows.forEach(([name, pos, force, number]) => {
          const row = e("div", "fm-row"),
            info = e("div", "fm-info"),
            stats = e("div", "fm-stats");
          if (p.photos !== false) {
            const av = e(
              "span",
              "fm-avatar",
              name
                .split(" ")
                .slice(0, 2)
                .map((x) => x[0])
                .join(""),
            );
            if (ce) setPortrait(av, fidx(name));
            row.append(av);
          }
          const meta = e("small", "fm-meta"),
            role = e("b", "fm-role fm-" + pos, pos);
          meta.append(role);
          if (ce && p.flags !== false)
            meta.append(e("span", "fm-flag", flags[name] || "🇧🇷"));
          if (ce && p.traits !== false)
            meta.append(e("span", "fm-trait", traitsBySquad[fidx(name)] || ""));
          info.append(e("strong", "", name), meta);
          stats.append(e("strong", "", force ?? "—"));
          const tail = e("small", "fm-rowtail");
          tail.append(e("span", "fm-jersey", "♜ " + number));
          if (p.energy !== false && ce) tail.append(e("span", "", "ϟ 100"));
          stats.append(tail);
          row.append(info, stats);
          col.append(row);
        });
        cols.append(col);
      });
      content.append(cols);
    }
    root.append(hero, content, controls);
    const nav = window.renderFootNav?.(ctx, "play");
    if (nav instanceof Node) root.append(nav);
    app.replaceChildren(root);
    draw();
  };
})();
