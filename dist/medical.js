window.renderFootMedical = (app, ctx) => {
  app.innerHTML =
    '<section class="fm-medical"><header><span aria-hidden="true">✚</span><h1>Departamento médico</h1></header><article><h2>Departamento médico <span>0</span></h2><p class="fm-healthy"><b aria-hidden="true">✓</b> Nenhum jogador lesionado.</p><p>Na simulação, o tratamento intensivo vale uma vez por lesão. A instalação no CT ajuda na recuperação. Esta versão ainda não simula lesões.</p></article></section>';
  app.append(window.renderFootNav(ctx, "football"));
};
