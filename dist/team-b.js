(function () {
  "use strict";
  const people =
    '<svg aria-hidden="true" viewBox="0 0 32 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="9" r="3.5"/><circle cx="21" cy="8" r="4.5"/><path d="M10 24H2c.6-4.4 4-7 8.5-7 1.1 0 2.1.2 3 .5M12 26c.2-5 3.8-8.5 9-8.5s8.8 3.5 9 8.5Z"/></svg>';
  window.renderFootTeamB = function (app, ctx) {
    const s = ctx.activeSave,
      has = Boolean(
        s?.club && !s.unemployed && !s.noClub && !/^sem clube$/i.test(s.club),
      );
    const root = document.createElement("div");
    root.className = "fl-team-b";
    root.innerHTML =
      "<header><span>" +
      people +
      '</span><h1>Equipe B</h1></header><main><div class="ftb-state"><div class="ftb-symbol">' +
      people +
      "</div><p></p></div></main>";
    const state = root.querySelector(".ftb-state"),
      p = state.querySelector("p");
    if (!has)
      p.textContent = "Você precisa comandar um clube para criar uma equipe B.";
    else if (s.teamB)
      p.textContent = "Equipe B criada. Seu elenco ainda não tem jogadores.";
    else {
      p.innerHTML =
        "Seu clube não tem equipe B.<br>Crie uma equipe B para formar atletas da base num elenco próprio.";
      const open = document.createElement("button");
      open.className = "ftb-open";
      open.textContent = "Criar equipe B";
      state.append(open);
      open.onclick = () => {
        const modal = document.createElement("dialog");
        modal.className = "ftb-modal";
        modal.setAttribute("aria-labelledby", "ftb-confirm-title");
        modal.setAttribute("aria-describedby", "ftb-confirm-description");
        modal.innerHTML =
          '<h2 id="ftb-confirm-title">Criar equipe B</h2><p id="ftb-confirm-description">O custo de referência é <strong>€ 10.4M</strong>. A equipe começa sem jogadores. Na regra do jogo, com pelo menos <b>11</b> jogadores, ela pode entrar numa divisão abaixo da do time principal na próxima temporada.</p><p class="ftb-disclaimer">Moeda fictícia, sem cobrança. O caixa do clube não muda nesta versão.</p><button type="button" class="ftb-cancel" autofocus>Cancelar</button><button type="button" class="ftb-confirm">Criar por € 10.4M</button>';
        root.append(modal);
        modal.addEventListener("close", () => {
          modal.remove();
          if (open.isConnected) open.focus();
        });
        modal.querySelector(".ftb-cancel").onclick = () => modal.close();
        modal.querySelector(".ftb-confirm").onclick = () => {
          if (ctx.updateCurrent({ teamB: true }) !== true) return;
          modal.close();
          open.remove();
          p.textContent =
            "Equipe B criada. Seu elenco ainda não tem jogadores.";
          p.tabIndex = -1;
          p.focus({ preventScroll: true });
        };
        modal.showModal();
      };
    }
    root.append(window.renderFootNav(ctx, "football"));
    app.replaceChildren(root);
  };
})();
