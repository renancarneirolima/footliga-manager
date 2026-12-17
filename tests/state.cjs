const { test } = require("node:test"),
  a = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm"),
  path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../dist/app.js"), "utf8");
function boot(db = new Map(), fail = false) {
  const el = {
      dataset: {},
      style: {},
      replaceChildren() {},
      querySelector() {
        return null;
      },
    },
    doc = {
      documentElement: el,
      getElementById() {
        return el;
      },
    },
    w = {
      scrollTo() {},
      addEventListener(name, fn) {
        s.events[name] = fn;
      },
      closeFootMenu() {
        s.closed++;
      },
    },
    s = { ctx: null, events: {}, closed: 0 };
  const entries = [];
  let index = 0;
  const history = {
    get state() {
      return entries[index];
    },
    replaceState(state) {
      entries[index] = state;
    },
    pushState(state) {
      entries.splice(++index, Infinity, state);
    },
  };
  s.back = () => s.events.popstate({ state: entries[--index] });
  s.forward = () => s.events.popstate({ state: entries[++index] });
  for (const k of ["Home", "Wizard", "Settings", "Saves", "Career"])
    w["renderFoot" + k] = (app, ctx) => {
      s.ctx = ctx;
      s.screen = k;
    };
  vm.runInNewContext(source, {
    window: w,
    document: doc,
    clearTimeout() {},
    setTimeout() {},
    history,
    localStorage: {
      getItem: (k) => db.get(k) ?? null,
      setItem: (k, v) => {
        if (fail) throw Error("quota");
        db.set(k, v);
      },
    },
  });
  return s;
}
test("Initial list, new career, persisted reload, reopen, preferences", () => {
  const db = new Map(),
    s = boot(db);
  a.equal(s.ctx.saves.length, 0);
  s.ctx.createSave({ name: "Teste", club: "Ceará" });
  s.ctx.setPrefs({ fontScale: 130 });
  const s2 = boot(db);
  a.equal(s2.ctx.prefs.fontScale, 130);
  a.equal(s2.ctx.saves.length, 1);
  s2.ctx.openSave(s2.ctx.saves[0].id);
  a.equal(s2.screen, "Career");
  a.equal(s2.ctx.activeSave.club, "Ceará");
});
test("Corrupt stored data does not crash", () => {
  const s = boot(new Map([["footliga:saves:1", "{"]]));
  a.equal(s.ctx.saves.length, 0);
  a.equal(s.screen, "Home");
});
test("Failed storage cannot create apparent save", () => {
  const s = boot(new Map(), true);
  a.equal(s.ctx.createSave({ name: "Teste", club: "Ceará" }), false);
  a.equal(s.ctx.saves.length, 0);
  a.equal(s.screen, "Home");
});

test("Back and forward restore exact save and dismiss detached menus", () => {
  const s = boot();
  s.ctx.createSave({ name: "A", club: "Ceará" });
  const first = s.ctx.activeSave.id;
  s.ctx.go("saves");
  s.ctx.createSave({ name: "B", club: "Santos" });
  const second = s.ctx.activeSave.id;
  const closed = s.closed;
  s.back();
  a.equal(s.screen, "Saves");
  s.back();
  a.equal(s.ctx.activeSave.id, first);
  s.forward();
  s.forward();
  a.equal(s.ctx.activeSave.id, second);
  a.equal(s.closed, closed + 4);
});
test("Back to older preferences entry retains the original route and career", () => {
  const s = boot();
  s.ctx.createSave({ name: "A", club: "Ceará" });
  s.ctx.go("settings");
  s.ctx.go("saves");
  s.ctx.createSave({ name: "B", club: "Santos" });
  s.ctx.go("settings");
  s.back();
  s.back();
  s.back();
  a.equal(s.screen, "Settings");
  s.ctx.backFromSettings();
  a.equal(s.screen, "Career");
  a.equal(s.ctx.activeSave.club, "Ceará");
});
