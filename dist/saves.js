(function () {
  "use strict";
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function label(value) {
    if (typeof value === "string" || typeof value === "number")
      return String(value);
    if (value && typeof value === "object")
      return label(value.label || value.name || value.nome);
    return "";
  }
  function labels(value) {
    if (!Array.isArray(value)) return label(value);
    return Array.from(new Set(value.map(label).filter(Boolean))).join(", ");
  }
  function date(value) {
    if (!value) return "";
    var d = new Date(value);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("pt-BR");
  }
  function btn(text, cls, fn) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function frame(app, ctx, title, back) {
    var section = el("section", "fs-screen");
    section.append(
      btn("← Voltar", "fs-back", function () {
        ctx.go(back);
      }),
      el("p", "fs-kicker", "FOOTLIGA / OFFLINE"),
      el("h1", "fs-title", title),
    );
    app.replaceChildren(section);
    return section;
  }
  window.renderFootSaves = function (app, ctx) {
    var page = frame(app, ctx, "Carregar jogo", "home");
    var saves = Array.isArray(ctx.saves) ? ctx.saves.filter(Boolean) : [];
    if (!saves.length) {
      var empty = el("div", "fs-panel");
      empty.append(
        el("h2", "", "Nenhuma carreira salva"),
        el(
          "p",
          "fs-muted",
          "Comece um novo jogo para guardar sua carreira neste navegador.",
        ),
        btn("Novo jogo", "fs-main", function () {
          ctx.go("new");
        }),
      );
      page.append(empty);
      return;
    }
    page.append(
      el("p", "fs-muted", "Escolha uma carreira salva neste navegador."),
    );
    var list = el("ul", "fs-list");
    saves.forEach(function (s) {
      var li = el("li"),
        b = btn("", "fs-row", function () {
          ctx.openSave(s.id);
        });
      var info = el("span", "fs-info"),
        meta = [label(s.club), label(s.season), date(s.createdAt)].filter(
          Boolean,
        );
      info.append(
        el("strong", "", label(s.name) || "Carreira sem nome"),
        el("span", "fs-muted", meta.join(" · ")),
      );
      var arrow = el("span", "fs-arrow", "→");
      arrow.setAttribute("aria-hidden", "true");
      b.append(info, arrow);
      li.append(b);
      list.append(li);
    });
    page.append(list);
  };
  window.renderFootCareer = function (app, ctx) {
    var s = ctx.activeSave;
    if (!s) return window.renderFootSaves(app, ctx);
    var page = el("section", "fc-screen");
    var club =
      s.start === "free" || s.club === "Sem clube" ? "" : label(s.club);
    var name = label(s.name) || "Minha carreira",
      season = label(s.season);
    var head = el("header", "fc-head");
    var shareText =
      name +
      (club ? " · " + club : "") +
      (season ? " · Temporada " + season : "") +
      " · 0 títulos no Footliga Manager";
    var back = btn("▤", "fc-back", function () {
      ctx.go("roster");
    });
    back.setAttribute("aria-label", "Voltar ao elenco");
    head.append(
      back,
      el("h1", "", "Minha carreira"),
      btn(
        navigator.share ? "♧ Compartilhar" : "♧ Copiar resumo",
        "fc-share",
        async function () {
          try {
            if (navigator.share)
              await navigator.share({
                title: "Minha carreira, Footliga Manager",
                text: shareText,
              });
            else if (navigator.clipboard) {
              await navigator.clipboard.writeText(shareText);
              ctx.toast("Resumo copiado.");
            } else ctx.toast("A cópia não está disponível neste navegador.");
          } catch (error) {
            if (error.name !== "AbortError")
              ctx.toast("Não foi possível compartilhar o resumo.");
          }
        },
      ),
    );
    var content = el("div", "fc-content"),
      trophy = el("section", "fc-trophy"),
      score = el("div", "fc-score");
    content.append(trophy);
    score.append(
      el("span", "fc-medal", "🏆"),
      el("strong", "", "0"),
      el("span", "", "Títulos na carreira"),
    );
    trophy.append(
      score,
      el("p", "fc-identity", name + (club ? " · " + club : "")),
      el("p", "fc-muted", "Nenhum título conquistado ainda"),
      btn(
        "▤  Vagas no mercado                         ›",
        "fc-market",
        function () {
          ctx.go("market");
        },
      ),
    );
    var metrics = el("div", "fc-metrics");
    [
      ["▦", "1", "Temporadas"],
      ["♢", club ? "1" : "0", "Clubes"],
      ["✓", "0", "Vitórias (atual)"],
      ["♜", "0", "Títulos no ano"],
    ].forEach(function (x) {
      var box = el("div", "fc-box");
      box.append(
        el("span", "fc-muted", x[0]),
        el("strong", "", x[1]),
        el("span", "fc-muted", x[2]),
      );
      metrics.append(box);
    });
    content.append(metrics);
    function section(title) {
      var section = el("section", "fc-block");
      section.append(el("h2", "", title));
      content.append(section);
      return section;
    }
    var goals = section("▤ Metas do presidente"),
      goalBox = el("div", "fc-box");
    if (club) {
      goalBox.append(
        el("strong", "", "Diretoria · " + club),
        el(
          "p",
          "fc-muted",
          "Metas ilustrativas. O protótipo não acompanha o desempenho do clube.",
        ),
      );
      [
        [
          "Campeonato nacional",
          "Terminar entre os 8 primeiros",
          "Meta principal",
        ],
        ["Finanças", "Fechar a temporada no azul", "Meta secundária"],
      ].forEach(function (x) {
        var goal = el("div", "fc-goal");
        goal.append(
          el("strong", "", x[0]),
          el("span", "fc-muted", x[1]),
          el("small", "", x[2]),
        );
        goalBox.append(goal);
      });
    } else
      goalBox.append(el("p", "fc-muted", "Você ainda não comanda um clube."));
    goals.append(goalBox);
    section("▥ Recordes").append(
      el("p", "fc-muted", "Nenhum jogo oficial disputado."),
    );
    var history = section("▥ Retrospecto"),
      filters = el("div", "fc-filters"),
      result = el("div", "fc-chips");
    result.setAttribute("role", "status");
    function filter(title, values) {
      var select = el("select");
      select.setAttribute("aria-label", title);
      values.filter(Boolean).forEach(function (v) {
        select.append(el("option", "", v));
      });
      select.addEventListener("change", showResult);
      filters.append(select);
      return select;
    }
    var filterClub = filter("Filtrar retrospecto por clube", [
        "Todos os clubes",
        club,
      ]),
      filterYear = filter("Filtrar retrospecto por temporada", [
        "Todas as temporadas",
        season,
      ]);
    function showResult() {
      result.replaceChildren();
      result.setAttribute(
        "aria-label",
        "Retrospecto: " + filterClub.value + ", " + filterYear.value,
      );
      [
        "0 Partidas",
        "0 Vitórias",
        "0 Empates",
        "0 Derrotas",
        "0% Aproveitamento",
      ].forEach(function (x) {
        result.append(el("span", "", x));
      });
    }
    showResult();
    history.append(filters, result);
    [
      ["▦ Formações mais usadas", "Nenhuma formação registrada."],
      ["♧ Jogadores com mais jogos", "Nenhum jogador entrou em campo."],
      ["↑ Acessos conquistados", "Nenhum acesso na carreira ainda."],
      [
        "♢ Clubes treinados",
        club ? club + " · Atual" : "Nenhum clube treinado até agora.",
      ],
    ].forEach(function (x) {
      section(x[0]).append(el("div", "fc-box fc-muted", x[1]));
    });
    var card = el("details", "fc-box fc-details"),
      dl = el("dl", "fs-details");
    card.append(el("summary", "", "Informações do save"));
    function add(k, v) {
      if (!v) return;
      var pair = el("div");
      pair.append(el("dt", "", k), el("dd", "", v));
      dl.append(pair);
    }
    function division(value) {
      return Number.isInteger(value) && value > 0
        ? value + "ª divisão"
        : label(value);
    }
    var starts = {
      manual: "Clube escolhido",
      random: "Clube sorteado",
      free: "Sem clube",
    };
    if (s.start === "free") {
      add(
        "Origem dos convites",
        [label(s.offerRegion), division(s.offerDivision)]
          .filter(Boolean)
          .join(" · "),
      );
    } else {
      add("Clube", label(s.club));
      add(
        "Liga",
        [label(s.clubCountry), division(s.clubDivision)]
          .filter(Boolean)
          .join(" · "),
      );
    }
    add("Nacionalidade do técnico", label(s.coachNation));
    add("Reputação", label(s.reputation));
    add("Início", Object.hasOwn(starts, s.start) ? starts[s.start] : "");
    if (s.start === "random") {
      add("Países no sorteio", labels(s.randomCountries));
      add(
        "Divisões no sorteio",
        Array.isArray(s.randomDivisions)
          ? labels(s.randomDivisions.map(division))
          : "",
      );
    }
    add("Temporada", label(s.season));
    add("Países selecionados", labels(s.countries));
    add("Base de dados", label(s.database));
    add("Modo", label(s.mode));
    add("Criação", date(s.createdAt));
    card.append(dl);
    content.append(card);
    page.append(head, content);
    app.replaceChildren(page);
    var nav = window.renderFootNav?.(ctx, "career");
    if (nav instanceof Node) page.append(nav);
  };
})();
