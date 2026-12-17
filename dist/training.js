window.renderFootTraining = function (app, ctx) {
  app.innerHTML =
    '<main class="fl-training"><header><h1>Centro de treinamento</h1><button data-preview="Sobre o CT" aria-label="Sobre o centro de treinamento">ⓘ</button></header><section class="fl-training-map"><svg viewBox="0 0 420 214" role="img" aria-label="Maquete isométrica do centro de treinamento"><g class="fl-training-scene"><path d="M22 119 204 35 399 114 224 201Z" fill="#4b6660"/><path d="m22 119 202 82 175-87v12l-175 87-202-82Z" fill="#334945"/><g transform="matrix(1 .42 -1 .42 205 46)"><rect x="8" y="8" width="146" height="107" fill="#2d8852"/><path d="M20 10v102m34-102v102m34-102v102m34-102v102" opacity=".5" stroke="#49a965" stroke-width="17"/><g fill="none" stroke="#d5ebcd" stroke-width="1.8"><rect x="14" y="14" width="135" height="95"/><path d="M81 14v95m-67-65h18v33H14m135-33h-18v33h18"/><ellipse cx="81" cy="61" rx="13" ry="13"/></g></g><path d="m274 152 43-20 43 17-43 21z" fill="#ccd0be"/><path d="m274 152 43 18 43-21v15l-43 21-43-18z" fill="#858f88"/><path d="m314 135 6 28m8-32 6 27" stroke="#c3a354" stroke-width="3"/><path d="M62 120V67m293 50V65" stroke="#9fb1b4" stroke-width="3"/><path class="fl-training-lights" d="M54 67h16m277-2h16" stroke="#d2dddd" stroke-width="3"/></g></svg><div class="fl-training-controls"><button data-act="day" aria-pressed="false">☀ Dia</button><button data-act="turn">↻ Girar</button><button data-act="center">⊕ Centralizar</button></div></section><p class="fl-training-level"><strong>Nível 1 de 10</strong><small>Demo</small></p><section><h2>Treino especial</h2><ul><li>Kauã</li><li>Melk</li><li>Pedro</li><li>Gilmar</li></ul><button data-preview="Treino especial">Abrir treino especial</button> <button data-act="medical">Departamento médico</button></section><section><h2>Próxima instalação</h2><p><strong>Campo de treino</strong> · € 150.000 fictícios</p><button data-preview="Campo de treino">Ver ampliação</button></section><section><h2>Instalações</h2><div class="fl-training-grid"></div></section><dialog><form method="dialog"><h2></h2><p></p><button>Fechar</button></form></dialog></main>';
  const root = app.firstElementChild,
    map = root.querySelector(".fl-training-map"),
    scene = root.querySelector(".fl-training-scene"),
    dlg = root.querySelector("dialog");
  const list = [
    "Campo de treino",
    "Academia",
    "Vestiários",
    "Departamento médico",
    "Centro de recuperação",
    "Área de análise",
    "Alojamento",
    "Refeitório",
    "Centro de base",
    "Campo coberto",
  ];
  const grid = root.querySelector(".fl-training-grid");
  list.forEach((name, i) => {
    const b = document.createElement("button");
    b.dataset.preview = name;
    b.textContent = i + 1 + ". " + name;
    grid.append(b);
  });
  let step = 0,
    night = false;
  root.querySelector('[data-act="day"]').onclick = (e) => {
    night = !night;
    map.classList.toggle("is-night", night);
    e.currentTarget.textContent = night ? "☾ Noite" : "☀ Dia";
    e.currentTarget.setAttribute("aria-pressed", String(night));
  };
  root.querySelector('[data-act="turn"]').onclick = () => {
    step = (step + 1) % 4;
    scene.style.transform = [
      "none",
      "scaleX(-1) rotate(3deg)",
      "rotate(180deg) scale(.83)",
      "scaleX(-1) rotate(-3deg)",
    ][step];
  };
  root.querySelector('[data-act="center"]').onclick = () => {
    step = 0;
    scene.style.transform = "none";
  };
  root.querySelector('[data-act="medical"]').onclick = () => ctx.go("medical");
  root.querySelectorAll("[data-preview]").forEach(
    (b) =>
      (b.onclick = () => {
        const n = b.dataset.preview;
        dlg.querySelector("h2").textContent = n;
        dlg.querySelector("p").textContent =
          n === "Campo de treino"
            ? "Prévia: campo adicional por € 150.000 fictícios. Nenhuma compra realizada."
            : n === "Treino especial"
              ? "Sessões individuais de demonstração para Kauã, Melk, Pedro e Gilmar."
              : "Prévia das instalações e atividades do centro de treinamento.";
        dlg.showModal();
      }),
  );
  const nav = window.renderFootNav?.(ctx, "football");
  if (typeof nav === "string") app.insertAdjacentHTML("beforeend", nav);
  else if (nav instanceof Node) app.append(nav);
};
