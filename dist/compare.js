(() => {
  "use strict";
  const players = [
    [
      "Richard Costa",
      "Ceará",
      "Goleiro",
      "Direito",
      "Saída do gol",
      "Colocação",
      37,
      35,
      "Brasil",
      "🇧🇷",
      1.1,
      60,
      2,
    ],
    [
      "Manuel Neuer",
      "Bayern Munique",
      "Goleiro",
      "Direito",
      "Def. Pênalti",
      "Colocação",
      56,
      40,
      "Alemanha",
      "🇩🇪",
      2.2,
      292,
      1,
    ],
    [
      "Matheus Nogueira",
      "Ceará",
      "Goleiro",
      "Direito",
      "Def. Pênalti",
      "Colocação",
      30,
      29,
      "Brasil",
      "🇧🇷",
      1.6,
      51,
      null,
    ],
  ];
  function e(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  }
  function btn(txt, fn) {
    const n = e("button", "", txt);
    n.type = "button";
    n.onclick = fn;
    return n;
  }
  const money = (v) => "€ " + v.toFixed(1) + "M";
  const years = (v) =>
    v === null ? "—" : v + " " + (v === 1 ? "ano" : "anos");
  window.renderFootCompare = (app, ctx) => {
    const root = e("section", "fp"),
      head = e("header", "fp-head"),
      body = e("div", "fp-body"),
      p = ctx.prefs || {};
    let sides = [0, 1];
    const back = btn("←", () => ctx.go("roster"));
    back.setAttribute("aria-label", "Voltar ao elenco");
    head.append(
      back,
      e("h1", "", "Comparar jogadores"),
      btn("ⓘ Info", () =>
        ctx.toast(
          "Os atributos e valores são demonstrativos. Mais força, valor ou duração e menor salário ganham a linha.",
        ),
      ),
    );
    root.append(head, body);
    const nav = window.renderFootNav?.(ctx, "football");
    if (nav instanceof Node) root.append(nav);
    app.replaceChildren(root);
    function pick(side) {
      const d = e("dialog", "fp-dialog");
      d.append(e("h2", "", "Trocar jogador"));
      players.forEach((row, i) => {
        if (i !== sides[1 - side])
          d.append(
            btn(row[0], () => {
              sides[side] = i;
              d.close();
            }),
          );
      });
      d.append(btn("Cancelar", () => d.close()));
      d.addEventListener("close", () => {
        d.remove();
        draw();
        body.querySelectorAll(".fp-pick button")[side]?.focus();
      });
      root.append(d);
      d.showModal();
    }
    function portrait(name) {
      const img = e("img", "fp-avatar");
      img.alt = "";
      img.src =
        "portraits/" +
        name
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-") +
        ".webp";
      return img;
    }
    function draw() {
      body.replaceChildren();
      const pair = sides.map((i) => players[i]),
        card = e("article", "fp-card"),
        top = e("div", "fp-pair"),
        count = e("div", "fp-count"),
        grid = e("section", "fp-card fp-grid"),
        wins = [0, 0];
      pair.forEach((r, i) => {
        const block = e("div", "fp-pick");
        if (p.photos !== false) block.append(portrait(r[0]));
        const badge = e("span", "fp-muted fp-club", r[1]);
        if (window.footCrest && p.crests !== false)
          badge.prepend(window.footCrest(r[1], 13));
        block.append(
          e("small", "fp-badge", "G"),
          e("strong", "", r[0]),
          badge,
          btn("⇄ Trocar", () => pick(i)),
        );
        top.append(block);
        if (i === 0) top.append(e("span", "fp-x", "×"));
      });
      card.append(top, count);
      function section(t) {
        grid.append(e("h2", "", t));
      }
      function row(t, l, r, win = 0, cl = "") {
        const line = e("div", "fp-line " + cl);
        if (win) wins[win < 0 ? 0 : 1]++;
        line.append(
          e("span", win < 0 ? "fp-win" : "", l),
          e("span", "fp-label", t),
          e("span", win > 0 ? "fp-win" : "", r),
        );
        grid.append(line);
      }
      function data(t, index, fmt = String, dir = 0, cl = "") {
        const [l, r] = pair.map((x) => x[index]);
        row(
          t,
          fmt(l),
          fmt(r),
          dir && l !== null && r !== null ? Math.sign((r - l) * dir) : 0,
          cl,
        );
      }
      section("Perfil");
      data("Posição", 2);
      data("Pé", 3);
      if (p.traits !== false) {
        data("Característica 1", 4);
        data("Característica 2", 5);
      }
      data("Força", 6, String, 1, "fp-force");
      data("Idade", 7, String, 0, "fp-age");
      row(
        "País",
        ...pair.map((r) => (p.flags !== false ? r[9] + " " : "") + r[8]),
      );
      row("Humor", "Normal", "Normal");
      section("Temporada");
      [
        "Jogos",
        "Gols",
        "Assistências",
        "Nota média",
        "Forma recente",
        "Amarelos",
        "Vermelhos",
      ].forEach((x, i) =>
        row(x, i === 3 || i === 4 ? "—" : "0", i === 3 || i === 4 ? "—" : "0"),
      );
      section("Carreira");
      ["Jogos", "Gols", "Assistências"].forEach((x) => row(x, "0", "0"));
      section("Contrato e valor");
      data("Valor", 10, money, 1);
      if (p.wages !== false) data("Salário", 11, (v) => "€ " + v + "K/m", -1);
      data("Contrato", 12, years, 1);
      section("Condição");
      if (p.energy !== false) row("Energia", "100%", "100%", 0, "fp-condition");
      row("Situação", "Disponível", "Disponível", 0, "fp-condition");
      count.append(
        e("strong", "", wins[0]),
        e("span", "fp-muted", "Linhas vencidas"),
        e("strong", "", wins[1]),
      );
      const swap = btn("⇄ Inverter lados", () => {
        sides.reverse();
        draw();
        body.querySelector(".fp-swap")?.focus();
      });
      swap.className = "fp-swap";
      body.append(card, swap, grid);
      pair.forEach((r) => {
        const player = e("h2", "fp-player", r[0]);
        if (p.photos !== false) player.prepend(portrait(r[0]));
        body.append(player);
        [
          ["↗ Evolução da força", r[6]],
          ["▣ Evolução do valor", money(r[10])],
        ].forEach(([title, num]) => {
          const d = e("details", "fp-progress"),
            summary = e("summary");
          summary.append(e("span", "", title), e("strong", "", num));
          d.append(
            summary,
            e(
              "p",
              "fp-muted",
              "Ainda não há histórico de evolução nesta carreira.",
            ),
          );
          body.append(d);
        });
      });
    }
    draw();
  };
})();
