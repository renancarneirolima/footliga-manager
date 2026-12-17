(() => {
  "use strict";
  function e(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  }
  function box(view, kind) {
    const body = e("div", "fwh fwh-" + kind);
    view.append(body);
    return body;
  }
  window.renderFootRecap = (app, ctx) => {
    const view = window.footWorld(app, ctx, "Retrospectiva da temporada", "▣"),
      body = box(view, "recap");
    body.append(
      window.footWorldEmpty(
        "▣",
        "A retrospectiva aparece quando uma temporada termina. Jogue até o fim do ano para ver o resumo.",
      ),
    );
  };
  window.renderFootPastSeasons = (app, ctx) => {
    const view = window.footWorld(app, ctx, "Anos anteriores", "◷"),
      body = box(view, "past");
    const info = e("details", "fwh-info"),
      tabs = e("div", "fwh-tabs"),
      result = e("div", "fwh-result");
    info.append(
      e("summary", "", "ⓘ Info"),
      e(
        "p",
        "",
        "Consulte classificações, resultados de copas e artilharia de temporadas registradas neste save.",
      ),
    );
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "Histórico por categoria");
    result.setAttribute("aria-live", "polite");
    const choices = [
      [
        "Classificação",
        "Ainda não há temporadas fechadas. Quando a primeira terminar, ela aparece aqui.",
      ],
      ["Copas", "Ainda não há resultados de copas de temporadas encerradas."],
      [
        "Artilharia do ano",
        "Nenhum artilheiro de temporada encerrada foi registrado.",
      ],
      ["Todos os tempos", "Nenhum gol registrado no histórico deste save."],
    ];
    const buttons = choices.map(([title], i) => {
      const b = e("button", "", title);
      b.type = "button";
      b.onclick = () => show(i);
      tabs.append(b);
      return b;
    });
    function show(i) {
      buttons.forEach((b, j) =>
        b.setAttribute("aria-pressed", String(i === j)),
      );
      result.replaceChildren(window.footWorldEmpty("◷", choices[i][1]));
    }
    view.previousElementSibling.append(info);
    body.append(tabs, result);
    show(0);
  };
  window.renderFootTopTransfers = (app, ctx) => {
    const view = window.footWorld(app, ctx, "Maiores transferências", "⇄"),
      body = box(view, "transfers");
    body.append(
      window.footWorldEmpty(
        "⇄",
        "Nenhuma transferência registrada neste ano.",
        "As 20 transferências mais caras do mundo em cada temporada. As temporadas jogadas antes começam vazias.",
      ),
    );
  };
})();
