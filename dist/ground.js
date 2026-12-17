window.renderFootGround = function (app, ctx) {
  app.innerHTML =
    '<main class="fl-ground"><header><span aria-hidden="true">▱</span><h1>Estádio</h1><small>Demo</small></header><section class="fl-ground-view" data-night="false"><svg role="img" aria-label="Maquete de um estádio de futebol" viewBox="0 0 480 280"><defs><pattern id="fl-ground-seats" width="8" height="6" patternUnits="userSpaceOnUse"><path d="M0 3h5" fill="none" stroke="#b5c5cd" stroke-width="2"/></pattern></defs><path d="m33 163 207-94 207 94-207 100Z" fill="#000" opacity=".2"/><g class="fl-ground-model"><path d="m43 144 197-92 197 92v15l-197 91-197-91z" fill="#586673"/><path d="m43 144 197-92 197 92-197 91z" fill="#292f39"/><path d="m65 142 175-80 175 80-175 81z" fill="url(#fl-ground-seats)"/><path d="m97 143 143-65 144 65-144 66z" fill="#253630"/><g transform="matrix(1 .46 -1 .46 240 81)"><rect x="5" y="5" width="130" height="130" fill="#308456"/><path d="M21 5v130m32-130v130m34-130v130m32-130v130" stroke="#51a569" stroke-width="16" opacity=".55"/><g fill="none" stroke="#d6f0da" stroke-width="1.7"><rect x="14" y="14" width="112" height="112"/><path d="M14 70h112M48 14v20h44V14m0 112v-20H48v20"/><circle cx="70" cy="70" r="13"/></g></g><g stroke="#899da9" stroke-width="3"><path d="M76 118V66m326 52V66M240 61V9"/><path d="M65 66h22m304 0h22M229 9h22" class="fl-ground-lights"/></g></g></svg><div class="fl-ground-controls"><button data-act="night" aria-pressed="false">☀ Dia</button><button data-act="turn">↻ Girar</button><button data-act="center">⊕ Centralizar</button></div></section><section class="fl-ground-card"><h2 class="fl-ground-name"></h2><p>Capacidade <strong>11.300</strong> · Fase 1 de 10</p><p>Próxima fase: 14.400 lugares</p><button data-preview="Ampliação do estádio">Ver ampliação</button></section><section class="fl-ground-card"><h2>Setores</h2><p>Popular · 6.000 lugares · € 8</p><p>Arquibancada · 4.000 lugares · € 15</p><p>Cadeiras · 1.300 lugares · € 25</p></section><section class="fl-ground-card"><h2>Direitos de nome</h2><p>Nenhum patrocinador no momento.</p><button data-preview="Direitos de nome">Ver propostas</button></section><section class="fl-ground-card"><h2>Sócio-torcedor</h2><p>Veja os planos e benefícios do clube.</p><button data-preview="Sócio-torcedor">Ver detalhes</button></section><section class="fl-ground-card"><h2>Centro de Treinamento</h2><button data-preview="Centro de Treinamento">Abrir CT</button></section><dialog><form method="dialog"><h2></h2><p></p><button>Fechar</button></form></dialog></main>';
  const root = app.firstElementChild,
    view = root.querySelector(".fl-ground-view"),
    model = root.querySelector(".fl-ground-model"),
    dialog = root.querySelector("dialog");
  root.querySelector(".fl-ground-name").textContent = /cear[aá]/i.test(
    ctx.activeSave?.club || "",
  )
    ? "Castelão"
    : "Estádio do clube";
  let angle = 0,
    night = false;
  root.querySelector('[data-act="night"]').onclick = (e) => {
    night = !night;
    view.dataset.night = night;
    e.target.textContent = night ? "☾ Noite" : "☀ Dia";
    e.target.setAttribute("aria-pressed", String(night));
  };
  root.querySelector('[data-act="turn"]').onclick = () => {
    angle = (angle + 1) % 4;
    model.style.transform = [
      "none",
      "scaleX(-1) rotate(4deg)",
      "rotate(180deg) scale(.88)",
      "scaleX(-1) rotate(-4deg)",
    ][angle];
  };
  root.querySelector('[data-act="center"]').onclick = () => {
    angle = 0;
    model.style.transform = "none";
  };
  const details = {
    "Ampliação do estádio":
      "Prévia: 14.400 lugares na fase 2, por € 2,5 milhões fictícios. Nenhuma compra realizada.",
    "Direitos de nome": "Não há propostas ativas nesta demonstração.",
    "Sócio-torcedor":
      "Planos demonstrativos: Popular, Arquibancada e Cadeiras.",
    "Centro de Treinamento":
      "Prévia do CT: área de treino, preparação física e recuperação.",
  };
  root.querySelectorAll("[data-preview]").forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.preview === "Centro de Treinamento")
          return ctx.go("training");
        dialog.querySelector("h2").textContent = b.dataset.preview;
        dialog.querySelector("p").textContent = details[b.dataset.preview];
        dialog.showModal();
      }),
  );
  const nav = window.renderFootNav?.(ctx, "football");
  if (typeof nav === "string") app.insertAdjacentHTML("beforeend", nav);
  else if (nav instanceof Node) app.append(nav);
};
