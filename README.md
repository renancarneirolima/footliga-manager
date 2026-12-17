# Footliga Manager

Protótipo web de um jogo de gestão de futebol, voltado para telas pequenas. Permite criar uma carreira offline, sortear um clube pelos filtros, salvar localmente e navegar por elenco, carreira, futebol, mundo, táticas e configurações. Não inclui Editor.

## Rodar localmente

Não é necessário instalar dependências de produção. Na raiz do repositório:

```bash
python3 -m http.server 8000 --directory dist
```

Abra `http://localhost:8000`. Para testar a lógica de saves e navegação:

```bash
node --test tests/state.cjs
```

## Onde mexer

| Arquivo                                        | Responsabilidade                                  |
| ---------------------------------------------- | ------------------------------------------------- |
| `dist/index.html`                              | Carrega as telas e estilos em ordem               |
| `dist/app.js`                                  | Rotas, menu inferior e estado salvo no navegador  |
| `dist/home.js`, `wizard.js`, `saves.js`        | Início, nova carreira e saves                     |
| `dist/roster.js`, `menus.js`, `settings.js`    | Elenco, menus do clube e preferências             |
| `dist/match*.js`, `tactics.js`, `formation.js` | Pré-jogo, táticas e visualização da partida       |
| `tests/state.cjs`                              | Testes de navegação e persistência, sem navegador |

Cada tela tem estilos próprios; `base.css` e `fidelity.css` cuidam dos ajustes compartilhados. Saves e preferências usam o armazenamento deste navegador. A base e as partidas são demonstrativas: não há motor de simulação, backend ou modo online.

Quer ajudar? Veja [como contribuir](CONTRIBUTING.md).

A edição pública usa avatares, uniformes e escudos ilustrativos. Os prints enviados para revisão, marcas de clubes e fotos do jogo de referência não fazem parte deste repositório.
