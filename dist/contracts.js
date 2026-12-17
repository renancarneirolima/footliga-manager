(() => {
  "use strict";
  const players = [
    ["Sávio", "LE", 31, 38, 71, 80],
    ["Éder", "ZD", 31, 38, 70, 78],
    ["Luizão", "ZD", 33, 39, 71, 79],
    ["Rafael Ramos", "LD", 31, 39, 73, 82],
    ["Richardson", "VOL", 35, 38, 72, 81],
    ["Vina", "MA", 35, 39, 74, 83],
    ["Giovanni Pavani", "VOL", 29, 37, 74, 83],
    ["Melk", "MA", 20, 31, 62, 69],
    ["Lucca", "ATA", 23, 37, 67, 75],
    ["Stanley Boateng", "ZD", 21, 29, 53, 60],
  ];
  const slug = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
  window.renderFootContracts = (app, ctx) => {
    const page = document.createElement("section");
    page.className = "fct";
    app.replaceChildren(page);
    const pool = ctx.activeSave?.club === "Ceará" ? players : [],
      p = ctx.prefs || {},
      picked = new Set(),
      periods = ["6 meses", "1 ano", "2 anos", "3 anos", "4 anos", "5 anos"];
    let tab = 3,
      term = 1;
    const key = "footliga/contracts/auto/" + (ctx.activeSave?.id ?? "demo");
    let auto = false;
    try {
      auto = localStorage.getItem(key) === "1";
    } catch {}
    page.innerHTML =
      '<header><h1>♧ &nbsp;CONTRATOS</h1><button data-info>ⓘ &nbsp;Info</button></header><div class="fct-body"><label class="fct-switch"><span>Renovar contratos auto<small>Renova sozinho quem fica sem contrato</small></span><input type="checkbox" data-auto></label><div class="fct-smalltitle">Mostrar <small>Folha mensal · amostra</small></div><div class="fct-tabs"></div><div class="fct-smalltitle fct-summary"></div><div data-list></div></div><footer><div class="fct-smalltitle">Novo prazo</div><div class="fct-periods"></div><button data-preview></button><p role="status"></p></footer>';
    const select = page.querySelector("[data-auto]");
    select.checked = auto;
    select.onchange = () => {
      try {
        localStorage.setItem(key, select.checked ? "1" : "0");
      } catch {
        ctx.toast("Não foi possível salvar a preferência.");
      }
    };
    page.querySelector("[data-info]").onclick = () =>
      ctx.toast(
        "Amostra de contratos. A renovação é uma prévia, sem alterar o caixa.",
      );
    const list = page.querySelector("[data-list]"),
      tabs = page.querySelector(".fct-tabs"),
      summary = page.querySelector(".fct-summary"),
      periodsBox = page.querySelector(".fct-periods"),
      preview = page.querySelector("[data-preview]"),
      status = page.querySelector("[role=status]");
    function refresh() {
      preview.disabled = picked.size === 0;
      preview.textContent = "Renovar " + picked.size + " por " + periods[term];
      status.textContent = "";
      const all = summary.querySelector("input");
      if (all) {
        all.checked = pool.length > 0 && picked.size === pool.length;
        all.indeterminate = picked.size > 0 && picked.size < pool.length;
      }
    }
    function draw() {
      const rows = tab >= 2 ? pool : [];
      tabs.innerHTML = ["Vencidos", "Até 6 meses", "Até 1 ano", "Todos"]
        .map(
          (t, i) =>
            '<button aria-pressed="' +
            (tab === i) +
            '"><b>' +
            (i >= 2 ? pool.length : 0) +
            "</b>" +
            t +
            "</button>",
        )
        .join("");
      [...tabs.children].forEach(
        (b, i) =>
          (b.onclick = () => {
            tab = i;
            picked.clear();
            draw();
            tabs.children[i].focus({ preventScroll: true });
          }),
      );
      summary.innerHTML =
        "Jogadores (" +
        rows.length +
        ') <label><input type="checkbox"> Marcar todos</label> Força';
      list.replaceChildren();
      if (!rows.length) {
        list.textContent = "Nenhum contrato nesta seleção.";
      } else
        rows.forEach(([name, pos, age, force, wage, offer], index) => {
          const row = document.createElement("label");
          row.className = "fct-contract";
          row.innerHTML =
            '<input type="checkbox" aria-label="Selecionar ' +
            name +
            '">' +
            (p.photos !== false
              ? '<img src="portraits/' + slug(name) + '.webp" alt="">'
              : "") +
            '<span class="fct-who"><b><i>' +
            pos +
            "</i> " +
            name +
            "</b><small>" +
            age +
            'a · J 0 &nbsp; G 0 &nbsp; A 0</small></span><b class="fct-force">' +
            force +
            '</b><small class="fct-year">◷ 1 ano</small>' +
            (p.wages !== false
              ? '<small class="fct-offer"><s>€ ' +
                wage +
                "K</s> → <b>€ " +
                offer +
                "K/mês</b></small>"
              : "");
          const c = row.querySelector("input");
          c.checked = picked.has(index);
          c.onchange = () => {
            c.checked ? picked.add(index) : picked.delete(index);
            refresh();
          };
          list.append(row);
        });
      const all = summary.querySelector("input");
      all.disabled = !rows.length;
      all.onchange = () => {
        const yes = all.checked;
        picked.clear();
        list.querySelectorAll("input").forEach((b, i) => {
          b.checked = yes;
          if (yes) picked.add(i);
        });
        refresh();
      };
      periodsBox.innerHTML = periods
        .map(
          (v, i) =>
            '<button aria-pressed="' + (term === i) + '">' + v + "</button>",
        )
        .join("");
      [...periodsBox.children].forEach(
        (b, i) =>
          (b.onclick = () => {
            term = i;
            draw();
            periodsBox.children[i].focus({ preventScroll: true });
          }),
      );
      refresh();
    }
    preview.onclick = () => {
      status.textContent =
        "Prévia de renovação para " +
        picked.size +
        " jogador(es). Nenhum contrato foi alterado.";
    };
    draw();
    const nav = window.renderFootNav?.(ctx, "football");
    if (nav?.nodeType) page.append(nav);
  };
})();
