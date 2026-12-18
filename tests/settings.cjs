const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../dist/settings.js"), "utf8");

function boot(prefs = {}, testVoice = false) {
  const audio = { resumes: 0, notes: [], gains: [], words: [] };
  class AudioContext {
    state = "suspended";
    currentTime = 0;
    destination = {};
    resume() {
      audio.resumes++;
      this.state = "running";
      return Promise.resolve();
    }
    createOscillator() {
      return {
        frequency: {},
        connect() {},
        start() {
          audio.notes.push(this.frequency.value);
        },
        stop() {},
      };
    }
    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          linearRampToValueAtTime(v) { audio.gains.push(v); },
          exponentialRampToValueAtTime() {},
        },
        connect() {},
      };
    }
  }
  const win = { AudioContext, scrollBy() {} };
  if (testVoice) {
    win.SpeechSynthesisUtterance = class {
      constructor(text) { this.text = text; }
    };
    win.speechSynthesis = {
      getVoices() {
        return [
          { localService: false, lang: "pt-BR" },
          { localService: true, lang: "pt-PT" },
        ];
      },
      speak(utterance) { audio.words.push(utterance); },
    };
  }
  const selectors = new Map();
  const handlers = new Map();
  const node = () => ({ focus() {}, getBoundingClientRect: () => ({ top: 0 }) });
  const app = {
    innerHTML: "",
    querySelector(s) {
      if (!selectors.has(s)) selectors.set(s, node());
      return selectors.get(s);
    },
    querySelectorAll() { return []; },
    addEventListener(event, fn) { handlers.set(event, fn); },
    removeEventListener(event) { handlers.delete(event); },
  };
  const patches = [];
  const routes = [];
  vm.runInNewContext(source, { window: win });
  win.renderFootSettings(app, {
    prefs,
    setPrefs(patch) { patches.push(patch); },
    go(route) { routes.push(route); },
    backFromSettings() { routes.push("back"); },
    toast() {},
  });
  return {
    app,
    win,
    audio,
    patches,
    routes,
    click(dataset) {
      const b = { dataset, ...node() };
      handlers.get("click")?.({ target: { closest: () => b } });
    },
    change(dataset, attrs) {
      handlers.get("change")?.({
        target: { dataset, ...attrs, closest: () => true },
      });
    },
  };
}

test("volume loads safely and changes to a bounded percentage", () => {
  const s = boot({ volume: "<script>" });
  assert.doesNotMatch(s.app.innerHTML, /<script>/);
  assert.equal(s.app.querySelector("[data-act=up]").disabled, true);
  s.click({ act: "down" });
  assert.equal(s.patches.at(-1).volume, 90);
  assert.equal(s.app.querySelector(".fs-volume output").textContent, "90%");
  assert.equal(s.app.querySelector("[data-act=up]").disabled, false);
});

test("disabled options are visibly unavailable and cannot overwrite saved settings", () => {
  const s = boot();
  assert.match(s.app.innerHTML, /data-k="music" disabled/);
  s.change({ k: "music" }, { checked: true, disabled: true });
  assert.equal(s.patches.length, 0);
  s.change({ k: "photos" }, { checked: false });
  assert.equal(s.patches.at(-1).photos, false);
});

test("theme picker exposes state and preserves navigation links", () => {
  const s = boot();
  assert.match(s.app.innerHTML, /data-act="theme" aria-expanded="false"/);
  s.click({ act: "theme" });
  assert.match(s.app.innerHTML, /data-act="theme" aria-expanded="true"/);
  s.click({ theme: "blue" });
  assert.equal(s.patches.at(-1).theme, "blue");
  s.click({ act: "saves" });
  assert.deepEqual(s.routes, ["saves"]);
});

test("audio priming and goal feedback respect sound, volume and announcements", () => {
  const s = boot();
  s.win.footPrimeMatchAudio({ sounds: false });
  assert.equal(s.audio.resumes, 0);
  s.win.footPrimeMatchAudio({ sounds: true, volume: 50 });
  assert.equal(s.audio.resumes, 1);
  const event = { minute: 12, goal: true, team: "Ceará" };
  assert.equal(
    s.win.footMatchFeedback(event, { announce: true, sounds: false }),
    "12 minutos. Gol de Ceará!",
  );
  s.win.footMatchFeedback(event, { volume: 0 });
  s.win.footMatchFeedback(event, { goalSound: "Sem som de gol" });
  assert.equal(s.audio.notes.length, 0);
  assert.equal(s.win.footMatchFeedback(event, { volume: 50 }), "");
  assert.deepEqual(s.audio.notes, [392, 494, 587, 784]);
  assert.equal(s.audio.gains[0], 0.07);
  assert.equal(s.win.footMatchFeedback({ halfTime: true }, { announce: true }), "Intervalo!");
  assert.equal(s.audio.notes.length, 6);
});

test("narration uses an available local Portuguese voice and never a remote voice", () => {
  const s = boot({}, true);
  s.win.footMatchFeedback({ goal: true, team: "Ceará" }, { volume: 60, goalSound: "Gol narrado" });
  assert.equal(s.audio.words[0].text, "Gol de Ceará!");
  assert.equal(s.audio.words[0].voice.localService, true);
  assert.equal(s.audio.words[0].volume, 0.6);
  assert.equal(s.audio.notes.length, 0);
});
