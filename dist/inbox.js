window.renderFootInbox = function (app, ctx) {
  const mail = [
    [
      "Diretoria",
      "Bem-vindo ao clube",
      "A diretoria dá as boas-vindas ao novo treinador.",
      "⚑",
    ],
    [
      "Diretoria",
      "Objetivos da temporada",
      "Confira os objetivos definidos para a temporada.",
      "◎",
    ],
    [
      "Departamento Financeiro",
      "Patrocínio Máster",
      "O clube pode avaliar propostas de patrocínio máster.",
      "◈",
    ],
    [
      "Departamento Financeiro",
      "Material esportivo",
      "Confira as opções de fornecimento de material esportivo.",
      "◈",
    ],
    [
      "Departamento Financeiro",
      "Patrocínio de manga",
      "Veja as oportunidades de patrocínio de manga.",
      "◈",
    ],
    [
      "Federação",
      "Janela de transferências",
      "Consulte o calendário de transferências da carreira.",
      "⇄",
    ],
    [
      "Comissão Técnica",
      "Planejamento do elenco",
      "A comissão preparou um resumo do elenco para você.",
      "▤",
    ],
    [
      "Departamento Médico",
      "Avaliação do elenco",
      "A equipe médica iniciou os exames de pré-temporada.",
      "+",
    ],
    [
      "Assessoria de Imprensa",
      "Apresentação do treinador",
      "A assessoria está preparando sua apresentação ao clube.",
      "✦",
    ],
  ];
  const read = new Set(ctx.activeSave?.inboxRead || []);
  let filter = "Todos";
  function draw() {
    app.innerHTML =
      '<main class="fl-inbox"><header><h1>✉ Caixa de entrada</h1><div><p></p><button type="button" class="fl-inbox-mark">Marcar todas como lidas</button></div></header><nav aria-label="Filtrar mensagens"></nav><section class="fl-inbox-list" aria-label="Mensagens da carreira"></section><dialog><form method="dialog"><small>Mensagem da carreira · Demo</small><h2></h2><p></p><button>Fechar</button></form></dialog></main>';
    const root = app.firstElementChild,
      count = mail.length - read.size,
      list = root.querySelector(".fl-inbox-list"),
      dialog = root.querySelector("dialog");
    root.querySelector("header p").textContent =
      count === 1 ? "1 não lida" : count + " não lidas";
    const mark = root.querySelector(".fl-inbox-mark");
    mark.disabled = !count;
    mark.onclick = () => {
      mail.forEach((_, i) => read.add(i));
      ctx.updateCurrent({ inboxRead: [...read] });
      draw();
      rootFocus(".fl-inbox-mark");
    };
    function rootFocus(selector) {
      app.querySelector(selector)?.focus();
    }
    ["Todos", "Não lidas", "Lidas"].forEach((label, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.setAttribute("aria-pressed", String(label === filter));
      b.onclick = () => {
        filter = label;
        draw();
        rootFocus(".fl-inbox nav button:nth-child(" + (i + 1) + ")");
      };
      root.querySelector("nav").append(b);
    });
    mail.forEach(([sender, subject, excerpt, icon], i) => {
      const unread = !read.has(i);
      if ((filter === "Não lidas" && !unread) || (filter === "Lidas" && unread))
        return;
      const row = document.createElement("button");
      row.type = "button";
      row.className = "fl-inbox-row";
      row.dataset.id = i;
      row.dataset.unread = unread;
      row.dataset.tint = i % 4;
      row.innerHTML =
        '<span class="fl-inbox-icon" aria-hidden="true"></span><span class="fl-inbox-copy"><span class="fl-inbox-meta"><strong></strong><time>2027 – Semana 1</time></span><b></b><span class="fl-inbox-preview"></span></span><span class="fl-inbox-dot" aria-hidden="true"></span>';
      row.querySelector(".fl-inbox-icon").textContent = icon;
      row.querySelector("strong").textContent = sender;
      row.querySelector("b").textContent = subject;
      row.querySelector(".fl-inbox-preview").textContent = excerpt;
      if (unread) row.setAttribute("aria-label", subject + ", não lida");
      row.onclick = () => {
        if (unread) {
          read.add(i);
          ctx.updateCurrent({ inboxRead: [...read] });
        }
        dialog.querySelector("h2").textContent = subject;
        dialog.querySelector("p").textContent = excerpt;
        dialog.onclose = () => {
          draw();
          rootFocus(
            '.fl-inbox-row[data-id="' +
              i +
              '"], .fl-inbox nav button[aria-pressed="true"]',
          );
        };
        dialog.showModal();
      };
      list.append(row);
    });
    if (!list.children.length)
      list.textContent = "Nenhuma mensagem neste filtro.";
    const nav = window.renderFootNav?.(ctx, "career");
    if (typeof nav === "string") app.insertAdjacentHTML("beforeend", nav);
    else if (nav instanceof Node) app.append(nav);
  }
  draw();
};
