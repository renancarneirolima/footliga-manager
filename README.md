# Footliga Manager

Projeto web independente e não oficial de gestão de futebol, focado no jogo offline e em telas pequenas. Não contém código descompilado, APK, recursos do aplicativo de referência ou integrações com seus serviços. Não há Editor.

Este é o repositório principal. Ele reúne o protótipo inicial e as melhorias offline desenvolvidas no remake. Veja [o que ficou de cada versão](docs/integracao.md).

## Jogue localmente

Na raiz deste repositório, rode:

```bash
python3 -m http.server 8000 --directory dist
```

Abra `http://localhost:8000`. Para começar, entre em **Modo Offline → Novo jogo**. É possível escolher um clube ou sorteá-lo por país e divisão. As carreiras ficam no armazenamento do navegador; para retomar uma, use **Carregar** no mesmo navegador.

Para rodar os testes, use:

```bash
node --test tests/*.cjs
```

## O que está implementado

- Criação, carregamento e isolamento de saves. Escolha manual de clube, sorteio com filtros e início sem clube.
- Elenco, filtros, ordenação, ficha individual e navegação pelos menus. Os dados de clube são exemplos e os escudos públicos são ilustrativos.
- Pré-jogo, táticas, orientações e trocas. A partida offline usa uma simulação local própria, com relógio, intervalo, placar, finalizações e histórico.
- Amistosos marcados podem ser jogados a partir de **Meus jogos**, sem substituir uma partida já em andamento.
- Ao terminar a partida, o resultado fica salvo e entra no histórico do elenco e em **Meus jogos**. Os modos 2D/3D exibem o mesmo estado; o campo e as posições são ilustrativos.
- Não há campeonato completo, base oficial de jogadores, login, multiplayer ou serviços externos. Telas de contexto que não usam dados simulados ainda mostram exemplos. O motor local não é o motor do jogo de referência.

## Onde mexer

| Arquivos | Responsabilidade |
| --- | --- |
| `dist/index.html`, `dist/app.js` | Inicialização, rotas e saves |
| `dist/home.*`, `dist/wizard.*`, `dist/saves.*` | Menu inicial, fluxo de criação e carregamento |
| `dist/roster.*`, `dist/menus.*`, `dist/settings.*` | Elenco, menus e preferências |
| `dist/live-match.*`, `dist/match-2d.*`, `dist/match-3d.*` | Motor local e visões da partida |
| `dist/games.*`, `tests/` | Histórico de resultados e testes de regressão |

Contribuições: veja [CONTRIBUTING.md](CONTRIBUTING.md).
