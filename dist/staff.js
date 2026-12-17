(() => {
  "use strict";
  const staff = [
    [
      "Yann Poirier",
      "Preparador físico",
      "🇫🇷",
      "França",
      48,
      6,
      "Cuida da recuperação da energia do elenco entre os jogos.",
    ],
    [
      "Maycon Jordão",
      "Médico",
      "🇧🇷",
      "Brasil",
      54,
      6,
      "Cuida do tempo de recuperação dos lesionados.",
    ],
    [
      "Nilton Câmara",
      "Preparador de goleiros",
      "🇧🇷",
      "Brasil",
      45,
      5,
      "Cuida da evolução dos goleiros nos treinos.",
    ],
    [
      "Rafa da Crespo",
      "Olheiro",
      "🇧🇷",
      "Brasil",
      48,
      4,
      "Amplia os relatórios mensais de observação.",
    ],
    [
      "Teun Pieting",
      "Agente de marketing",
      "🇳🇱",
      "Holanda",
      38,
      4,
      "Cuida dos patrocinadores do clube.",
    ],
    [
      "Sassá da Xavier",
      "Auxiliar técnico",
      "🇧🇷",
      "Brasil",
      44,
      6,
      "Sugere ajustes e formações antes dos jogos.",
    ],
  ];
  function e(tag, cl, text) {
    const x = document.createElement(tag);
    if (cl) x.className = cl;
    if (text !== undefined) x.textContent = text;
    return x;
  }
  function b(cl, text, fn) {
    const x = e("button", cl, text);
    x.type = "button";
    x.onclick = fn;
    return x;
  }
  window.renderFootStaff = (app, ctx) => {
    const root = e("section", "ft-staff"),
      header = e("header", "ft-head"),
      cash = e("div", "ft-cash"),
      body = e("div", "ft-body"),
      tabs = e("div", "ft-tabs"),
      list = e("div"),
      p = ctx.prefs || {};
    let market = false,
      role = staff[0][1],
      quality = "Todos",
      nation = "";
    cash.append(
      e("small", "", "CAIXA ILUSTRATIVO"),
      e("strong", "", "€ 13.9M"),
    );
    const back = b("ft-back", "←", () => ctx.go("roster"));
    back.setAttribute("aria-label", "Voltar ao elenco");
    header.append(back, e("h1", "", "Comissão técnica"), cash);
    const mine = b("", "♧ Minha comissão", () => {
        market = false;
        draw();
      }),
      find = b("", "⌕ Mercado", () => {
        market = true;
        draw();
      });
    tabs.append(mine, find);
    body.append(tabs, list);
    root.append(header, body);
    const nav = window.renderFootNav?.(ctx, "football");
    if (nav instanceof Node) root.append(nav);
    app.replaceChildren(root);
    function avatar(name) {
      const known = staff.some((row) => row[0] === name);
      const a = e(known ? "img" : "span", "ft-avatar");
      if (known) {
        a.src =
          "portraits/" +
          name
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-") +
          ".webp";
        a.alt = "";
      } else {
        a.textContent = name
          .split(" ")
          .map((x) => x[0])
          .slice(0, 2)
          .join("");
      }
      a.setAttribute("aria-hidden", "true");
      return a;
    }
    function draw() {
      mine.setAttribute("aria-pressed", String(!market));
      find.setAttribute("aria-pressed", String(market));
      list.replaceChildren();
      if (market) {
        function bar(values, current, set) {
          const group = e("div", "ft-filters");
          for (const v of values) {
            const button = b("", v, () => {
              set(v);
              draw();
            });
            button.setAttribute("aria-pressed", String(v === current));
            group.append(button);
          }
          return group;
        }
        list.append(
          bar(
            staff.map((r) => r[1]),
            role,
            (v) => {
              role = v;
            },
          ),
          bar(
            ["Todos", "Elite", "Muito bom", "Bom", "Mediano", "Ruim"],
            quality,
            (v) => {
              quality = v;
            },
          ),
        );
        const label = e("label", "ft-country", "País"),
          select = e("select");
        for (const n of ["", "Brasil", "França", "Holanda"]) {
          const o = e("option", "", n || "Todos os países");
          o.value = n;
          select.append(o);
        }
        select.value = nation;
        select.onchange = () => {
          nation = select.value;
          draw();
        };
        label.append(select);
        list.append(label);
        const current = staff.find((r) => r[1] === role);
        list.append(
          e(
            "p",
            "ft-muted",
            "Atual: " +
              current[0] +
              " · " +
              role +
              " · € " +
              current[5] +
              "K/mês",
          ),
        );
        const candidates =
          role === staff[0][1] &&
          (quality === "Todos" || quality === "Elite") &&
          (!nation || nation === "Brasil")
            ? [
                ["Lincon Lacerda", 64, 14],
                ["Phelipe Andrade", 64, 15],
                ["Diogo dos Escobar", 42, 15],
              ]
            : [];
        list.append(
          e("p", "ft-muted", candidates.length + " candidato(s) na amostra"),
        );
        for (const [name, age, salary] of candidates) {
          const row = e("article", "ft-card"),
            desc = e("div", "ft-column"),
            actions = e("div", "ft-actions");
          if (p.photos !== false) row.append(avatar(name));
          desc.append(
            e("strong", "", name),
            e(
              "small",
              "ft-muted",
              (p.flags !== false ? "🇧🇷 " : "") + "Brasil · " + age + " anos",
            ),
            e("span", "ft-stars", "★★★★★ Elite"),
          );
          actions.append(
            e("strong", "", "€ " + salary + "K/mês"),
            b("", "Contratar", () =>
              ctx.toast(
                name +
                  " é um candidato demonstrativo. Nenhuma contratação ou cobrança foi feita.",
              ),
            ),
          );
          row.append(desc, actions);
          list.append(row);
        }
        if (!candidates.length)
          list.append(
            e("p", "ft-muted", "Nenhum candidato nesta combinação de filtros."),
          );
        return;
      }
      list.append(
        e(
          "p",
          "ft-muted",
          "Sua equipe de trabalho acompanha você entre clubes. Nomes, avaliações e valores abaixo são ilustrativos.",
        ),
      );
      const advice = e("article", "ft-card ft-advice"),
        text = e("div", "ft-column");
      if (p.photos !== false) advice.append(avatar("Sassá da Xavier"));
      text.append(
        e("small", "ft-role", "♧ Auxiliar técnico"),
        e("strong", "", "Sassá da Xavier"),
        e("span", "ft-muted", "Conselho de exemplo, sem partida agendada"),
        e("strong", "ft-role", "Jogue mais ofensivo"),
        e("span", "", "Formação sugerida: 4–3–3 def."),
        e("small", "ft-muted", "O auxiliar dá a opinião. A decisão é sua."),
      );
      advice.append(text);
      list.append(advice);
      for (const [name, job, flag, country, age, salary, desc] of staff) {
        const row = e("article", "ft-card"),
          details = e("div", "ft-column"),
          actions = e("div", "ft-actions"),
          stars = e("span", "ft-stars", "★★★☆☆  Bom");
        stars.setAttribute("aria-label", "3 de 5 estrelas: bom");
        if (p.photos !== false) row.append(avatar(name));
        details.append(
          e("small", "ft-role", job),
          e("strong", "", name),
          e(
            "small",
            "ft-muted",
            (p.flags !== false ? flag + " " : "") +
              country +
              " · " +
              age +
              " anos",
          ),
          stars,
        );
        if (job === "Auxiliar técnico")
          details.append(e("small", "ft-muted", "Estilo: Equilibrado"));
        if (p.wages !== false)
          actions.append(e("strong", "", "€ " + salary + "K/mês"));
        actions.append(
          b("", "⇄ Trocar", () => {
            role = job;
            market = true;
            draw();
            find.focus();
          }),
          b("ft-danger", "⊗ Demitir", () =>
            ctx.toast(
              "Demitir " +
                name +
                " não está disponível neste protótipo. Nenhuma alteração foi feita.",
            ),
          ),
        );
        row.append(details, actions);
        list.append(row, e("p", "ft-description", desc));
      }
      const total = e("div", "ft-card ft-pay");
      total.append(
        e("strong", "", "Folha da comissão"),
        e("strong", "", "€ 31K/mês"),
      );
      list.append(
        total,
        e(
          "p",
          "ft-description ft-note",
          "Valores demonstrativos. O protótipo não movimenta o caixa nem altera contratos.",
        ),
      );
    }
    draw();
  };
})();
