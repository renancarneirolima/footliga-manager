(function () {
  "use strict";
  const defaults = {
    flags: true,
    titles: true,
    photos: true,
    crests: true,
    nationalFlag: false,
    flagFormat: "Tremulando (padrão)",
    positionColor: true,
    standingsColor: false,
    traits: true,
    wages: true,
    energy: true,
    sounds: true,
    volume: 100,
    goalSound: "Vinheta de gol",
    music: false,
    theme: "classic",
    fontScale: 100,
    contrast: false,
    colorblind: false,
    announce: false,
    simple: false,
    language: "auto",
  };
  const song = [
    "Vinheta de gol",
    "Gol narrado",
    "Grito de gol",
    "Torcida",
    "Sem som de gol",
  ];
  const flags = [
    "Tremulando (padrão)",
    "Plana",
    "Cantos arredondados",
    "Quadrada",
    "Redonda",
    "Redonda com contorno",
  ];
  let audio;
  function sample(n, volume) {
    if (!volume) return;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) throw Error("Áudio indisponível");
    audio = audio || new C();
    audio.resume().catch(() => {});
    const beat = 0.14;
    [
      [392, 494, 587, 784],
      [330, 330, 392, 494],
      [392, 523, 659, 659],
      [262, 392, 330, 392],
    ][n].forEach((v, i) => {
      let t = audio.currentTime + i * beat,
        o = audio.createOscillator(),
        g = audio.createGain();
      o.type = n === 3 ? "triangle" : "sine";
      o.frequency.value = v;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime((0.14 * volume) / 100, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.23);
      o.connect(g);
      g.connect(audio.destination);
      o.start(t);
      o.stop(t + 0.25);
    });
  }
  window.renderFootSettings = function (app, ctx) {
    let p = Object.assign({}, defaults, ctx.prefs),
      themeOpen = false;
    const write = (k, v) => {
      p[k] = v;
      ctx.setPrefs({ [k]: v });
    };
    const glyphs = {
      "⚑": "M4 22V3l7-2 8 3v11l-8-3-7 2",
      "⚐": "M4 22V3l7-2 8 3v11l-8-3-7 2",
      "★": "M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v3a5 5 0 0 0 5 5m9-8h4v3a5 5 0 0 1-5 5m-4 1v6m-5 1h10",
      "♙": "M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0zM15 9a3 3 0 1 0-6 0 3 3 0 0 0 6 0zm-9 9c2-6 10-6 12 0",
      "⬟": "M3 4l9-2 9 2v7c0 6-5 10-9 12-4-2-9-6-9-12z",
      "≡": "M7 6h14m-14 6h14m-14 6h14M3 6h1m-1 6h1m-1 6h1",
      "♫": "M9 17V6l11-3v12m-11 2a3 3 0 1 0-6 0 3 3 0 1 0 6 0zm11-2a3 3 0 1 0-6 0 3 3 0 1 0 6 0z",
      $: "M2 6h20v13H2zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0z",
      ϟ: "M2 7h18v10H2zm18 3h2v4h-2M5 10h2v4H5zm4 0h2v4H9z",
      "◐": "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20zm0-20v20",
      "◉": "M1 12q11-17 22 0-11 17-22 0zm14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0z",
      "◖": "M3 9h6l11-5v16l-11-5H3zm6 6 2 7H7l-1-7",
      "◈": "M2 13a10 10 0 1 1 17 7c-2 2-6 0-5-3 0-2-1-3-3-2-6 3-9 2-9-2Zm3-4h1m3-4h1m5 0h1m3 4h1",
      "✧": "M10 1l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z",
      "⚙": "M9 2h6l1 3 3 1 3 4-2 3v3l-3 3-3-1-2 3h-3l-2-3-3-1-1-4 2-3-1-3 3-2z M15 11a3 3 0 1 0-6 0 3 3 0 1 0 6 0z",
    };
    function shape(icon) {
      const d = glyphs[icon];
      return d
        ? '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="' +
            d +
            '"/></svg>'
        : icon;
    }
    function row(k, title, icon, sub = "") {
      return (
        '<label class="fs-row"><span class="fs-icon" aria-hidden="true">' +
        shape(icon) +
        '</span><span class="fs-name">' +
        title +
        (sub ? "<small>" + sub + "</small>" : "") +
        '</span><input class="fs-switch" type="checkbox" data-k="' +
        k +
        '" ' +
        (p[k] ? "checked" : "") +
        "></label>"
      );
    }
    function group(title, items, note = "") {
      return (
        '<section class="fs-group"><h3>' +
        title +
        '</h3><div class="fs-box">' +
        items +
        "</div>" +
        (note ? '<p class="fs-note">' + note + "</p>" : "") +
        "</section>"
      );
    }
    function radio(k, v, index, icon) {
      return (
        '<div class="fs-opt" data-choice="' +
        k +
        '"><label><input type="radio" name="' +
        k +
        '" data-radio="' +
        k +
        '" value="' +
        v +
        '" ' +
        (p[k] === v ? "checked" : "") +
        "><span>" +
        v +
        "</span></label>" +
        icon +
        "</div>"
      );
    }
    function command(title, act, sub = "") {
      return (
        '<button type="button" class="fs-command" data-act="' +
        act +
        '">' +
        title +
        ' <span aria-hidden="true">›</span></button>' +
        (sub ? '<small class="fs-note">' + sub + "</small>" : "")
      );
    }
    function draw() {
      app.innerHTML =
        '<div class="fl-settings"><header class="fs-head"><button aria-label="Voltar" data-act="home">←</button><i aria-hidden="true">' +
        shape("⚙") +
        '</i><h1>Preferências</h1></header><div class="fs-body"><h2><span aria-hidden="true">' +
        shape("◈") +
        "</span> Aparência e idioma</h2>" +
        group(
          "O que aparece nas listas",
          row("flags", "Bandeiras das nacionalidades", "⚑") +
            row("titles", "Mostrar todos os títulos reais dos clubes", "★") +
            row("photos", "Fotos dos jogadores", "♙") +
            row("crests", "Escudos dos times", "⬟") +
            row(
              "nationalFlag",
              "Seleções com a bandeira",
              "⚐",
              "Mostra a bandeira do país no lugar do escudo da federação.",
            ) +
            '<div class="fs-sub">Formato das bandeiras<small>Vale para as bandeiras de país nas listas, fichas e partidas.</small></div>' +
            flags
              .map((v, i) =>
                radio(
                  "flagFormat",
                  v,
                  i,
                  '<span aria-hidden="true" class="fs-flag flag-' +
                    i +
                    '"></span>',
                ),
              )
              .join("") +
            row("positionColor", "Cor por posição", "◈") +
            row("standingsColor", "Cor da linha na classificação", "≡"),
        ) +
        group(
          "Colunas do elenco",
          row("traits", "Características do jogador", "✧") +
            row("wages", "Valor e salário", "$") +
            row("energy", "Energia", "ϟ") +
            command("Restaurar aparência padrão", "reset"),
        ) +
        group(
          "Som",
          row("sounds", "Sons da partida", "♫") +
            '<div class="fs-volume"><span>Volume do jogo</span><button aria-label="Diminuir volume" data-act="down">−</button><output>' +
            p.volume +
            '%</output><button aria-label="Aumentar volume" data-act="up">+</button></div><div class="fs-sub">Som do gol</div>' +
            song
              .map((v, i) =>
                radio(
                  "goalSound",
                  v,
                  i,
                  i < 4
                    ? '<button aria-label="Ouvir ' +
                        v +
                        '" data-preview="' +
                        i +
                        '">▷</button>'
                    : "",
                ),
              )
              .join(""),
        ) +
        group("Música de fundo", row("music", "Música de fundo", "♫")) +
        group(
          "Aparência",
          command("Personalizar tema", "theme") +
            (themeOpen
              ? '<div class="fs-chips">' +
                [
                  ["classic", "Clássico"],
                  ["night", "Noturno"],
                  ["blue", "Azul"],
                ]
                  .map(
                    ([v, l]) =>
                      '<button aria-pressed="' +
                      (p.theme === v) +
                      '" data-theme="' +
                      v +
                      '">' +
                      l +
                      "</button>",
                  )
                  .join("") +
                "</div>"
              : ""),
          "Aplique um tema e veja a mudança na hora.",
        ) +
        group(
          "Acessibilidade",
          '<div class="fs-sub">Tamanho da fonte</div><div class="fs-chips">' +
            [80, 90, 100, 115, 130]
              .map(
                (v) =>
                  '<button data-size="' +
                  v +
                  '" aria-pressed="' +
                  (v === p.fontScale) +
                  '">' +
                  v +
                  "%</button>",
              )
              .join("") +
            "</div>" +
            row("contrast", "Alto contraste", "◐") +
            row("colorblind", "Modo daltônico", "◉") +
            row("announce", "Anunciar lances (leitor de tela)", "◖") +
            row("simple", "Leitura simplificada", "≡"),
          "Ajuste o tamanho e as cores do texto para facilitar a leitura.",
        ) +
        group(
          "Idioma",
          '<label class="fs-lang"><span class="fs-icon" aria-hidden="true">文</span><select aria-label="Idioma" data-lang><option value="auto">Automático (idioma do celular)</option><option value="pt-BR">Português (Brasil)</option></select></label>',
          "Interface disponível em português do Brasil.",
        ) +
        group(
          "Imagens offline",
          '<div class="fs-static"><span class="fs-icon" aria-hidden="true">▧</span> Imagens incluídas no jogo</div>',
          "Os gráficos do protótipo não exigem download separado.",
        ) +
        '<h2 class="fs-saves-title"><span aria-hidden="true">▣</span> Saves</h2>' +
        group("Jogos salvos", command("Ver jogos salvos", "saves")) +
        "</div></div>";
      app.querySelector("[data-lang]").value = p.language;
      app.querySelector("[data-act=up]").disabled = p.volume >= 100;
      app.querySelector("[data-act=down]").disabled = p.volume <= 0;
    }
    draw();
    const change = (ev) => {
      const e = ev.target;
      if (!e.closest(".fl-settings")) return;
      if (e.dataset.k) write(e.dataset.k, e.checked);
      if (e.dataset.radio) write(e.dataset.radio, e.value);
      if (e.matches("[data-lang]")) write("language", e.value);
    };
    if (app._flSettingsChange)
      app.removeEventListener("change", app._flSettingsChange);
    app._flSettingsChange = change;
    app.addEventListener("change", change);
    function action(ev) {
      const b = ev.target.closest(".fl-settings button");
      if (!b) return;
      const d = b.dataset,
        a = d.act;
      if (a === "home" || a === "saves") {
        app.removeEventListener("click", action);
        if (a === "home" && ctx.backFromSettings) ctx.backFromSettings();
        else ctx.go(a);
        return;
      }
      if (d.preview !== undefined) {
        try {
          sample(+d.preview, p.volume);
          if (!p.volume) ctx.toast("Volume em 0%.");
        } catch {
          ctx.toast("Prévia indisponível neste dispositivo.");
        }
        return;
      }
      if (d.size) write("fontScale", +d.size);
      else if (d.theme) write("theme", d.theme);
      else if (a === "theme") themeOpen = !themeOpen;
      else if (a === "up" || a === "down")
        write(
          "volume",
          Math.max(0, Math.min(100, p.volume + (a === "up" ? 10 : -10))),
        );
      else if (a === "reset") {
        let patch = {};
        for (const k of [
          "flags",
          "titles",
          "photos",
          "crests",
          "nationalFlag",
          "flagFormat",
          "positionColor",
          "standingsColor",
          "traits",
          "wages",
          "energy",
          "theme",
        ])
          patch[k] = defaults[k];
        Object.assign(p, patch);
        ctx.setPrefs(patch);
        ctx.toast("Aparência restaurada.");
      } else return;
      if (a === "up" || a === "down") {
        app.querySelector(".fs-volume output").textContent = p.volume + "%";
        app.querySelector("[data-act=up]").disabled = p.volume >= 100;
        app.querySelector("[data-act=down]").disabled = p.volume <= 0;
        return;
      }
      if (d.size) {
        app
          .querySelectorAll("[data-size]")
          .forEach((x) =>
            x.setAttribute(
              "aria-pressed",
              String(+x.dataset.size === p.fontScale),
            ),
          );
        return;
      }
      if (d.theme) {
        app
          .querySelectorAll("[data-theme]")
          .forEach((x) =>
            x.setAttribute("aria-pressed", String(x.dataset.theme === p.theme)),
          );
        return;
      }
      const anchorY = b.getBoundingClientRect().top;
      const selector = d.size
        ? '[data-size="' + d.size + '"]'
        : d.theme
          ? '[data-theme="' + d.theme + '"]'
          : '[data-act="' + a + '"]';
      draw();
      const target = app.querySelector(selector);
      if (target) {
        const shift = target.getBoundingClientRect().top - anchorY;
        if (Math.abs(shift) > 1) window.scrollBy(0, shift);
        target.focus({ preventScroll: true });
      }
    }
    if (app._flSettingsClick)
      app.removeEventListener("click", app._flSettingsClick);
    app._flSettingsClick = action;
    app.addEventListener("click", action);
  };
})();
