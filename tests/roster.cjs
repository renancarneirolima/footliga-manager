const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const { runInNewContext } = require("node:vm");

class Node {
  constructor(tag) {
    this.tagName = tag;
    this.content = "";
    this.children = [];
    this.attributes = new Map();
    this.events = new Map();
    this.className = "";
    this.classList = { add: (name) => (this.className += " " + name) };
    this.style = {};
  }
  set textContent(value) { this.content = String(value); }
  get textContent() { return this.content + this.children.map((node) => node.textContent).join(""); }
  append(...nodes) {
    for (const node of nodes) {
      node.parent = this;
      if (this.tagName === "select" && this.value === undefined) this.value = node.value;
      this.children.push(node);
    }
  }
  prepend(...nodes) { this.children.unshift(...nodes); }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  setAttribute(key, value) { this.attributes.set(key, value); }
  addEventListener(key, listener) { this.events.set(key, listener); }
  remove() { this.parent.children = this.parent.children.filter((node) => node !== this); }
  showModal() { this.open = true; }
  close() { this.open = false; this.events.get("close")?.(); }
  focus() { this.focused = true; }
}
function traverse(parent) {
  return [parent, ...parent.children.flatMap(traverse)];
}
function byRole(root, tag, label) {
  return traverse(root).find((node) =>
    node.tagName === tag && (label === undefined ||
      node.attributes.get("aria-label") === label || node.textContent === label));
}
function byClass(root, name) {
  return traverse(root).filter((node) => node.className.split(" ").includes(name));
}
function boot(save, prefs = {}) {
  const window = { renderFootNav: () => new Node("nav") };
  const visits = [];
  const document = {
    createElement: (tag) => new Node(tag),
    createElementNS: (_, tag) => new Node(tag),
  };
  runInNewContext(readFileSync(join(__dirname, "../dist/roster.js"), "utf8"), { document, window });
  const app = new Node("main");
  window.renderFootRoster(app, { activeSave: save, prefs, go: (route) => visits.push(route) });
  return { app, visits };
}

test("filters the local roster by group and reverses strength without altering counts", () => {
  const { app } = boot({ club: "Ceará", season: 2027 });
  const filter = byRole(app, "select");
  assert.equal(byClass(app, "fr-player").length, 26);
  assert.match(filter.children[0].textContent, /Todos \(26\)/);
  filter.value = "Goleiros";
  filter.onchange();
  assert.deepEqual(byClass(app, "fr-player").map((r) => byRole(r, "strong").textContent), [
    "Matheus Nogueira", "Richard Costa",
  ]);
  byRole(app, "button", "Ordenar por força: crescente").onclick();
  assert.deepEqual(byClass(app, "fr-player").map((r) => byRole(r, "strong").textContent), [
    "Richard Costa", "Matheus Nogueira",
  ]);
});

test("player detail leaves unknown data out and restores focus after closing", () => {
  const { app } = boot({ club: "Ceará" }, { photos: false });
  const player = byClass(app, "fr-player").find((r) => byRole(r, "strong", "Pedro Gilmar"));
  player.onclick();
  const dialog = byRole(app, "dialog", "Pedro Gilmar");
  assert.ok(dialog.open);
  assert.match(dialog.textContent, /Força30/);
  assert.doesNotMatch(dialog.textContent, /Idade|Salário|undefined|null/);
  byRole(dialog, "button", "Fechar").onclick();
  assert.equal(byRole(app, "dialog"), undefined);
  assert.equal(player.focused, true);
});

test("opens actual local results, rejects invalid entries, and links to the fixture list", () => {
  const { app, visits } = boot({ club: "Ceará", matchHistory: [
    { opponent: "Iguatu", clubGoals: 2, opponentGoals: 1 },
    { opponent: "Inválido", clubGoals: -1, opponentGoals: 0 },
  ] });
  byRole(app, "button", "Confrontos").onclick();
  const dialog = byRole(app, "dialog", "Confrontos");
  assert.match(dialog.textContent, /Ceará2 × 1Iguatu/);
  assert.doesNotMatch(dialog.textContent, /Inválido/);
  byRole(dialog, "button", "Meus jogos").onclick();
  assert.deepEqual(visits, ["games"]);
});

test("career without club displays a proper empty state", () => {
  const { app } = boot({ club: "Sem clube" });
  assert.match(app.textContent, /ainda não comanda/);
  assert.equal(byRole(app, "button", "Confrontos").disabled, true);
  assert.equal(byClass(app, "fr-player").length, 0);
});
