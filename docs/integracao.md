# Consolidação do Footliga

O projeto ativo é [footliga-manager](https://github.com/renancarneirolima/footliga-manager). As funções que evoluíram no remake foram trazidas para este repositório no GitHub.

## Bases comparadas

- Original: `3b125b98e41b82d70fa2b8477da49fcd499492c8`.
- Última revisão do remake trazida para o original: `efb908b31d4a9ebe3949f062ff6ea8ec982be9d0`.

O remake já traz a base estática do original. Não havia telas nem testes exclusivos no original que tivessem ficado de fora do remake. O layout e a navegação compartilhados, os arquivos de mídia autorizada, o guia de contribuição e a estrutura de saves foram preservados. Nas telas que divergiam, mantivemos a versão do remake: criação de carreira, filtros, elenco, menus, preferências, partidas, 2D/3D e amistosos. O nome acessível da tela inicial acompanha o título do projeto, preservando o letreiro visual.

Telas com dados de amostra continuam identificadas na apresentação do projeto. Não há migração entre origens de navegador nem serviços externos.

## Validação

```sh
node --test tests/*.cjs
python3 -m http.server 8000 --directory dist
```
