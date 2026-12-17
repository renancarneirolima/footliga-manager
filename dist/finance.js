(() => {
  window.renderFootFinance = (app, ctx) => {
    const page = document.createElement("section");
    page.className = "f-fin";
    app.replaceChildren(page);
    const tabs = [
      "Resumo",
      "Ingressos e sócios",
      "Patrocínio",
      "Folha e dívidas",
    ];
    page.innerHTML =
      '<header><h1>FINANÇAS</h1><small>Dados ilustrativos · modo demonstração</small></header><section class="f-fin-hero"><small>Caixa disponível</small><strong>R$ 13,9 mi</strong><div><span>Receitas <b>R$ 3,7 mi</b></span><span>Despesas <b>R$ 0</b></span><span>Resultado <b>+R$ 3,7 mi</b></span></div></section><nav aria-label="Painéis de finanças"></nav><div data-fin-body></div>';
    const nav = page.querySelector("nav"),
      body = page.querySelector("[data-fin-body]");
    const summaries = [
      ["Ingressos e sócios", "Sem dados de bilheteria ou mensalidades."],
      ["Patrocínio", "Nenhum contrato cadastrado na demonstração."],
      ["Folha e dívidas", "Sem dados de salários, parcelas ou dívidas."],
    ];
    const panel = (title, content) =>
      '<section class="f-fin-card"><h2>' +
      title +
      "</h2>" +
      content +
      "</section>";
    function draw(i) {
      if (i) {
        body.innerHTML = panel(
          summaries[i - 1][0],
          "<p>" + summaries[i - 1][1] + "</p>",
        );
        return;
      }
      body.innerHTML =
        panel(
          "Mês típico",
          "<dl><div><dt>Recebimentos</dt><dd>R$ 3,7 mi</dd></div><div><dt>Despesas</dt><dd>R$ 0</dd></div></dl>",
        ) +
        panel(
          "Extrato",
          '<label>Tipo de movimentação <select><option value="all">Todas</option><option value="in">Entradas</option><option value="out">Saídas</option></select></label><p data-fin-empty role="status">Nenhuma movimentação registrada.</p>',
        ) +
        panel("Evolução do caixa", "<p>Sem histórico para exibir.</p>") +
        panel(
          "Diretoria",
          "<ul><li>Manter o caixa positivo.</li><li>Acompanhar a folha ao longo da temporada.</li></ul><small>Metas ilustrativas.</small>",
        ) +
        panel(
          "SAF por escolha",
          "<p>Área informativa. Não é possível iniciar uma aquisição nesta versão.</p>",
        );
      body.querySelector("select").onchange = (e) => {
        body.querySelector("[data-fin-empty]").textContent = {
          all: "Nenhuma movimentação registrada.",
          in: "Nenhuma entrada registrada.",
          out: "Nenhuma saída registrada.",
        }[e.target.value];
      };
    }
    tabs.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = s;
      b.setAttribute("aria-pressed", String(i === 0));
      b.onclick = () => {
        [...nav.children].forEach((x) =>
          x.setAttribute("aria-pressed", String(x === b)),
        );
        draw(i);
      };
      nav.append(b);
    });
    draw(0);
    const bottom = window.renderFootNav?.(ctx, "football");
    if (typeof bottom === "string")
      page.insertAdjacentHTML("beforeend", bottom);
    else if (bottom?.nodeType) page.append(bottom);
  };
})();
