window.renderFootTactics = (app, ctx) => {
  const saved = ctx.activeSave || {},
    t = { formation: saved.formation || "4-4-2", energy: 50, ...saved.tactics };
  const selectGroups = [
    [
      "game",
      "Estilo de jogo",
      [
        "Equilibrado",
        "Ataque Total",
        "Contra-ataque",
        "Retranca",
        "Posse de bola",
        "Jogo vertical",
        "Jogo direto",
        "Pressão alta",
        "Pressão pós-perda",
        "Bloco baixo",
      ],
      0,
    ],
    ["mark", "Marcação", ["Leve", "Pesada", "Muito Pesada"], 0],
    ["focus", "Foco de ataque", ["Pelo meio", "Pelas laterais"], 0],
    ["line", "Linha defensiva", ["Baixa", "Normal", "Alta"], 1],
    ["pass", "Estilo de passe", ["Curto", "Misto", "Longo"], 1],
    ["keeper", "Distribuição do goleiro", ["Curta", "Normal", "Longa"], 1],
  ];
  const allowed = ["4-4-2", "4-3-3", "4-2-3-1", "3-5-2", "5-3-2"];
  if (!allowed.includes(t.formation)) t.formation = "4-4-2";
  const options = ["Automático", "Titular 1", "Titular 2", "Titular 3"];
  const button = (k, v, active) =>
    '<button type="button" data-key="' +
    k +
    '" data-value="' +
    v +
    '" aria-pressed="' +
    active +
    '">' +
    v +
    "</button>";
  const select = (k, vs) =>
    '<select aria-label="' +
    ({
      formation: "Formação",
      left: "Faltas esquerda",
      right: "Faltas direita",
      corner: "Escanteios",
      penalty: "Pênaltis",
      captain: "Capitão",
    }[k] || k) +
    '" data-select="' +
    k +
    '">' +
    vs
      .map(
        (v) =>
          "<option" + (t[k] === v ? " selected" : "") + ">" + v + "</option>",
      )
      .join("") +
    "</select>";
  function save() {
    ctx.updateCurrent({ formation: t.formation, tactics: { ...t } });
  }
  app.innerHTML =
    '<section class="ft-screen"><div class="ft-wrap"><header><button data-back aria-label="Voltar">‹</button><h1>Táticas e Escalações</h1><button data-info>ⓘ Info</button></header><p class="ft-info" hidden>As escolhas são salvas no seu jogo. Não há efeito simulado sobre partidas neste protótipo.</p><details class="ft-panel"><summary>🧑‍💼 Auxiliar técnico: jogue mais ofensivo</summary><small>Sugestão ilustrativa. Ajuste as opções abaixo para preparar sua escalação.</small></details><div class="ft-panel">◉ Mudo o formato desta tela <strong class="ft-right">Escolher formato</strong></div><div class="ft-panel ft-current"><div class="ft-pitch" aria-hidden="true"></div><div><small>ESCALAÇÃO ATUAL</small><strong data-form></strong><span>Escalação: Livre</span><button data-save>▣ Salvar</button></div></div><h2>Faltas e pênaltis</h2><div class="ft-grid">' +
    [
      ["left", "Faltas esquerda"],
      ["right", "Faltas direita"],
      ["corner", "Escanteios"],
      ["penalty", "Pênaltis"],
      ["captain", "Capitão"],
    ]
      .map(([k, label]) => "<label>" + label + select(k, options) + "</label>")
      .join("") +
    '</div><label class="ft-check"><input data-check="yellow" type="checkbox"> Forçar amarelo no próximo jogo</label><details class="ft-panel"><summary>♧ Numeração das camisas</summary><small>A numeração segue o elenco exibido no protótipo.</small></details><h2>Formação</h2><div class="ft-grid">' +
    select("formation", allowed) +
    '<label class="ft-check"><input data-check="bench" type="checkbox"> Assistente do banco</label></div><label class="ft-check"><input data-check="orders" type="checkbox"> Ordens de jogo</label><h2>Energia mínima dos titulares</h2><div class="ft-energy"><button data-change="-5" aria-label="Reduzir energia">−</button><strong data-energy></strong><button data-change="5" aria-label="Aumentar energia">+</button></div><p class="ft-hint">A escalação automática considera esse limite de energia.</p>' +
    [
      ["homeKit", "Uniforme do meu clube"],
      ["awayKit", "Uniforme do adversário"],
    ]
      .map(
        ([k, n]) =>
          "<h2>" +
          n +
          '</h2><div class="ft-buttons">' +
          ["Automático", "1º", "2º"]
            .map((v) => button(k, v, (t[k] || "Automático") === v))
            .join("") +
          "</div>",
      )
      .join("") +
    '<label class="ft-check"><input data-check="falseNine" type="checkbox"> Usar o meia ou atacante como falso 9</label>' +
    selectGroups
      .map(
        ([k, n, vs, d]) =>
          "<h2>" +
          n +
          '</h2><div class="ft-buttons ' +
          (k === "game" ? "ft-two" : "") +
          '">' +
          vs.map((v) => button(k, v, (t[k] || vs[d]) === v)).join("") +
          "</div>",
      )
      .join("") +
    '<button class="ft-finish" data-finish>⚽ Concluir</button></div></section>';
  const root = app.querySelector(".ft-screen");
  const nav = window.renderFootNav?.(ctx, "play");
  if (nav && typeof nav === "object") root.append(nav);
  function refresh() {
    root.querySelector("[data-energy]").textContent = "⚡ " + t.energy + "%";
    root.querySelector("[data-form]").textContent = t.formation;
    root.querySelector(".ft-pitch").innerHTML = ["1", ...t.formation.split("-")]
      .map((n) => "<div>" + "<i></i>".repeat(Number(n)) + "</div>")
      .join("");
  }
  root.querySelectorAll("[data-select]").forEach(
    (el) =>
      (el.onchange = () => {
        t[el.dataset.select] = el.value;
        refresh();
      }),
  );
  root.querySelectorAll("[data-check]").forEach((el) => {
    el.checked = Boolean(t[el.dataset.check]);
    el.onchange = () => {
      t[el.dataset.check] = el.checked;
    };
  });
  root.querySelectorAll("[data-change]").forEach(
    (el) =>
      (el.onclick = () => {
        t.energy = Math.max(
          0,
          Math.min(100, Number(t.energy) + Number(el.dataset.change)),
        );
        refresh();
      }),
  );
  root.querySelectorAll("[data-key]").forEach(
    (el) =>
      (el.onclick = () => {
        t[el.dataset.key] = el.dataset.value;
        el.parentElement
          .querySelectorAll("button")
          .forEach((b) => b.setAttribute("aria-pressed", b === el));
      }),
  );
  root.querySelector("[data-save]").onclick = () => {
    save();
    ctx.toast("Tática salva.");
  };
  root.querySelector("[data-finish]").onclick = () => {
    save();
    ctx.go("match");
  };
  root.querySelector("[data-back]").onclick = () => ctx.go("play");
  root.querySelector("[data-info]").onclick = () => {
    const p = root.querySelector(".ft-info");
    p.hidden = !p.hidden;
  };
  refresh();
};
