(() => {
  "use strict";
  const teams = {
    Argentina: ["🇦🇷", "Boca Juniors", "River Plate", "Racing"],
    Brasil: [
      "🇧🇷",
      "Ceará",
      "Fortaleza",
      "Santos",
      "Flamengo",
      "Palmeiras",
      "Corinthians",
    ],
    Chile: ["🇨🇱", "Colo-Colo", "Universidad de Chile"],
    Colômbia: ["🇨🇴", "Atlético Nacional", "Millonarios"],
    Equador: ["🇪🇨", "Barcelona SC", "LDU Quito"],
    Paraguai: ["🇵🇾", "Olimpia", "Cerro Porteño"],
    Uruguai: ["🇺🇾", "Nacional", "Peñarol"],
    Alemanha: ["🇩🇪", "Bayern de Munique", "Borussia Dortmund"],
    Espanha: ["🇪🇸", "Real Madrid", "Barcelona"],
    França: ["🇫🇷", "Paris Saint-Germain", "Olympique de Marseille"],
    Inglaterra: ["🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}", "Arsenal", "Liverpool"],
    Itália: ["🇮🇹", "Inter de Milão", "Milan"],
    Portugal: ["🇵🇹", "Benfica", "Porto"],
  };
  const lower = {
    Brasil: ["Ceará", "Novorizontino"],
    Inglaterra: ["Norwich City", "Preston North End"],
    Espanha: ["Sporting de Gijón"],
    Itália: ["Bari"],
    Alemanha: ["Fortuna Düsseldorf"],
    França: ["Grenoble Foot 38"],
    Portugal: ["Leixões"],
  };
  Object.entries(lower).forEach(([c, clubs]) =>
    clubs.forEach((t) => {
      if (!teams[c].includes(t)) teams[c].push(t);
    }),
  );
  window.footCatalog = teams;
  const divisionOf = (c, t) => (lower[c]?.includes(t) ? 2 : 1);
  const divisionName = (d, c) =>
    d +
    "ª Divisão" +
    (c === "Brasil" ? " – Série " + (d === 1 ? "A" : "B") : "");
  const countries = Object.keys(teams),
    south = countries.slice(0, 7),
    eu = countries.slice(7),
    topEurope = ["Alemanha", "Espanha", "França", "Inglaterra", "Itália"];
  const countLabel = (value, singular, plural) =>
    value + " " + (value === 1 ? singular : plural);
  const comps = [
    ["estaduais", "Estaduais"],
    ["varzea", "Modo Fantasia: Várzea e Distritais"],
    ["selecoes", "Seleções"],
    ["internacionais", "Internacionais"],
    ["copa", "Copa nacional"],
    ["intercontinentais", "Intercontinentais"],
    ["grupos", "Grupos reais da Copa 2026"],
  ];
  const options = [
    [
      "janelas",
      "Janelas de transferência reais",
      "O mercado abre e fecha nas datas reais de cada país: no Brasil, no início do ano e no meio do ano; na Europa, no verão e em janeiro. Fora da janela, nada de compra, venda ou empréstimo. Desligado, o mercado fica aberto o ano todo.",
    ],
    ["mercado", "Mercado de transferências"],
    [
      "bloquear",
      "Bloquear propostas de clubes",
      "Outros clubes não chamam você durante a temporada. Só troca se pedir demissão.",
    ],
    [
      "convites",
      "Bloquear convites de seleções",
      "Disponível com a competição de seleções.",
    ],
    ["titulos", "Mostrar todos os títulos reais dos clubes"],
    ["florida", "Florida Cup na pré-temporada"],
    ["base", "Torneio de base na pré-temporada"],
  ];
  window.renderFootWizard = (app, ctx) => {
    let step = 1,
      selected = new Set(countries),
      mode = "Padrões do jogo",
      name = "",
      club = "Ceará",
      region = "Brasil",
      division = 2,
      coachNation = "Brasil",
      reputation = "Pelo clube",
      start = "manual",
      pool = new Set(countries),
      levels = new Set([1, 2]),
      busy = false;
    const rules = {
      sistema: "Fórmula por país",
      posicoes: "Simplificadas",
      estaduais: true,
      internacionais: true,
      copa: true,
      intercontinentais: true,
      titulos: true,
    };
    const btn = (act, title, extra = "") =>
      '<button type="button" data-act="' +
      act +
      '" ' +
      extra +
      ">" +
      title +
      "</button>";
    const marks = {
      globe:
        '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c6 5 6 13 0 18-6-5-6-13 0-18Z"/>',
      star: '<path d="m12 2 3 6.2 6.8 1-5 4.8 1.2 6.8-6-3.2-6 3.2 1.2-6.8-5-4.8 6.8-1Z" fill="currentColor" stroke="none"/>',
      db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v13c0 4 16 4 16 0V5M4 11c0 4 16 4 16 0"/>',
      shield: '<path d="m12 2 9 4-2 8-7 7-7-7-2-8Z M8 11l3 3 5-6"/>',
      tools:
        '<path d="m4 3 5 5-2 3-5-6m7 5 11 10 2-2L11 7m3 3 5-6m1-2-3 1 2 2 3-3m-9 12-7 7-3-3 8-7"/>',
      trophy:
        '<path d="M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3v2c0 3 2 5 5 5m9-7h4v2c0 3-2 5-5 5m-4 2v6m-4 1h8"/>',
    };
    const icon = (k) =>
      '<svg class="w-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      marks[k] +
      "</svg>";
    const group = (title, body) =>
      "<section><h2>" + title + "</h2>" + body + "</section>";
    function members(arr) {
      return arr
        .map(
          (c) =>
            '<label class="w-country"><input type="checkbox" name="country" value="' +
            c +
            '" ' +
            (selected.has(c) ? "checked" : "") +
            "><span>" +
            teams[c][0] +
            " " +
            c +
            "</span><small>" +
            countLabel(teams[c].length - 1, "time", "times") +
            "</small></label>",
        )
        .join("");
    }
    function first() {
      let n = 0;
      selected.forEach((c) => (n += teams[c].length - 1));
      return (
        group(
          "Base de dados",
          '<details class="w-db"><summary>' +
            icon("db") +
            "<span>Base 2027 <b>Amostra</b></span><small>Brasil 2027 · Europa 2026/27</small></summary><p>Catálogo de demonstração: " +
            countries.length +
            " países com clubes selecionados.</p></details>",
        ) +
        '<div class="w-tabs">' +
        ["Padrões do jogo", "Modo personalizado"]
          .map((v, i) =>
            btn(
              "tab" + i,
              icon(i ? "tools" : "shield") + v,
              'aria-pressed="' + (mode === v) + '"',
            ),
          )
          .join("") +
        "</div>" +
        (mode === "Padrões do jogo"
          ? '<div class="w-presets">' +
            btn("all", icon("globe") + "Jogar com todos os países") +
            btn("south", icon("globe") + "Am. do Sul") +
            btn("top", icon("star") + "Europa Top 5") +
            btn("eu", icon("globe") + "Europa") +
            "</div>"
          : "<p>Marque os países que você quer na carreira.</p>") +
        '<div class="w-count"><strong>' +
        icon("globe") +
        countLabel(selected.size, "país", "países") +
        " | " +
        countLabel(n, "time", "times") +
        "</strong>" +
        btn("none", "Limpar") +
        "</div>" +
        group("América do Sul", members(south)) +
        group("Europa", members(eu))
      );
    }
    function radios(key, arr) {
      return (
        '<div class="w-stack">' +
        arr
          .map(
            ([label, desc]) =>
              '<label class="w-choice"><input type="radio" name="' +
              key +
              '" value="' +
              label +
              '" ' +
              (rules[key] === label ? "checked" : "") +
              "><span>" +
              label +
              "<small>" +
              desc +
              "</small></span></label>",
          )
          .join("") +
        "</div>"
      );
    }
    function checks(arr) {
      return arr
        .map(
          ([k, t, d]) =>
            '<label class="w-choice"><input type="checkbox" name="rule" value="' +
            k +
            '" ' +
            (rules[k] ? "checked " : "") +
            ((k === "grupos" || k === "convites") && !rules.selecoes
              ? "disabled"
              : "") +
            "><span>" +
            t +
            (k === "mercado"
              ? "<small>" + (rules.mercado ? "Marcado" : "Normal") + "</small>"
              : d ? "<small>" + d + "</small>" : "") +
            "</span></label>",
        )
        .join("");
    }
    function second() {
      // These choices are persisted, not claims that the offline engine enforces them.
      return (
        group(
          "Sistema de disputa",
          radios("sistema", [
            [
              "Divisão de 10 times",
              "Todas as divisões com 10 clubes, ida e volta, 2 sobem e 2 caem.",
            ],
            [
              "Fórmula por país",
              "Cada país usa as divisões, os rebaixamentos e as datas do seu campeonato.",
            ],
          ]),
        ) +
        group(
          "Posições dos jogadores",
          radios("posicoes", [
            [
              "Simplificadas",
              "Meias e atacantes aparecem só pelo lado do campo. Dá para trocar depois em Configurações.",
            ],
            [
              "Detalhadas",
              "Meia central, meia atacante, pontas e segundo atacante com sigla própria. Dá para trocar depois em Configurações.",
            ],
          ]),
        ) +
        group(
          "Competições",
          '<div class="w-checks">' + checks(comps) + "</div>",
        ) +
        group(
          "Opções da carreira",
          '<div class="w-stack">' + checks(options) + "</div>",
        ) +
        '<p class="w-help">As regras escolhidas ficam no save. Nem todas são aplicadas pelo modo offline desta versão.</p>'
      );
    }
    function eligible() {
      return countries
        .filter((c) => selected.has(c) && pool.has(c))
        .flatMap((c) =>
          teams[c]
            .slice(1)
            .filter((t) => levels.has(divisionOf(c, t)))
            .map((t) => ({
              club: t,
              clubCountry: c,
              clubDivision: divisionOf(c, t),
            })),
        );
    }
    function third() {
      let list = countries.filter((c) => selected.has(c));
      if (!list.includes(region)) region = list[0];
      let divs = [1, 2].filter((d) =>
        teams[region].slice(1).some((t) => divisionOf(region, t) === d),
      );
      if (!divs.includes(division)) division = divs[0];
      let clubs = teams[region]
        .slice(1)
        .filter((t) => divisionOf(region, t) === division);
      if (!clubs.includes(club)) club = clubs[0];
      const countryLabel = (c) => teams[c][0] + " " + c;
      const tile = (
        key,
        label,
        vals,
        val,
        choices,
        title,
        subtitle,
        visual = "",
      ) =>
        '<label class="w-tile">' +
        (visual
          ? '<span class="w-symbol" aria-hidden="true">' + visual + "</span>"
          : "") +
        '<span class="w-tile-copy"><strong>' +
        title +
        "</strong>" +
        (subtitle ? "<small>" + subtitle + "</small>" : "") +
        '</span><i aria-hidden="true">›</i><select aria-label="' +
        label +
        '" name="' +
        key +
        '">' +
        vals
          .map(
            (x) =>
              '<option value="' +
              x +
              '" ' +
              (x === val ? "selected" : "") +
              ">" +
              choices(x) +
              "</option>",
          )
          .join("") +
        "</select></label>";

      const toggle = (key, label, desc) =>
        '<label class="w-choice"><input type="checkbox" name="start" value="' +
        key +
        '" ' +
        (start === key ? "checked" : "") +
        "><span>" +
        label +
        (desc ? "<small>" + desc + "</small>" : "") +
        "</span></label>";
      const picker = (key, v, label, checked) =>
        '<label class="w-choice"><input type="checkbox" name="' +
        key +
        '" value="' +
        v +
        '" ' +
        (checked ? "checked" : "") +
        ">" +
        label +
        "</label>";
      const man =
        '<details class="w-map"><summary>' + icon("globe") +
        ' Procurar por região</summary><div class="w-map-regions">' +
        [south, eu]
          .map(
            (group, i) =>
              "<div><h3>" +
              ["América do Sul", "Europa"][i] +
              "</h3>" +
              group
                .filter((c) => list.includes(c))
                .map((c) =>
                  btn(
                    "countryMap",
                    countryLabel(c),
                    'data-country="' + c + '"',
                  ),
                )
                .join("") +
              "</div>",
          )
          .join("") +
        "</div></details>" +
        tile(
          "region",
          "País",
          list,
          region,
          countryLabel,
          region,
          countLabel(teams[region].length - 1, "time", "times"),
          teams[region][0],
        ) +
        tile(
          "division",
          "Divisão",
          divs,
          division,
          (d) => divisionName(d, region),
          divisionName(division, region),
          countLabel(clubs.length, "clube", "clubes"),
          icon("trophy"),
        ) +
        tile(
          "club",
          "Clube",
          clubs,
          club,
          (x) => x,
          club,
          club === "Ceará" ? "CE" : "",
          '<span class="w-club-mark"></span>',
        );
      const eligibleCount = eligible().length;
      const rand =
        '<div class="w-picker">' +
        btn("euroPool", "Selecionar Europa") +
        " " +
        btn("allPool", "Todos os países") +
        '<fieldset><legend>Países do sorteio</legend><div class="w-checks">' +
        list
          .map((c) => picker("pool", c, countryLabel(c), pool.has(c)))
          .join("") +
        '</div></fieldset><fieldset><legend>Divisões do sorteio</legend><div class="w-checks">' +
        [1, 2]
          .map((d) => picker("levels", d, divisionName(d), levels.has(d)))
          .join("") +
        '</div></fieldset><p role="status">' +
        (eligibleCount
          ? countLabel(eligibleCount, "clube elegível", "clubes elegíveis")
          : "Nenhum clube elegível. Marque outro país ou divisão.") +
        "</p></div>";
      return group(
        "Escolha o time para treinar",
        (start === "random" ? "" : man) +
          '<p class="w-tile-label">Nacionalidade do técnico</p>' +
          tile(
            "coachNation",
            "Nacionalidade do técnico",
            countries,
            coachNation,
            countryLabel,
            coachNation,
            "",
            teams[coachNation][0],
          ) +
          '<p class="w-tile-label">Reputação inicial do técnico</p>' +
          tile(
            "reputation",
            "Reputação inicial do técnico",
            ["Pelo clube", "Baixa", "Média", "Alta"],
            reputation,
            (x) => x,
            reputation,
            "",
          ) +
          '<p class="w-help">Sua fama no começo da carreira. “Pelo clube” acompanha o porte do clube escolhido.</p>' +
          toggle(
            "free",
            "Começar sem clube",
            "Salva a carreira sem equipe e registra o país e a divisão de preferência.",
          ) +
          toggle(
            "random",
            "Começar com um time aleatório",
            "Sorteia um clube entre os países e as divisões selecionados.",
          ) +
          (start === "random" ? rand : "") +
          '<label class="w-field">Nome do save (opcional)<input name="name" maxlength="48" placeholder="Ex.: Minha primeira temporada"></label><p>O save fica neste navegador.</p>',
      );
    }
    function draw(focus, transition = false) {
      const preserve = focus ? window.scrollY : 0;
      app.innerHTML =
        '<div class="flw" data-stage="' +
        step +
        '"><div class="w-top">' +
        btn("back", "←", 'aria-label="Voltar"') +
        '<div><h1 tabindex="-1" aria-describedby="wizard-stage">Novo jogo</h1><small id="wizard-stage">' +
        [
          "Selecione as ligas",
          "Sistema de disputa e competições",
          "Escolha o time para treinar",
        ][step - 1] +
        '</small></div><div class="w-progress" role="progressbar" aria-label="Criação da carreira" aria-valuemin="1" aria-valuemax="3" aria-valuenow="' +
        step +
        '" aria-valuetext="Etapa ' +
        step +
        ' de 3">' +
        [1, 2, 3]
          .map((n) => '<i class="' + (n <= step ? "on" : "") + '"></i>')
          .join("") +
        '</div></div><div class="w-body' +
        (transition ? " w-enter" : "") +
        '">' +
        [first, second, third][step - 1]() +
        '</div><div class="w-foot">' +
        btn(
          "next",
          step === 3 ? "⚽ &nbsp; Iniciar jogo" : "Continuar &nbsp; →",
          !selected.size ||
            busy ||
            (step === 3 && start === "random" && !eligible().length)
            ? "disabled"
            : "",
        ) +
        "</div></div>";
      let root = app.querySelector(".flw");
      if (step === 3) {
        root.querySelector("[name=name]").value = name;
        const mark = root.querySelector(".w-club-mark");
        if (mark && window.footCrest && ctx.prefs?.crests !== false)
          mark.append(window.footCrest(club, 31));
      }
      if (focus) {
        root.querySelector(focus)?.focus({ preventScroll: true });
        if (Number.isFinite(preserve) && window.scrollY !== preserve)
          window.scrollTo({ top: preserve, behavior: "instant" });
      }
      root.oninput = (e) => {
        if (e.target.name === "name") name = e.target.value;
      };
      root.onchange = (e) => {
        let t = e.target,
          k = t.name,
          v = t.value;
        if (k === "country") {
          t.checked ? selected.add(v) : selected.delete(v);
          draw('[name=country][value="' + v + '"]');
        }
        if (k === "rule") {
          rules[v] = t.checked;
          if (!rules.selecoes) rules.grupos = rules.convites = false;
          draw('[name=rule][value="' + v + '"]');
        }
        if (k === "sistema" || k === "posicoes") rules[k] = v;
        if (k === "region") {
          region = v;
          draw("[name=region]");
        }
        if (k === "club") {
          club = v;
          draw("[name=club]");
        }
        if (k === "division") {
          division = Number(v);
          draw("[name=division]");
        }
        if (k === "coachNation") {
          coachNation = v;
          draw("[name=coachNation]");
        }
        if (k === "reputation") {
          reputation = v;
          draw("[name=reputation]");
        }
        if (k === "start") {
          start = t.checked ? v : "manual";
          draw("[name=start][value=" + v + "]");
        }
        if (k === "pool" || k === "levels") {
          const set = k === "pool" ? pool : levels,
            val = k === "levels" ? Number(v) : v;
          t.checked ? set.add(val) : set.delete(val);
          draw("[name=" + k + '][value="' + v + '"]');
        }
      };
      root.onclick = async (e) => {
        let control = e.target.closest("[data-act]"),
          a = control?.dataset.act;
        if (!a || busy) return;
        if (a === "back") {
          if (step === 1) return ctx.go("home");
          step--;
        } else if (a === "next") {
          if (!selected.size || control.disabled) return;
          if (step < 3) step++;
          else {
            const choices =
              start === "random"
                ? eligible()
                : [
                    {
                      club: start === "free" ? "Sem clube" : club,
                      clubCountry: region,
                      clubDivision: division,
                    },
                  ];
            if (!choices.length) return;
            const chosen = choices[Math.floor(Math.random() * choices.length)];
            busy = true;
            draw();
            try {
              let result = await ctx.createSave({
                name: name.trim() || "Carreira " + chosen.club + " · 2027",
                ...chosen,
                coachNation,
                reputation,
                start,
                offerRegion: start === "free" ? region : undefined,
                offerDivision: start === "free" ? division : undefined,
                randomCountries:
                  start === "random"
                    ? [...pool].filter((c) => selected.has(c))
                    : undefined,
                randomDivisions: start === "random" ? [...levels] : undefined,
                season: 2027,
                countries: [...selected],
                database: "Base 2027 (amostra)",
                mode,
                rules: { ...rules },
              });
              if (result === false) throw Error();
              if (app.querySelector(".flw")) {
                busy = false;
                draw();
              }
              return;
            } catch {
              busy = false;
              draw();
              ctx.toast("Não foi possível salvar a carreira neste navegador.");
              return;
            }
          }
        } else if (a === "tab0" || a === "tab1")
          mode = a === "tab0" ? "Padrões do jogo" : "Modo personalizado";
        else if (a === "countryMap") {
          region = control.dataset.country;
          return draw("[name=region]");
        } else if (a === "euroPool" || a === "allPool")
          pool = new Set(a === "euroPool" ? eu : countries);
        else {
          const preset = { none: [], all: countries, south, top: topEurope, eu };
          if (!Object.hasOwn(preset, a)) return;
          selected = new Set(preset[a]);
        }
        const transition = a === "back" || a === "next";
        draw(transition ? "h1" : '[data-act="' + a + '"]', transition);
        if (transition) window.scrollTo({ top: 0, behavior: "instant" });
      };
    }
    draw();
  };
})();
