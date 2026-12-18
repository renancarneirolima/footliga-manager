(function () {
  "use strict";

  const icon = (paths) => `
    <svg aria-hidden="true" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="1.65"
      stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const icons = {
    language: icon('<path d="M3 6h12M9 3v3m-4 3c1.4 3.4 4.1 6.1 7.5 7.5M13 6c-.6 4.3-4 8.3-8.8 11m8.8 3 4-10 4 10m-6.6-3h5.2"/>'),
    offline: icon('<circle cx="12" cy="12" r="10"/><path fill="currentColor" d="M12 7l4.6 3.4-1.7 5.2H9.1l-1.7-5.2z"/><path d="M12 7V2m4.6 8.4 4.7-1.5m-6.4 6.7 2.9 4.2m-8.7-4.2-2.9 4.2m1.2-9.4L2.7 9"/>'),
    online: icon('<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20M4.2 6.2h15.6M4.2 17.8h15.6"/>'),
    settings: icon('<path d="m10 2 4 0 1 3 2 .9 2.8-.7 2 3.5-2 2v2.7l2 2-2 3.5-2.8-.7-2 .9-1 3h-4l-1-3-2-.9-2.8.7-2-3.5 2-2v-2.7l-2-2 2-3.5 2.8.7 2-.9z"/><circle cx="12" cy="12" r="3.2"/>'),
    chevron: icon('<path d="m9 5 7 7-7 7"/>'),
    bolt: icon('<path fill="currentColor" stroke="none" d="M13.2 1 4.8 13h6.1l-1 10L19.3 10h-6.5z"/>'),
    gem: icon('<path d="M2 8h20l-5-6H7L2 8l10 13L22 8M7 2l1 6 4 13 4-13 1-6M8 8l4-6 4 6"/>'),
  };

  window.renderFootHome = function (app, ctx) {
    app.innerHTML = `
      <section class="fh-home">
        <div class="fh-wrap">
          <button type="button" class="fh-lang" data-step="settings"
            aria-label="Idioma: português do Brasil. Abrir configurações">
            ${icons.language}<span>PT-BR</span>
          </button>
          <header class="fh-brand">
            <div class="fh-ball"><img class="fh-ball-mark" src="home-ball.svg" width="143" height="132" alt=""></div>
            <h1 aria-label="Footliga Manager">
              <b>LIGA</b><span>FOOT</span><small>MANAGER</small>
            </h1>
          </header>
          <div class="fh-modes">
            <article class="fh-mode">
              <div class="fh-top"><span class="fh-icon">${icons.offline}</span></div>
              <h2>Modo Offline</h2>
              <p>Sua carreira no seu ritmo, contra o computador</p>
              <button type="button" class="fh-primary" data-step="new">Novo jogo</button>
              <button type="button" data-step="saves">Carregar</button>
            </article>
            <article class="fh-mode fh-online">
              <div class="fh-top"><span class="fh-icon">${icons.online}</span><span class="fh-beta">BETA</span></div>
              <h2>Modo Online</h2>
              <p>Ligas com técnicos reais e partidas ao vivo</p>
              <button type="button" class="fh-primary" data-online
                aria-label="Entrar no modo online, indisponível nesta versão">Entrar</button>
              <button type="button" data-online
                aria-label="X1 online, indisponível nesta versão">X1 online <span class="fh-bolt">${icons.bolt}</span></button>
            </article>
          </div>
          <button type="button" class="fh-settings" data-step="settings">
            <span>${icons.settings}</span> Configurações <i>${icons.chevron}</i>
          </button>
          <footer class="fh-footer">
            <span>${icons.gem} LigaFoot Premium</span>
            <small>Edição offline independente</small>
          </footer>
        </div>
      </section>`;

    for (const button of app.querySelectorAll("[data-online]")) {
      button.addEventListener("click", () => {
        ctx.toast("O modo online não está disponível nesta versão offline.");
      });
    }
    for (const button of app.querySelectorAll("[data-step]")) {
      button.addEventListener("click", () => ctx.go(button.dataset.step));
    }
  };
})();
