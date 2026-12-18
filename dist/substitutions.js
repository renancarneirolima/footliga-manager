(() => {
  const starters = [
    ["G", "Richard Costa", 37, 100],
    ["LE", "Sávio", 38, 97],
    ["ZD", "Éder", 38, 97],
    ["ZD", "Luizão", 39, 97],
    ["LD", "Rafael Ramos", 39, 97],
    ["VOL", "Richardson", 38, 96],
    ["VOL", "Zanocelo", 39, 97],
    ["MC", "Matheus Araújo", 39, 98],
    ["MA", "Vina", 39, 96],
    ["ATA", "Saulo Mineiro", 38, 97],
    ["ATA", "Renzo López", 39, 97],
  ];
  const reserves = [
    ["G", "Matheus Nogueira", 30],
    ["LE", "Sánchez", 29],
    ["ZD", "Júlio César", 30],
    ["ZD", "Pedro Gilmar", 30],
    ["LD", "Bryan Borges", 31],
    ["LD", "Rodrigo Ferreira", 38],
    ["VOL", "Giovanni Pavani", 37],
    ["VOL", "Lucas Marques", 31],
    ["MC", "Lucas Mugni", 39],
    ["MA", "Melk", 31],
    ["ATA", "Lucca", 37],
  ];
  window.openFootSubstitutions = (ctx, onChange) => {
    if (document.querySelector(".foot-subs[open]")) return;
    const demo = ctx.activeSave?.club === "Ceará";
    const match = window.footMatchView(ctx.activeSave);
    const old = Array.isArray(ctx.activeSave?.demoSubs)
        ? ctx.activeSave.demoSubs.slice(0, 5)
        : [],
      changes = old.slice(),
      sides = [starters, reserves].map((list, j) =>
        list.map(([pos, name, rating, energy], i) => [
          pos,
          demo ? name : (j ? "Reserva " : "Titular ") + (i + 1),
          rating,
          energy,
        ]),
      );
    let active = 0,
      selected = [null, null];
    const d = document.createElement("dialog");
    d.className = "foot-subs";
    d.setAttribute("aria-labelledby", "fs-title");
    d.innerHTML =
      '<div class="fs-wrap"><header><h2 id="fs-title">0′</h2><strong>⇄ Trocas <span></span></strong><button data-close type="button" autofocus aria-label="Cancelar e fechar">×</button></header><div class="fs-score"><span></span><b></b><span></span></div><nav aria-label="Controles da partida"></nav><div class="fs-view"></div><footer><button data-apply type="button">▶ Voltar ao jogo</button></footer></div>';
    const q = (s) => d.querySelector(s),
      nav = q("nav"),
      score = q(".fs-score");
    q("#fs-title").textContent = match.minute + "′";
    score.querySelector("b").textContent = match.score;
    score.firstElementChild.textContent = match.opponent;
    score.lastElementChild.textContent = ctx.activeSave?.club || "Seu clube";
    const a = window.footCrest?.(match.opponent, 24),
      h = window.footCrest?.(ctx.activeSave?.club || "Seu clube", 24);
    if (a instanceof Node) score.firstElementChild.append(a);
    if (h instanceof Node) score.lastElementChild.prepend(h);
    const taps = ["Substituição", "Táticas", "Orientar", "Campo"].map(
      (t, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = t;
        b.onclick = () => {
          const target = [
            null,
            window.openFootLiveTactics,
            window.openFootTouchline,
            window.openFootLiveField,
          ][i];
          if (target) {
            if (changes.length > old.length) {
              ctx.toast("Confirme as trocas ou feche para descartá-las.");
              return;
            }
            d.close();
            target(ctx);
            return;
          }
          active = i;
          draw();
        };
        nav.append(b);
        return b;
      },
    );
    function draw(focus) {
      q("header strong span").textContent = changes.length + "/5";
      taps.forEach((t, i) =>
        t.setAttribute("aria-pressed", String(active === i)),
      );
      const view = q(".fs-view"),
        scroll = view.scrollTop;
      view.replaceChildren();
      const note = document.createElement("p");
      note.className = "fs-note";
      view.append(note);
      if (active !== 0) {
        note.textContent = [
          "",
          "Altere a estratégia da equipe na tela de táticas. As trocas ainda não confirmadas serão descartadas.",
          "As instruções à beira do campo não são simuladas nesta demonstração.",
          "Placar ilustrativo aos 9 minutos. As substituições alteram apenas a escalação exibida.",
        ][active];
        if (active === 1) {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = "Abrir táticas";
          b.onclick = () => {
            d.close();
            ctx.go("tactics");
          };
          view.append(b);
        }
        return;
      }
      note.setAttribute("role", "status");
      note.textContent =
        changes.length === 5
          ? "Limite de 5 trocas atingido. Use Voltar ao jogo para confirmar."
          : changes.length > old.length
            ? "Troca preparada. Use Voltar ao jogo para confirmar."
            : "Demonstração: escolha um jogador de cada lado para trocar.";
      const grid = document.createElement("div");
      grid.className = "fs-grid";
      view.append(grid);
      sides.forEach((list, j) => {
        const panel = document.createElement("section"),
          h = document.createElement("h3");
        h.textContent = j ? "Reservas" : "Em campo";
        panel.append(h);
        grid.append(panel);
        list.forEach(([pos, name, rating, energy], i) => {
          const used = changes.some(
              (x) => (x.out === i && j === 0) || (x.in === i && j === 1),
            ),
            swapped = j === 0 && changes.find((x) => x.out === i);
          if (swapped && sides[1][swapped.in])
            [pos, name, rating, energy] = sides[1][swapped.in];
          const b = document.createElement("button"),
            initials = document.createElement("i"),
            content = document.createElement("span"),
            mark = document.createElement("b"),
            stat = document.createElement("small");
          b.type = "button";
          b.disabled = used || changes.length >= 5;
          b.setAttribute("aria-pressed", String(selected[j] === i));
          initials.textContent = name
            .split(" ")
            .slice(0, 2)
            .map((n) => n[0])
            .join("");
          initials.setAttribute("aria-hidden", "true");
          if (demo && ctx.prefs?.photos !== false) {
            const fi = [...starters, ...reserves].findIndex(
              (x) => x[1] === name,
            );
            if (fi >= 0) {
              initials.classList.add("fm-portrait");
              initials.style.setProperty("--face-x", (fi * 100) / 21 + "%");
              initials.textContent = "";
            }
          }
          mark.textContent = pos;
          content.append(mark, document.createTextNode(" " + name));
          stat.textContent = rating + " · ⚡ " + (energy ?? 100);
          b.append(initials, content, stat);
          b.onclick = () => {
            selected[j] = selected[j] === i ? null : i;
            if (selected.every((k) => k !== null)) {
              changes.push({ out: selected[0], in: selected[1] });
              selected = [null, null];
              draw("apply");
            } else draw([j, i]);
          };
          panel.append(b);
          if (Array.isArray(focus) && focus[0] === j && focus[1] === i)
            b.focus({ preventScroll: true });
        });
      });
      view.scrollTop = scroll;
      if (focus === "apply") q("[data-apply]").focus({ preventScroll: true });
    }
    q("[data-close]").onclick = () => d.close();
    q("[data-apply]").onclick = () => {
      if (
        changes.length > old.length &&
        ctx.updateCurrent?.({ demoSubs: changes }) === false
      )
        return;
      d.close();
      onChange?.(changes);
    };
    d.addEventListener("close", () => d.remove(), { once: true });
    document.body.append(d);
    draw();
    d.showModal();
  };
})();
