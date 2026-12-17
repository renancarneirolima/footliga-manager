(() => {
  const pots = [
    ["Vitória", "ASA", "Lagarto", "Fluminense PI"],
    ["Botafogo-PB", "Confiança", "Itabaiana", "Juazeirense"],
    ["Sport", "CRB", "Ceará", "Piauí"],
    ["ABC", "Ferroviário", "América-RN", "Sergipe"],
    ["Fortaleza", "Bahia", "Maranhão", "Náutico"],
  ];
  const badge = (club, size) => {
    if (window.footCrest) return window.footCrest(club, size);
    const x = document.createElement("span");
    x.textContent = "⬡";
    return x;
  };
  window.openFootCompetitionDraw = function () {
    const existing = document.querySelector(".fcd-dialog");
    if (existing) return;
    const dialog = document.createElement("dialog");
    dialog.className = "fcd-dialog";
    dialog.setAttribute("aria-labelledby", "fcd-title");
    dialog.innerHTML =
      '<div class="fcd-scroll"><header><span aria-hidden="true">🏆</span><div><small>SORTEIO</small><h2 id="fcd-title">Copa do Nordeste</h2><p>Fase de Grupos</p></div></header><p class="fcd-note">Sorteio de demonstração, não oficial.</p><div class="fcd-pots"></div><div class="fcd-current"></div><div class="fcd-groups"></div></div><footer><button type="button" autofocus>Pular</button></footer>';
    const potsEl = dialog.querySelector(".fcd-pots"),
      groups = dialog.querySelector(".fcd-groups"),
      current = dialog.querySelector(".fcd-current"),
      btn = dialog.querySelector("button");
    const draw = pots.map((p) => {
      const a = [...p];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    });
    let count = 0,
      timer;
    function render() {
      const revealed = new Set(draw.flat().slice(0, count));
      potsEl.replaceChildren();
      pots.forEach((pot, i) => {
        const box = document.createElement("section");
        box.innerHTML = "<h3>Pote " + (i + 1) + "</h3>";
        const symbols = document.createElement("div");
        for (const club of pot) {
          const wrap = document.createElement("span");
          wrap.title = club;
          wrap.setAttribute("aria-label", club);
          wrap.classList.toggle("drawn", revealed.has(club));
          wrap.append(badge(club, 23));
          symbols.append(wrap);
        }
        box.append(symbols);
        potsEl.append(box);
      });
      current.replaceChildren();
      const last = count > 0 && draw.flat()[count - 1];
      if (count === 20) current.textContent = "Grupos definidos";
      else if (last) {
        const label = document.createElement("b");
        label.textContent = last;
        current.append(badge(last, 46), label);
      } else current.textContent = "Preparando o sorteio…";
      groups.replaceChildren();
      for (let g = 0; g < 4; g++) {
        const box = document.createElement("section"),
          h = document.createElement("h3");
        h.textContent = "Grupo " + "ABCD"[g];
        box.append(h);
        for (let p = 0; p < 5; p++) {
          const row = document.createElement("div");
          if (count > p * 4 + g) {
            const name = document.createElement("span");
            name.textContent = draw[p][g];
            row.append(badge(draw[p][g], 21), name);
          } else row.className = "fcd-wait";
          box.append(row);
        }
        groups.append(box);
      }
      btn.textContent = count === 20 ? "Fechar" : "▷| Pular";
    }
    document.body.append(dialog);
    dialog.addEventListener("close", () => {
      clearInterval(timer);
      dialog.remove();
    });
    btn.onclick = () => {
      if (count === 20) dialog.close();
      else {
        clearInterval(timer);
        count = 20;
        render();
      }
    };
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
      count = 20;
    render();
    dialog.showModal();
    if (count < 20)
      timer = setInterval(() => {
        count++;
        render();
        if (count === 20) clearInterval(timer);
      }, 420);
  };
})();
