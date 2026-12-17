window.renderFootHome = function (app, ctx) {
  const icon = (path) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    path +
    "</svg>";
  const shield = icon(
    '<path d="M12 2 21 5v6c0 5-4 8-9 11-5-3-9-6-9-11V5z"/><path d="m12 6 4 3-1.5 5h-5L8 9z"/>',
  );
  const ball = icon(
    '<circle cx="12" cy="12" r="10"/><path fill="currentColor" d="m12 7 4.75 3.4L15 16h-6l-1.75-5.6z"/><path d="m12 7 0-5m4.75 8.4 4.75-1m-6.5 6.6 3.5 4m-9.5-4-3.5 4m1.75-9.6L2.5 9.4"/>',
  );
  const net = icon(
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  );
  app.innerHTML =
    '<section class="fh-home"><div class="fh-wrap"><button class="fh-lang" data-step="settings" aria-label="Idioma: português do Brasil. Abrir configurações">文 &nbsp; PT-BR</button><header class="fh-brand"><div class="fh-ball"><img class="fh-ball-mark" src="home-ball.svg" width="143" height="132" alt=""></div><h1 aria-label="Footliga Manager"><b>FOOT</b><span>LIGA</span><small>MANAGER</small></h1></header><div class="fh-modes"><article class="fh-mode"><span class="fh-icon">' +
    ball +
    '</span><h2>Modo Offline</h2><p>Sua carreira no seu ritmo, contra o computador</p><button class="fh-primary" data-step="new">Novo jogo</button><button data-step="saves">Carregar</button></article><article class="fh-mode fh-online"><div class="fh-top"><span class="fh-icon">' +
    net +
    '</span><span class="fh-beta">BETA</span></div><h2>Modo Online</h2><p>Ligas com técnicos reais e partidas ao vivo</p><button class="fh-primary" data-online aria-label="Entrar no modo online, indisponível nesta versão">Entrar</button><button data-online aria-label="X1 online, indisponível nesta versão">X1 online ⚡</button></article></div><button class="fh-settings" data-step="settings"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m10 2 4 0 1 3 2 .9 2.8-.7 2 3.5-2 2v2.7l2 2-2 3.5-2.8-.7-2 .9-1 3h-4l-1-3-2-.9-2.8.7-2-3.5 2-2v-2.7l-2-2 2-3.5 2.8.7 2-.9z"/><circle cx="12" cy="12" r="3.2"/></svg></span> Configurações <i aria-hidden="true">›</i></button><footer class="fh-footer"><span>♢ Footliga Premium</span><small>Protótipo</small></footer></div></section>';
  app
    .querySelectorAll("[data-online]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          ctx.toast("O modo online não está disponível neste protótipo.")),
    );
  app
    .querySelectorAll("[data-step]")
    .forEach((b) => b.addEventListener("click", () => ctx.go(b.dataset.step)));
};
