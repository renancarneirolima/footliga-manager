(() => {
  "use strict";
  const categories = [
    "Todas",
    "Goleiros",
    "Laterais",
    "Zagueiros",
    "Meias",
    "Atacantes",
  ];
  const sorters = ["Potencial", "Posição", "Idade", "Valor", "Evolução"];
  // Demonstration records, not a live transfer or club database.
  const sample = [
    [
      "cv",
      "Cauã Velho",
      "G",
      1,
      16,
      "E",
      "Reflexo/Def. Pênalti",
      65,
      28,
      4,
      460,
    ],
    ["mi", "Miranda", "PE", 5, 17, "E", "Drible/Cruzamento", 50, 42, 3, 310],
    [
      "pn",
      "Pablo Nóbrega",
      "PE",
      5,
      16,
      "E",
      "Velocidade/Drible",
      50,
      22,
      3,
      300,
    ],
    [
      "rd",
      "Robinho Dias",
      "LD",
      2,
      19,
      "D",
      "Cruzamento/Velocidade",
      45,
      82,
      3,
      240,
    ],
    [
      "aa",
      "Altair Acácio",
      "G",
      1,
      17,
      "E",
      "Saída do gol/Colocação",
      45,
      45,
      3,
      200,
    ],
  ];
  function node(tag, cl, txt) {
    const n = document.createElement(tag);
    if (cl) n.className = cl;
    if (txt !== undefined) n.textContent = txt;
    return n;
  }
  function btn(cl, txt, action) {
    const n = node("button", cl, txt);
    n.type = "button";
    n.onclick = action;
    return n;
  }
  window.renderFootYouth = (app, ctx) => {
    const p = ctx.prefs || {},
      save = ctx.activeSave || {},
      root = node("section", "fy"),
      content = node("div", "fy-content"),
      list = node("div", "fy-list");
    let f = new Set(
        Array.isArray(save.youthFavorites) ? save.youthFavorites : [],
      ),
      selected = new Set(),
      multi = false,
      order = 0,
      position = 0,
      trial = 0;
    const toast = (msg) => ctx.toast(msg);
    const header = node("header", "fy-header");
    header.append(
      btn("", "←", () => ctx.go("roster")),
      node("h1", "", "Juniores"),
      btn("", "ⓘ Info", () =>
        toast(
          "Base demonstrativa: nomes e números são referências do protótipo.",
        ),
      ),
    );
    const stats = node("div", "fy-stats");
    [
      [sample.length + "/18", "Jogadores"],
      [sample.filter((x) => x[7] >= 65).length, "Destaques"],
      ["CT nível 1", "Centro de treinamento"],
    ].forEach(([n, l]) => {
      const d = node("div");
      d.append(node("strong", "", n), node("small", "", l));
      stats.append(d);
    });
    const title = node("div", "fy-tools"),
      m = btn("", "Selecionar vários", () => {
        multi = !multi;
        selected.clear();
        m.setAttribute("aria-pressed", String(multi));
        draw();
      });
    m.setAttribute("aria-pressed", "false");
    const status = node("p", "fy-status");
    status.setAttribute("aria-live", "polite");
    title.append(
      node("strong", "", "Jogadores da base"),
      btn("", "◷ Histórico", () =>
        toast("Nenhum registro de evolução nesta carreira."),
      ),
      m,
    );
    function bar(labels, get, set) {
      const box = node("div", "fy-bar");
      labels.forEach((l, i) =>
        box.append(
          btn("", l, () => {
            set(i);
            update();
            draw();
          }),
        ),
      );
      function update() {
        labels.forEach((_, i) =>
          box.children[i].setAttribute("aria-pressed", String(i === get())),
        );
      }
      update();
      return box;
    }
    const compare = [
      (a, b) => b[7] - a[7],
      (a, b) => a[3] - b[3],
      (a, b) => a[4] - b[4],
      (a, b) => b[10] - a[10],
      (a, b) => b[8] - a[8],
    ];
    function favorite(id, b) {
      const next = new Set(f);
      next.has(id) ? next.delete(id) : next.add(id);
      if (ctx.updateCurrent?.({ youthFavorites: [...next] }) === false) return;
      f = next;
      b.textContent = f.has(id) ? "♥" : "♡";
      b.setAttribute("aria-pressed", String(f.has(id)));
    }
    function draw() {
      list.replaceChildren();
      status.textContent = multi ? selected.size + " selecionado(s)" : "";
      const rows = sample
        .filter((x) => !position || x[3] === position)
        .sort(compare[order]);
      if (!rows.length)
        list.append(
          node("p", "fy-note", "Nenhum jogador nesta posição na amostra."),
        );
      for (const [
        id,
        name,
        pos,
        _,
        age,
        foot,
        trait,
        pot,
        progress,
        stars,
        value,
      ] of rows) {
        const row = node("article", "fy-row"),
          main = node("div", "fy-main"),
          primary = node("div", "fy-primary"),
          detail = node("div", "fy-minor"),
          score = node("div", "fy-score");
        if (multi) {
          const check = node("input");
          check.type = "checkbox";
          check.checked = selected.has(id);
          check.setAttribute("aria-label", "Selecionar " + name);
          check.onchange = () => {
            check.checked ? selected.add(id) : selected.delete(id);
            status.textContent = selected.size + " selecionado(s)";
          };
          row.append(check);
        }
        if (p.photos !== false) {
          const avatar = node("img", "fy-avatar");
          avatar.alt = "";
          avatar.src =
            "portraits/" +
            name
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-") +
            ".webp";
          avatar.width = 36;
          avatar.height = 36;
          row.append(avatar);
        }
        const heart = btn("fy-heart", f.has(id) ? "♥" : "♡", () =>
          favorite(id, heart),
        );
        heart.setAttribute("aria-label", "Favoritar " + name);
        heart.setAttribute("aria-pressed", String(f.has(id)));
        primary.append(
          node(
            "span",
            "fy-position " + (p.positionColor !== false ? "fy-" + pos : ""),
            pos,
          ),
          node("strong", "", name),
          heart,
        );
        detail.append(
          node("span", "fy-age", (p.flags !== false ? "🇧🇷 " : "") + age + "a"),
        );
        if (p.traits !== false) detail.append(node("span", "fy-trait", trait));
        detail.append(node("span", "", "Pé:" + foot));
        if (order === 3) detail.append(node("span", "", "€" + value + "k"));
        main.append(primary, detail);
        const icon = node(
          "span",
          "fy-stars",
          "★".repeat(stars) + "☆".repeat(5 - stars),
        );
        icon.setAttribute("aria-label", stars + " de 5 estrelas");
        const potential = node("div");
        potential.append(node("span", "", "Pot. ~" + pot), icon);
        const growth = node("div", "fy-growth"),
          meter = node("progress");
        meter.max = 100;
        meter.value = progress;
        meter.setAttribute("aria-label", "Evolução");
        growth.append(meter, node("span", "", progress + "%"));
        score.append(potential, growth);
        row.append(main, score);
        list.append(row);
      }
    }
    const foot = node("section", "fy-trial");
    foot.append(
      node("h2", "", "Posição da peneira"),
      bar(
        categories,
        () => trial,
        (i) => {
          trial = i;
        },
      ),
      btn("fy-trial-btn", "⌕  Peneira · demonstração", () =>
        toast(
          (trial ? categories[trial] + ": " : "") +
            "nenhuma inscrição ou cobrança foi realizada.",
        ),
      ),
    );
    content.append(
      stats,
      btn(
        "fy-staff",
        "▤  Treinador da base                        Sem treinador ›",
        () => toast("Nenhum treinador contratado neste protótipo."),
      ),
      btn(
        "fy-staff fy-scout",
        "⌕  Estimativa dos olheiros                     ›",
        () =>
          toast(
            "O potencial e a evolução exibidos são valores demonstrativos.",
          ),
      ),
      title,
      status,
      bar(
        sorters,
        () => order,
        (i) => {
          order = i;
        },
      ),
      bar(
        categories,
        () => position,
        (i) => {
          position = i;
        },
      ),
      list,
      foot,
    );
    root.append(header, content);
    const nav = window.renderFootNav?.(ctx, "football");
    if (nav instanceof Node) root.append(nav);
    app.replaceChildren(root);
    draw();
  };
})();
