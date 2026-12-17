(function () {
  const slots = [
      "Patrocínio master",
      "Patrocínio secundário",
      "Material esportivo",
    ],
    places = [
      "Frente da camisa",
      "Costas da camisa",
      "Uniforme e equipamentos",
    ];
  const offers = [
    ["Pista", "Automotivo", 108, 90, 82, 6, 162, 130, "1.0"],
    ["Horizonte", "Automotivo", 97, 81, 215, 12, 264, 211, "1.9"],
    ["Suado", "Bebidas", 69, 58, 455, 24, 193, 154, "2.8"],
  ];
  window.renderFootSponsors = function (app, ctx) {
    const root = document.createElement("div");
    root.className = "fl-sponsors";
    root.innerHTML =
      '<header><span aria-hidden="true">♙</span><h1>Patrocínios</h1></header><main></main>';
    const main = root.querySelector("main");
    let selected = 0;
    function draw() {
      main.innerHTML =
        '<section class="fsp-summary"><small>Patrocínios contratados</small><p><strong>+€ 0</strong>/mês</p><div><span aria-hidden="true">━ ━ ━</span> 0 de 3 espaços ocupados</div></section><div class="fsp-slots" role="group" aria-label="Espaço do patrocínio">' +
        slots
          .map(
            (name, i) =>
              '<button type="button" data-slot="' +
              i +
              '" aria-pressed="' +
              (selected === i) +
              '"><i aria-hidden="true">' +
              ["♧", "♙", "⚽"][i] +
              "</i><b>" +
              name +
              "</b><small>Livre</small></button>",
          )
          .join("") +
        '</div><p class="fsp-place">' +
        places[selected] +
        "</p><h2>3 proposta(s) para este espaço</h2>" +
        offers
          .map(
            (
              [
                name,
                industry,
                month,
                bonus,
                sign,
                months,
                goal,
                stretch,
                total,
              ],
              i,
            ) =>
              '<article class="fsp-offer"><div class="fsp-brand"><span class="brand-' +
              i +
              '" aria-hidden="true">' +
              ["P", "H", "ϟ"][i] +
              "</span><div><h3>" +
              name +
              "</h3><small>" +
              industry +
              "</small></div>" +
              (i === 0 ? "<em>Maior valor mensal</em>" : "") +
              "</div><dl><div><dt>Mensal</dt><dd>+€ " +
              month +
              "K</dd></div><div><dt>Bônus por campanha</dt><dd>+€ " +
              bonus +
              "K</dd></div><div><dt>Luvas</dt><dd>+€ " +
              sign +
              "K</dd></div><div><dt>Duração</dt><dd>" +
              months +
              ' meses</dd></div></dl><small>⚐ Metas da temporada</small><div class="fsp-goal"><div><small>Meta principal</small>Terminar entre os 16 primeiros</div><strong>+€ ' +
              goal +
              'K</strong></div><div class="fsp-goal"><div><small>Meta difícil</small>Terminar entre os 8 primeiros</div><strong>+€ ' +
              stretch +
              "K</strong></div><footer><span>Total ilustrativo: <strong>€ " +
              total +
              'M</strong></span><button data-offer="' +
              i +
              '" type="button" aria-label="Negociar com ' +
              name +
              '">Negociar ›</button></footer></article>',
          )
          .join("") +
        '<p class="fsp-footnote">Propostas de exemplo, em moeda fictícia. A tela mostra como funcionariam os valores mensais, os bônus de campanha e as luvas. Não é possível contratar nesta versão.</p>';
      main.querySelectorAll("[data-slot]").forEach(
        (b) =>
          (b.onclick = () => {
            selected = Number(b.dataset.slot);
            draw();
            main
              .querySelector('[data-slot="' + selected + '"]')
              .focus({ preventScroll: true });
          }),
      );
      main.querySelectorAll("[data-offer]").forEach(
        (b) =>
          (b.onclick = () => {
            const [name, , month, bonus, sign, months] =
                offers[Number(b.dataset.offer)],
              d = document.createElement("dialog");
            d.className = "fsp-dialog";
            d.setAttribute("aria-labelledby", "fsp-deal");
            d.innerHTML =
              '<h2 id="fsp-deal">' +
              name +
              " · " +
              slots[selected] +
              "</h2><p>€ " +
              month +
              "K mensais por " +
              months +
              " meses, com bônus de campanha de € " +
              bonus +
              "K e luvas de € " +
              sign +
              'K.</p><p>Prévia sem contrato ou cobrança.</p><button type="button">Fechar</button>';
            root.append(d);
            d.querySelector("button").onclick = () => d.close();
            d.addEventListener("close", () => {
              d.remove();
              b.focus();
            });
            d.showModal();
          }),
      );
    }
    draw();
    root.append(window.renderFootNav(ctx, "football"));
    app.replaceChildren(root);
  };
})();
