const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const window = {};
vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, "../dist/live-match.js"), "utf8"),
  { window },
);
const { createMatch, stepMatch } = window.footMatchEngine;
function match(seed, save, resumeMinute = null) {
  let data = createMatch(seed, "Iguatu");
  for (let i = 0; i < 90; i++) {
    if (i === resumeMinute) data = JSON.parse(JSON.stringify(data));
    data = stepMatch(data, save);
  }
  return data;
}

test("match ticks immutably, resumes from serialized state, and stops at 90′", () => {
  const initial = createMatch(41, "Iguatu");
  const first = stepMatch(initial);
  assert.equal(initial.minute, 0);
  assert.equal(first.minute, 1);
  const whole = match(41, {});
  const resumed = match(41, {}, 45);
  assert.equal(JSON.stringify(whole), JSON.stringify(resumed));
  assert.equal(whole.minute, 90);
  assert.equal(whole.opponent, "Iguatu");
  assert.equal(stepMatch(whole), whole);
});

test("shots, saves, scored goals, and rolling possession match event log", () => {
  const whole = match(75, {});
  assert.equal(whole.chances.length, whole.shots[0] + whole.shots[1]);
  for (const side of [0, 1]) {
    const actions = whole.chances.filter((x) => x.side === side);
    assert.equal(whole.shots[side], actions.length);
    assert.equal(whole.onTarget[side], actions.filter((x) => x.onTarget).length);
    assert.equal(whole[side ? "homeScore" : "awayScore"], actions.filter((x) => x.goal).length);
    assert.ok(actions.every((x) => x.minute >= 1 && x.minute <= 90 && x.y >= 0 && x.y <= 100));
  }
  assert.equal(whole.possession.length, 15);
});

test("tactical choices meaningfully change aggregate shot rates", () => {
  let offensive = 0;
  let defensive = 0;
  for (let i = 1; i <= 25; i++) {
    offensive += match(i, { tactics: { game: "Ataque Total" }, touchlineOrder: "Abafa" }).shots[1];
    defensive += match(i, { tactics: { game: "Retranca" }, touchlineOrder: "Fechar a casinha" }).shots[1];
  }
  assert.ok(offensive > defensive * 2);
});

test("the dialogs share the saved clock, score and valid field coordinates", () => {
  const view = window.footMatchView({
    club: "Ceará",
    liveMatch: {
      opponent: "Iguatu", minute: 45, awayScore: 1, homeScore: 2,
      possession: [0, 1, 1, "invalid"], shots: [3, 4], onTarget: [1, 2],
      chances: [{ x: 40, y: 50, side: 0 }, { x: 120, y: 7, side: 0 }],
    },
  });
  assert.equal(view.score, "1 × 2");
  assert.equal(view.minute, 45);
  assert.equal(view.opponent, "Iguatu");
  assert.equal(view.possession.join(","), "33,67");
  assert.equal(view.shots.join(","), "3,4");
  assert.equal(view.chances.length, 1);
});

test("feedback announces every goal in the same minute plus full time", () => {
  const stream = [];
  window.footMatchFeedback = (event, prefs) => {
    stream.push({ event, prefs });
    return event.fullTime ? "Fim" : "Gol " + event.team;
  };
  const snapshot = createMatch(7, "Iguatu");
  const state = { ...snapshot, minute: 90, chances: [
    { minute: 89, side: 0, goal: true },
    { minute: 90, side: 0, goal: true },
    { minute: 90, side: 1, goal: true },
  ] };
  const ctx = { activeSave: { club: "Ceará" }, prefs: { announce: true } };
  assert.equal(window.footReportMatchTick(state, ctx), "Gol Iguatu Gol Ceará Fim");
  assert.equal(stream.length, 3);
  assert.equal(stream.every((item) => item.prefs === ctx.prefs), true);
  delete window.footMatchFeedback;
});
