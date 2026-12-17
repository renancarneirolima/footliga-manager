(() => {
  const modes = [
    "Melhor escalação",
    "Melhores no 4–4–2",
    "Mais descansados",
    "Menos minutos",
    "Melhores notas",
    "Rodar jovens",
    "Potencial dos jovens",
    "Rotação pouca",
    "Rotação média",
    "Rotação total",
    "Manter meus titulares",
  ];
  const formations = [
    "4–4–2",
    "4–4–2 def.",
    "4–4–2 ofe.",
    "4–3–3",
    "4–3–3 def.",
    "4–3–3 ofe.",
    "4–2–3–1",
    "4–2–3–1 Alas",
    "4–5–1",
    "4–1–4–1",
    "4–2–4",
    "4–4–1–1",
    "4–3–1–2",
    "5–4–1",
    "5–3–2",
    "3–5–2",
    "3–4–3",
    "3–4–1–2",
    "3–4–2–1",
    "3–2–4–1",
    "3–6–1",
    "3–3–4",
    "5–2–3",
    ["4–3–3", "Tiki-Taka"],
    ["4–3–3", "Futebol Total"],
    ["4–2–1–3", "Gegenpressing"],
    ["3–2–2–3", "WM"],
    ["5–3–2", "Catenaccio"],
    ["3–5–2", "Alas de Conte"],
    ["4–2–4", "Joga Bonito"],
    ["4–3–3", "Tridente"],
  ];
  window.openFootFormation = (ctx, onPick) => {
    if (document.querySelector(".foot-formation[open]")) return;
    const dialog = document.createElement("dialog");
    dialog.className = "foot-formation";
    dialog.setAttribute("aria-labelledby", "foot-formation-title");
    dialog.innerHTML =
      '<header><h2 id="foot-formation-title">Formação</h2><button type="button" data-close aria-label="Fechar" autofocus>×</button></header><h3>✧ Automática</h3><div class="ffm-grid" data-modes></div><div class="ffm-head"><h3>▤ Formação</h3><button type="button" data-info aria-expanded="false" aria-controls="ffm-info">ⓘ Info</button></div><p id="ffm-info" hidden>Os números representam os setores da equipe, da defesa ao ataque. A formação e o critério da escalação ficam no save; as trocas automáticas não são simuladas nesta versão.</p><div class="ffm-grid" data-formations></div>';
    const q = (s) => dialog.querySelector(s),
      make = (title, subtitle, active, click) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = title;
        b.setAttribute("aria-pressed", String(active));
        if (subtitle) {
          const small = document.createElement("small");
          small.textContent = subtitle;
          b.append(small);
        }
        b.onclick = click;
        return b;
      };
    let active = ctx.activeSave?.lineupMode || "Melhor escalação";
    const save = (patch) => ctx.updateCurrent?.(patch);
    for (const m of modes) {
      const special = m === "Manter meus titulares";
      const b = make(
        m,
        special
          ? "Os 11 ficam como referência. Suspensos, lesionados ou abaixo da energia mínima dão lugar a reservas quando a escalação automática estiver disponível."
          : "",
        active === m,
        () => {
          if (save({ lineupMode: m }) === false) return;
          active = m;
          q("[data-modes]")
            .querySelectorAll("button")
            .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        },
      );
      if (special || m === modes[0]) b.classList.add("ffm-wide");
      q("[data-modes]").append(b);
    }
    for (const item of formations) {
      const [base, style] = Array.isArray(item) ? item : [item],
        value = style ? base + " · " + style : base;
      q("[data-formations]").append(
        make(
          base,
          style,
          value === (ctx.activeSave?.formation || "4–4–2").replaceAll("-", "–"),
          () => {
            if (save({ formation: value }) === false) return;
            dialog.close();
            onPick?.(value);
          },
        ),
      );
    }
    q("[data-close]").onclick = () => dialog.close();
    q("[data-info]").onclick = (e) => {
      const n = q("#ffm-info");
      n.hidden = !n.hidden;
      e.currentTarget.setAttribute("aria-expanded", String(!n.hidden));
    };
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
  };
})();
