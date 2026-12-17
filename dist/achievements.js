(() => {
  const names = [
    "Elenco de ouro",
    "Nome respeitado",
    "Cidadão do mundo",
    "Técnico dos cinco cantos",
    "Casa grande",
    "Andarilho",
    "Cofre cheio",
    "Campeão da liga",
    "Elite nacional",
    "Rei das copas",
    "Senhor do continente",
    "Campeão do mundo",
    "Dono do estado",
    "Supercampeão",
    "Colecionador de taças",
    "Dobradinha",
  ];
  const icons = ["♜", "★", "◎", "⚑", "⌂", "➜", "$", "♛"];
  window.renderFootAchievements = (app, ctx) => {
    const section = document.createElement("section");
    app.replaceChildren(section);
    section.className = "fa-page";
    section.innerHTML =
      '<header><h1>CONQUISTAS</h1><button type="button" data-info aria-expanded="false">ⓘ Info</button></header><p data-note hidden>Álbum de demonstração. A progressão e o ranking ainda não estão disponíveis.</p><div class="fa-tabs" aria-label="Visualização"><button aria-pressed="true" data-tab="album">Álbum</button><button aria-pressed="false" data-tab="ranking">Ranking</button></div><div data-body></div>';
    const body = section.querySelector("[data-body]");
    function album() {
      body.innerHTML =
        '<div class="fa-count"><div><strong>0/' +
        names.length +
        '</strong> Desbloqueadas</div><div><strong>0</strong> Campeões</div></div><div class="fa-tabs"><button data-cat="all" aria-pressed="true">Conquistas</button><button data-cat="champions" aria-pressed="false">Campeões</button></div><label class="fa-search">Buscar conquista<input type="search" placeholder="Nome da conquista"></label><div class="fa-filters"><label>Tema<select><option>Todos</option><option>Carreira</option><option>Títulos</option></select></label><label>Raridade<select><option>Todas</option><option>Bronze</option></select></label><label>Status<select><option>Todos</option><option>Bloqueadas</option><option>Desbloqueadas</option></select></label></div><div class="fa-grid"></div>';
      const grid = body.querySelector(".fa-grid"),
        [theme, , status] = body.querySelectorAll("select"),
        search = body.querySelector("input"),
        cats = body.querySelectorAll("[data-cat]");
      let cat = "all";
      const fold = (s) =>
        s
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .trim();
      function cards() {
        grid.innerHTML = "";
        const rows = names
          .map((name, i) => ({ name, i, t: i < 7 ? "Carreira" : "Títulos" }))
          .filter(
            ({ name, t }) =>
              (cat !== "champions" || t === "Títulos") &&
              status.value !== "Desbloqueadas" &&
              (theme.value === "Todos" || theme.value === t) &&
              fold(name).includes(fold(search.value)),
          );
        for (const { name, i, t } of rows) {
          const card = document.createElement("article");
          card.innerHTML =
            '<span class="fa-badge" aria-hidden="true">' +
            icons[i % icons.length] +
            "</span><h2>" +
            name +
            "</h2><small>Bronze · " +
            t +
            '</small><progress aria-label="Progresso: ' +
            name +
            '" value="0" max="1"></progress><small>Bloqueada</small>';
          grid.append(card);
        }
        if (!rows.length) grid.textContent = "Nenhuma conquista encontrada.";
      }
      cats.forEach(
        (b) =>
          (b.onclick = () => {
            cat = b.dataset.cat;
            cats.forEach((x) =>
              x.setAttribute("aria-pressed", String(x === b)),
            );
            cards();
          }),
      );
      search.oninput = cards;
      body.querySelectorAll("select").forEach((s) => (s.onchange = cards));
      cards();
    }
    section.querySelector("[data-info]").onclick = (e) => {
      const note = section.querySelector("[data-note]");
      note.hidden = !note.hidden;
      e.currentTarget.setAttribute("aria-expanded", String(!note.hidden));
    };
    const tabs = section.querySelectorAll("[data-tab]");
    tabs.forEach(
      (b) =>
        (b.onclick = () => {
          tabs.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          if (b.dataset.tab === "album") album();
          else
            body.innerHTML =
              "<p>O ranking online não está disponível nesta versão.</p>";
        }),
    );
    album();
    const nav = window.renderFootNav?.(ctx, "career");
    if (typeof nav === "string") section.insertAdjacentHTML("beforeend", nav);
    else if (nav instanceof Node) section.append(nav);
  };
})();
