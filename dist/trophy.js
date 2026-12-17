window.renderFootTrophy = function (app, ctx) {
  let tab = "Clubes",
    index = 0;
  const raw = String(ctx.activeSave?.club || "Ceará"),
    catalog = ["Ceará", "Fortaleza", "Santos", "Flamengo", "Corinthians"],
    clubs = [...new Set([raw, ...catalog])];
  let club = raw;
  const draw = () => {
    app.innerHTML =
      '<main class="fl-trophy"><header><h1>Sala de troféus</h1><small>Demo</small></header><nav aria-label="Tipo de coleção"></nav><section class="fl-trophy-options"><label>Clube <select></select></label></section><section class="fl-trophy-stage" aria-label="Troféus do clube"><button data-step="-1" aria-label="Troféu anterior">‹</button><div class="fl-trophy-display"></div><button data-step="1" aria-label="Próximo troféu">›</button></section></main>';
    const r = app.firstElementChild,
      sel = r.querySelector("select"),
      stage = r.querySelector(".fl-trophy-stage"),
      display = r.querySelector(".fl-trophy-display");
    for (const t of ["Clubes", "Técnicos"]) {
      const b = document.createElement("button");
      b.textContent = t;
      b.setAttribute("aria-pressed", String(t === tab));
      b.onclick = () => {
        tab = t;
        index = 0;
        draw();
        app.querySelector('.fl-trophy nav [aria-pressed="true"]').focus();
      };
      r.querySelector("nav").append(b);
    }
    for (const c of clubs) {
      const o = document.createElement("option");
      o.value = c;
      o.textContent = c;
      sel.append(o);
    }
    sel.value = club;
    if (window.footCrest)
      sel.parentNode.prepend(window.footCrest(club, 28), " ");
    sel.onchange = () => {
      club = sel.value;
      index = 0;
      draw();
      app.querySelector(".fl-trophy select").focus();
    };
    r.querySelector(".fl-trophy-options").hidden = tab === "Técnicos";
    const available = tab === "Clubes" && /^cear[aá]$/i.test(club);
    if (!available) {
      display.textContent =
        tab === "Técnicos"
          ? "0 troféus do técnico neste save."
          : "Nenhum troféu incluído neste recorte demonstrativo.";
      stage.querySelectorAll("button").forEach((b) => (b.hidden = true));
    } else {
      const cup = index === 0;
      display.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 280 300"><defs><linearGradient id="fl-cup-gold"><stop stop-color="#875022"/><stop offset=".22" stop-color="#f3cb6d"/><stop offset=".44" stop-color="#fff1ad"/><stop offset=".62" stop-color="#c89540"/><stop offset="1" stop-color="#764019"/></linearGradient><radialGradient id="fl-cup-top"><stop stop-color="#a47431"/><stop offset="1" stop-color="#fbe399"/></radialGradient></defs><ellipse cx="140" cy="275" rx="87" ry="11" fill="#000" opacity=".44"/><path d="M103 74C24 31 17 120 65 142l48 21m64-89c79-43 86 46 38 68l-48 21" fill="none" stroke="url(#fl-cup-gold)" stroke-width="15"/><path d="M78 57h124c-3 67-8 95-47 115v36l38 22v19H87v-19l38-22v-36C86 152 81 124 78 57Z" fill="url(#fl-cup-gold)" stroke="#f3c875" stroke-width="1.5"/><ellipse cx="140" cy="57" rx="62" ry="12" fill="url(#fl-cup-top)" stroke="#fff2bd" stroke-width="3"/><path d="M84 96q56 16 112 0m-107 16q51 14 102 0m-97 16q46 13 92 0m-64 61h36m-33 9h30m-68 34h106" fill="none" stroke="#708" opacity=".29" stroke-width="3"/><path d="M86 248h108l14 10v15H72v-15Z" fill="#343032" stroke="#a5753c" stroke-width="2"/><rect x="117" y="255" width="46" height="12" rx="2" fill="url(#fl-cup-gold)"/></svg><h2></h2><p></p><small>Recorte demonstrativo</small>';
      display.querySelector("h2").textContent = cup
        ? "Copa do Nordeste ×3"
        : "Campeonato Cearense";
      display.querySelector("p").textContent = cup
        ? "2015 · 2020 · 2023"
        : "Troféu ilustrativo, sem total de títulos.";
      stage.dataset.variant = cup ? "regional" : "estadual";
      function move() {
        index = 1 - index;
        draw();
      }
      stage.querySelectorAll("button").forEach(
        (b) =>
          (b.onclick = () => {
            const step = b.dataset.step;
            move();
            app.querySelector('.fl-trophy [data-step="' + step + '"]').focus();
          }),
      );
      let x = null;
      stage.addEventListener(
        "touchstart",
        (e) => {
          x = e.touches[0]?.clientX ?? null;
        },
        { passive: true },
      );
      stage.addEventListener(
        "touchend",
        (e) => {
          if (x !== null && Math.abs(e.changedTouches[0].clientX - x) > 42)
            move();
          x = null;
        },
        { passive: true },
      );
    }
    const nav = window.renderFootNav?.(ctx, "football");
    if (typeof nav === "string") app.insertAdjacentHTML("beforeend", nav);
    else if (nav instanceof Node) app.append(nav);
  };
  draw();
};
