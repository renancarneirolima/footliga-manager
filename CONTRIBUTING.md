# Contribuindo com o Footliga Manager

1. Faça um fork e clone seu fork.
2. Crie uma branch, por exemplo `git switch -c melhoria/elenco`.
3. Abra o jogo com `python3 -m http.server 8000 --directory dist` e acesse `http://localhost:8000`.
4. Rode `node --test tests/state.cjs`. Se mexer na interface, teste também pelo navegador em 390 px e com teclado.
5. Abra um pull request para `main` com o que mudou, como testar e, se for visual, um antes/depois sem dados privados.

Cada tela costuma ter um arquivo JavaScript e um CSS com o mesmo nome em `dist/`. Separe alterações grandes em PRs pequenos. Não inclua credenciais, saves, prints de referência ou mídia cuja redistribuição não esteja autorizada.
