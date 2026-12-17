window.renderFootPending = function (app, ctx) {
  app.innerHTML =
    '<div class="fl-pend"><header><div><div class="fl-pend-title"><i aria-hidden="true">✓</i><h1>Pendências</h1></div><p>3 itens pendentes</p></div><small>Demo</small></header><section><h2>⚑ Objetivos da temporada</h2><article><div><h3>Finanças</h3><p>Fechar a temporada com saldo positivo</p></div><span aria-hidden="true">◈</span></article><article><div><h3>Campeonato nacional</h3><p class="fl-pend-objective"></p></div><span aria-hidden="true">◎</span></article></section><section><h2>♧ Clube</h2><div class="fl-pend-offers"></div></section><dialog class="fl-pend-dialog"><form method="dialog"><h2></h2><p>Esta é uma demonstração. Ainda não há propostas disponíveis para negociação.</p><button>Fechar</button></form></dialog></div>';
  const el = app.firstElementChild;
  const club = String(ctx.activeSave?.club || "");
  el.querySelector(".fl-pend-objective").textContent = /cear[aá]/i.test(club)
    ? "Terminar a Série B entre os 8 primeiros"
    : "Cumprir a meta da diretoria na liga";
  const dialog = el.querySelector("dialog");
  [
    [
      "Patrocínio livre: dinheiro parado",
      "O espaço de patrocínio master está livre.",
    ],
    [
      "Falta patrocinador em uma área do clube",
      "O espaço de patrocínio secundário está livre.",
    ],
    [
      "Espaço de patrocínio vazio",
      "O espaço de material esportivo está livre.",
    ],
  ].forEach(function ([title, detail]) {
    const row = document.createElement("article");
    const heading = document.createElement("h3");
    heading.textContent = title;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Ver propostas";
    button.addEventListener("click", () => {
      dialog.querySelector("h2").textContent = title;
      dialog.showModal();
    });
    const meta = document.createElement("p");
    meta.textContent = detail;
    row.append(heading, meta, button);
    el.querySelector(".fl-pend-offers").append(row);
  });
  const nav = window.renderFootNav?.(ctx, "career");
  if (typeof nav === "string") app.insertAdjacentHTML("beforeend", nav);
  else if (nav instanceof Node) app.append(nav);
};
