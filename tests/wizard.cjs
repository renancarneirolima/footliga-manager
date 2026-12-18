const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../dist/wizard.js"), "utf8");

function boot(fail = false) {
  let shell, data;
  const read = [];
  const errors = [];
  const routes = [];
  const field = {};
  const w = { scrollY: 0, scrollTo() {} };
  const app = {
    set innerHTML(html) {
      data = html;
      shell = {
        querySelector(selector) {
          return selector === "[name=name]" ? field : null;
        },
      };
    },
    get innerHTML() {
      return data;
    },
    querySelector() {
      return shell;
    },
  };
  vm.runInNewContext(source, { window: w });
  w.renderFootWizard(app, {
    createSave(save) {
      read.push(save);
      return !fail;
    },
    toast(message) {
      errors.push(message);
    },
    go(route) {
      routes.push(route);
    },
  });
  return {
    app,
    read,
    errors,
    routes,
    click(act, extra = {}) {
      return shell.onclick({
        target: { closest: () => ({ dataset: { act, ...extra } }) },
      });
    },
    change(name, value, checked = true) {
      shell.onchange({ target: { name, value, checked } });
    },
    type(value) {
      shell.oninput({ target: { name: "name", value } });
    },
  };
}

test("Europa Top 5 includes Italy and excludes Portugal", async () => {
  const w = boot();
  await w.click("top");
  assert.match(w.app.innerHTML, /5 países \| 16 times/);
  assert.match(w.app.innerHTML, /value="Itália" checked/);
  assert.doesNotMatch(w.app.innerHTML, /value="Portugal" checked/);
});

test("clearing leagues blocks the continue button and keeps stage one", async () => {
  const w = boot();
  await w.click("none");
  assert.match(w.app.innerHTML, /data-act="next" disabled/);
  await w.click("next");
  assert.match(w.app.innerHTML, /data-stage="1"/);
});

test("saves the manual country, division, club, and edited name", async () => {
  const w = boot();
  await w.click("south");
  await w.click("next");
  assert.match(w.app.innerHTML, /name="rule" value="grupos" disabled/);
  w.change("rule", "selecoes");
  w.change("rule", "grupos");
  w.change("rule", "selecoes", false);
  assert.match(w.app.innerHTML, /name="rule" value="grupos" disabled/);
  await w.click("next");
  w.change("region", "Brasil");
  w.change("division", "2");
  w.change("club", "Novorizontino");
  w.type("  Save offline  ");
  w.change("reputation", "Alta");
  await w.click("next");
  assert.equal(w.read.length, 1);
  assert.equal(w.read[0].name, "Save offline");
  assert.equal(w.read[0].club, "Novorizontino");
  assert.equal(w.read[0].clubDivision, 2);
  assert.equal(w.read[0].reputation, "Alta");
  assert.equal(w.read[0].rules.grupos, false);
});

test("random draw intersects active leagues and the country and division filters", async () => {
  const w = boot();
  await w.click("none");
  w.change("country", "Espanha");
  await w.click("next");
  await w.click("next");
  w.change("start", "random");
  w.change("levels", "1", false);
  w.change("pool", "Espanha", false);
  assert.match(w.app.innerHTML, /Nenhum clube elegível/);
  await w.click("next");
  assert.equal(w.read.length, 0);
  await w.click("euroPool");
  assert.match(w.app.innerHTML, /1 clube elegível/);
  await w.click("next");
  assert.equal(w.read[0].club, "Sporting de Gijón");
  assert.equal(w.read[0].clubCountry, "Espanha");
  assert.equal(w.read[0].clubDivision, 2);
});

test("sem clube doesn't assign a club and failed saves show the retry notice", async () => {
  const w = boot(true);
  await w.click("next");
  await w.click("next");
  w.change("start", "free");
  await w.click("next");
  assert.equal(w.read[0].club, "Sem clube");
  assert.equal(w.read[0].offerRegion, "Brasil");
  assert.equal(w.read[0].offerDivision, 2);
  assert.match(w.errors[0], /Não foi possível salvar/);
  assert.doesNotMatch(w.app.innerHTML, /data-act="next" disabled/);
});
