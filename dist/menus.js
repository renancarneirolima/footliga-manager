(function () {
  "use strict";
  const data = {
    career: [
      [
        "Você",
        ["☑", "Pendências", "pending"],
        ["♙", "Minha carreira", "career"],
        ["♧", "Conquistas", "achievements"],
        ["✉", "Caixa de entrada", "inbox"],
        ["▤", "Notícias"],
        ["▣", "Vagas no mercado", "market"],
        ["♧", "Ligas online"],
      ],
      [
        "Jogos",
        ["▥", "Classificação e jogos", "standings"],
        ["▦", "Meus jogos", "games"],
        ["☷", "Resultados"],
        ["▦", "Marcar amistosos", "friendlies"],
        ["ϟ", "X1 com meu clube"],
      ],
      ["", ["⇥", "Pedir demissão"]],
    ],
    football: [
      [
        "Meu clube",
        ["♧", "Juniores", "youth"],
        ["◉", "Equipe B", "teamB"],
        ["▣", "Estádio", "ground"],
        ["↔", "Treinamento", "training"],
        ["✚", "Departamento médico", "medical"],
        ["▤", "Finanças", "finance"],
        ["⚐", "Patrocínios", "sponsors"],
        ["♧", "Comissão técnica", "staff"],
        ["▤", "Contratos", "contracts"],
        ["▥", "Estatísticas do elenco", "stats"],
        ["⌁", "Raio-X do time", "teamOverview"],
        ["♜", "Sala de troféus", "trophy"],
      ],
      [
        "Mercado",
        ["⬡", "Times", "clubs"],
        ["⚲", "Procurar jogadores", "playerSearch"],
        ["♡", "Favoritos", "favorites"],
        ["⇄", "Comparar jogadores", "compare"],
      ],
    ],
  };
  Object.assign(data, {
    world: [
      [
        "Rankings",
        ["▥", "Ranking de clubes", "clubRanking"],
        ["♙", "Ranking de técnicos", "coachRanking"],
        ["⇅", "Dança dos técnicos", "coachChanges"],
        ["◔", "Ranking de árbitros", "referees"],
        ["▣", "Presidentes", "presidents"],
        ["♧", "Ranking de camisas", "shirts"],
      ],
      [
        "Competições",
        ["⚽", "Artilharia", "topScorers"],
        ["♧", "Prêmios", "awards"],
        ["⚐", "Classificados", "qualified"],
        ["♙", "Rankings de jogadores", "playerRankings"],
        ["☆", "Time da rodada", "teamOfRound"],
        ["♜", "Campeões do ano", "yearChampions"],
        ["▤", "Retrospectiva da temporada", "recap"],
        ["◷", "Anos anteriores", "pastSeasons"],
        ["⇄", "Maiores transferências", "topTransfers"],
        ["▥", "Recordes do mundo", "worldRecords"],
      ],
    ],
    settings: [
      ["", ["◎", "Modo online"]],
      [
        "Jogo salvo",
        ["▣", "Salvar jogo", "save"],
        ["▱", "Jogos salvos", "saves"],
        ["⟳", "Reiniciar temporada"],
        ["⌂", "Menu principal", "home"],
      ],
      [
        "Aplicativo",
        ["◉", "Meu perfil"],
        ["♧", "Atualizações"],
        ["☷", "Configurações", "settings"],
      ],
    ],
  });
  const names = {
    career: "Carreira",
    football: "Futebol",
    world: "Mundo",
    settings: "Configurações",
  };
  let current,
    keyboardInput = true;
  document.addEventListener(
    "pointerdown",
    () => {
      keyboardInput = false;
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    "keydown",
    () => {
      keyboardInput = true;
      if (current?.el) current.el.dataset.keyboard = "true";
    },
    true,
  );
  window.closeFootMenu = (focus = false) => current?.close(focus);
  const paths = {
    "☑": "M5 3h14v18H5z M8 12l3 3 5-6",
    "✉": "M3 5h18v14H3z M3 6l9 7 9-7",
    "▥": "M3 21V10h4v11m3 0V3h4v18m3 0V7h4v14",
    "♙": "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 8a8 6 0 0 1 16 0z",
    "◷": "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20m0 4v7h5",
    "⇄": "M3 7h17m-5-5 5 5-5 5m6 5H4m5-5-5 5 5 5",
    "▦": "M3 6h18v15H3zM3 10h18M8 3v5m8-5v5m-8 5h1m6 0h1m-8 4h1m6 0h1",
    "▣": "M3 8h18v13H3zM8 8V4h8v4M3 13h18",
    "♜": "M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v3a5 5 0 0 0 5 5m9-8h4v3a5 5 0 0 1-5 5m-4 1v6m-5 1h10",
    "♡": "M12 20s-9-5-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 11-9 11z",
    "☷": "M7 6h14m-14 6h14m-14 6h14M3 6h1m-1 6h1m-1 6h1",
    "⇥": "M11 4H4v16h7m-2-8h11m-4-4 4 4-4 4",
  };
  const labelledPaths = {
    "Ranking de clubes": "M1 21V8h7v13zm7 0V2h7v19zm7 0V10h7v11z",
    "Recordes do mundo": "M1 21V8h7v13zm7 0V2h7v19zm7 0V10h7v11z",
    Presidentes:
      "M5 2h14v20H5zM10 5h4m-4 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0zm-1 4q3-3 6 0",
    Conquistas:
      "M3 3h18l-4 6H7z M12 19a5 5 0 1 0 0-10 5 5 0 1 0 0 10z M9 19l-2 3-2-1 2-5m8 3 2 3 2-1-2-5",
    "Minha carreira":
      "M12 13a5 5 0 1 0 0-10 5 5 0 1 0 0 10z M8 13l-4 7 4-1 2 3 3-7m2-2 5 7-4-1-2 3-2-5",
    Notícias: "M4 4h14v15H4z M18 8h3v13H6m1-13h7m-7 4h7m-7 4h7",
    "Vagas no mercado": paths["▣"],
    Juniores:
      "M10 11a3 3 0 1 0-6 0 3 3 0 1 0 6 0zm5-3a3 3 0 1 0 0-6 3 3 0 1 0 0 6zM1 21a6 6 0 0 1 12 0zm12-2h9a6 6 0 0 0-9-5",
    "Equipe B":
      "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20zM8 10l4-3 4 3-2 5h-4z M12 7V3m-4 7-5-1m7 6-3 5m7-5 3 5m-1-10 5-1",
    Estádio:
      "M2 12q10-6 20 0v8H2zm0 0q10 6 20 0M6 8V4m0 0 4 2H6m11 1V2m0 0 4 2h-4",
    Treinamento: "M2 9v6m3-9v12m3-14v16m0-8h8m0-8v16m3-14v12m3-9v6",
    "Departamento médico": "M3 7h18v14H3zM8 7V3h8v4M9 14h6m-3-3v6",
    Finanças:
      "M2 5h20v14H2zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0zm-10-4a3 3 0 0 0 2-2m10 0a3 3 0 0 0 3 2M5 16l2 2m10 0 3-2",
    Patrocínios: "M3 9h6l11-5v16l-11-5H3zm6 6 2 7H7l-1-7",
    Contratos: "M5 2h9l6 6v14H5zm9 0v7h6M8 13h8m-8 4h8",
    "Raio-X do time": "M2 18l6-7 5 3 8-10m-18 13v3h3m13-16h3v3",
    Times: "M3 4l9-2 9 2v7c0 6-5 10-9 12-4-2-9-6-9-12z",
    "Procurar jogadores": "M18 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0zm-2 6 6 6",
    "Ranking de árbitros": "M4 13a6 6 0 1 0 10-4h7v5h-6M6 3l2 3m4-5v4m5-3-2 3",
    "Ranking de camisas": "M8 3 2 7l3 6 3-2v10h8V11l3 2 3-6-6-4c-2 3-6 3-8 0z",
    Classificados: "M4 22V3l7-2 8 3v11l-8-3-7 2",
    "Time da rodada": "M12 2l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z",
    "Retrospectiva da temporada": "M2 7h20v14H2zM4 4h16M7 1h10",
    "Jogo salvo": "M3 3h15l3 3v15H3zM6 3v7h11V3M7 20v-7h10v7",
    "Jogos salvos": "M2 6h7l3 3h10v11H2z",
    "Modo online":
      "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20zm0-20c-6 6-6 14 0 20 6-6 6-14 0-20zM3 8h18M3 16h18",
    "Menu principal": "M2 10 12 2l10 8m-18-1v12h6v-6h4v6h6V9",
    Configurações:
      "M3 5h7m5 0h6M3 12h11m5 0h2M3 19h3m5 0h10M10 3h5v4h-5zm4 7h5v4h-5zm-8 7h5v4H6z",
  };
  Object.assign(labelledPaths, {
    Resultados: "M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1",
    "Marcar amistosos": "M3 6h18v15H3zM3 10h18M8 3v5m8-5v5M9 15h6m-3-3v6",
    "X1 com meu clube": "M13 2 4 14h7l-1 8 10-12h-7z",
    "Dança dos técnicos": "M7 3v17m-4-4 4 4 4-4M17 21V4m-4 4 4-4 4 4",
    "Reiniciar temporada": "M20 8a8.4 8.4 0 1 0 .5 7M20 3v5h-5",
    "Meu perfil": "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6 7v-1a6 6 0 0 1 12 0v1",
    Atualizações: "M5 17h14l-2-3v-3a5 5 0 0 0-10 0v3zM9.5 20a2.5 2.5 0 0 0 5 0M12 4V2",
    "Voltar ao menu": "M14 6 8 12l6 6",
  });
  labelledPaths["Salvar jogo"] = labelledPaths["Jogo salvo"];
  labelledPaths["Comissão técnica"] = labelledPaths.Juniores;
  labelledPaths["Ligas online"] = labelledPaths.Juniores;
  labelledPaths["Artilharia"] = labelledPaths["Equipe B"];
  labelledPaths["Prêmios"] = labelledPaths.Conquistas;
  labelledPaths["Rankings de jogadores"] = labelledPaths["Minha carreira"];
  function symbol(icon, label) {
    const n = document.createElement("span");
    n.setAttribute("aria-hidden", "true");
    const d = labelledPaths[label] || paths[icon];
    if (d)
      n.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="' +
        d +
        '"/></svg>';
    else n.textContent = icon;
    return n;
  }
  window.openFootMenu = function (key, anchor, ctx) {
    if (!data[key] || !anchor) return;
    const toggle = current?.anchor === anchor;
    current?.close(false);
    if (toggle) return;
    const el = document.createElement("div");
    el.className = "fl-game-menu";
    el.dataset.menu = key;
    el.dataset.keyboard = String(keyboardInput);
    el.id = "fl-game-menu";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", names[key]);
    const control = (icon, label, fn) => {
      const b = document.createElement("button");
      b.type = "button";
      const i = symbol(icon, label);
      const text = document.createElement("span");
      text.className = "fgm-label";
      text.textContent = label;
      b.append(i, text);
      if (label === "Caixa de entrada") {
        const count = Math.max(
          0,
          9 - new Set(ctx.activeSave?.inboxRead || []).size,
        );
        if (count) {
          const badge = document.createElement("small");
          badge.className = "fgm-count";
          badge.textContent = String(count);
          badge.setAttribute("aria-label", count + " não lidas");
          b.append(badge);
        }
      }
      b.onclick = fn;
      return b;
    };
    document.body.append(el);
    anchor.setAttribute("aria-expanded", "true");
    anchor.setAttribute("aria-controls", el.id);
    function layout() {
      const box = anchor.getBoundingClientRect(),
        v = window.visualViewport,
        h = v?.height ?? innerHeight,
        w = v?.width ?? innerWidth,
        y = v?.offsetTop ?? 0,
        x = v?.offsetLeft ?? 0;
      const mobile = w <= 620;
      const gutter = Math.min(9, w * 0.035);
      const bottomEdge = Math.min(box.top - (mobile ? 3 : 6), y + h - gutter);
      const available = bottomEdge - y - gutter;
      const above = available >= 84;
      const topEdge = Math.max(y + gutter, box.bottom + 3);
      el.style.top = above ? "auto" : Math.min(topEdge, y + h - gutter) + "px";
      el.style.bottom = above ? Math.max(0, innerHeight - bottomEdge) + "px" : "auto";
      el.style.maxHeight = Math.max(
        0,
        above ? available : y + h - gutter - topEdge,
      ) + "px";
      const width = Math.min(420, w - gutter * 2, Math.max(232, w * 0.728));
      el.style.width = width + "px";
      const left = mobile
        ? key === "career" ? x + w * 0.098 : x + w - width - gutter
        : box.left + box.width / 2 - width / 2;
      el.style.left = Math.max(x + gutter, Math.min(x + w - width - gutter, left)) + "px";
    }
    function outside(e) {
      if (!el.contains(e.target) && !anchor.contains(e.target)) close(false);
    }
    function focusLeave(e) {
      if (!el.contains(e.target) && !anchor.contains(e.target)) close(false);
    }
    function keyboard(e) {
      if (
        e.defaultPrevented ||
        (!el.contains(e.target) && !anchor.contains(e.target))
      ) return;
      if (e.key === "Escape") {
        e.preventDefault();
        if (previewTrigger) returnToMenu();
        else close(true);
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
      const rows = [...el.querySelectorAll("button:not([disabled])")];
      if (!rows.length) return;
      const index = rows.indexOf(document.activeElement);
      const next = e.key === "Home"
        ? 0
        : e.key === "End"
          ? rows.length - 1
          : index < 0
            ? e.key === "ArrowDown" ? 0 : rows.length - 1
            : (index + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length;
      e.preventDefault();
      rows[next].focus();
    }
    function close(focus) {
      el.remove();
      anchor.setAttribute("aria-expanded", "false");
      anchor.removeAttribute("aria-controls");
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", keyboard);
      document.removeEventListener("focusin", focusLeave);
      window.removeEventListener("resize", layout);
      window.visualViewport?.removeEventListener("resize", layout);
      window.visualViewport?.removeEventListener("scroll", layout);
      if (current?.anchor === anchor) current = null;
      if (focus && anchor.isConnected) anchor.focus();
    }
    let previewTrigger = null;
    let previewScroll = 0;
    function returnToMenu() {
      const label = previewTrigger;
      const scrollTop = previewScroll;
      previewTrigger = null;
      render(label);
      el.scrollTop = scrollTop;
    }
    function preview(label) {
      previewTrigger = label;
      previewScroll = el.scrollTop;
      el.dataset.preview = "true";
      el.replaceChildren();
      el.setAttribute("aria-label", label);
      const back = control("‹", "Voltar ao menu", returnToMenu),
        h = document.createElement("h3"),
        p = document.createElement("p");
      h.textContent = label;
      p.textContent =
        label === "Ligas online" || label === "Modo online"
          ? "Indisponível no modo offline."
          : label === "Pedir demissão"
            ? "A demissão não está disponível nesta prévia. Seu save não foi alterado."
            : "Esta seção está em prévia e ainda não tem ações disponíveis.";
      el.append(back, h, p);
      back.focus({ preventScroll: true });
    }
    function render(focusLabel) {
      delete el.dataset.preview;
      el.replaceChildren();
      el.setAttribute("aria-label", names[key]);
      for (const [title, ...items] of data[key]) {
        const sec = document.createElement("section");
        if (title) {
          const h = document.createElement("h3");
          h.textContent = title;
          sec.append(h);
        } else
          sec.classList.add(key === "settings" ? "fgm-online" : "fgm-divider");
        for (const [icon, label, dest] of items)
          sec.append(
            control(icon, label, () => {
              if (dest === "save") {
                close(true);
                ctx.saveCurrent();
              } else if (dest) {
                close(false);
                ctx.go(dest);
              } else preview(label);
            }),
          );
        el.append(sec);
      }
      const rows = [...el.querySelectorAll("button")];
      const target = focusLabel ? rows.find((row) => row.querySelector(".fgm-label")?.textContent === focusLabel) : rows[0];
      target?.focus({ preventScroll: true });
    }
    current = { anchor, close, el };
    layout();
    render();
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", keyboard);
    document.addEventListener("focusin", focusLeave);
    window.addEventListener("resize", layout);
    window.visualViewport?.addEventListener("resize", layout);
    window.visualViewport?.addEventListener("scroll", layout);
  };
})();
