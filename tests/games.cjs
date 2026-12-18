const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../dist/games.js"), "utf8"), sandbox);
const summarize = sandbox.window.footSummarizeHistory;

test("Meus jogos soma resultados da carreira ativa e ignora histórico inválido", () => {
  const playedAt = "2027-01-10T12:00:00Z";
  const summary = summarize([
    { opponent: "Iguatu", playedAt, clubGoals: 3, opponentGoals: 1 },
    { opponent: "Iguatu", playedAt, clubGoals: 2, opponentGoals: 2 },
    { opponent: "Iguatu", playedAt, clubGoals: 0, opponentGoals: 1 },
    { opponent: "Iguatu", playedAt, clubGoals: -1, opponentGoals: 1 },
    { opponent: "Iguatu", playedAt: "bad", clubGoals: 1, opponentGoals: 0 },
  ]);
  assert.deepEqual([summary.wins, summary.draws, summary.losses, summary.scored, summary.conceded], [1, 1, 1, 5, 4]);
  assert.equal(summary.matches.length, 3);
  assert.equal(summarize(undefined).matches.length, 0);
});

test("amistoso marcado abre a preparação, retoma a mesma partida e não sobrescreve outra", () => {
  sandbox.window.footMatchEngine = { createMatch: (_seed, opponent) => ({ version: 1, minute: 0, opponent }) };
  const date = "2027-01-10";
  const save = { club: "Ceará", friendlies: [{ opponent: "Fortaleza", date, home: false }] };
  const routes = [];
  const ctx = { activeSave: save, updateCurrent(patch) { Object.assign(save, patch); return true; }, go(route) { routes.push(route); } };
  assert.equal(sandbox.window.footOpenSavedFriendly(ctx, "2027-01-11"), "Amistoso indisponível.");
  assert.equal(sandbox.window.footOpenSavedFriendly(ctx, date), "");
  assert.equal(save.liveMatch.opponent, "Fortaleza");
  assert.equal(save.liveMatch.fixtureKey, date);
  assert.equal(save.liveMatch.homeFixture, false);
  save.liveMatch.minute = 28;
  assert.equal(sandbox.window.footOpenSavedFriendly(ctx, date), "");
  assert.equal(save.liveMatch.minute, 28);
  save.liveMatch.fixtureKey = "2027-01-03";
  assert.match(sandbox.window.footOpenSavedFriendly(ctx, date), /Termine a partida/);
  save.liveMatch.minute = 90;
  save.matchHistory = [{ fixtureKey: date }];
  assert.equal(sandbox.window.footOpenSavedFriendly(ctx, date), "Este amistoso já foi jogado.");
  assert.deepEqual(routes, ["match", "match"]);
});
