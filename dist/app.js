(() => {
  const app = document.getElementById("app"),
    status = document.getElementById("toast");
  const settingsKey = "footliga:preferences:1",
    savesKey = "footliga:saves:1";
  let activeSave = null,
    timer,
    route = "home",
    loadingPhase = 1,
    transition = 0,
    settingsFrom = "home";
  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }
  const rawPrefs = read(settingsKey, {});
  const prefs =
    rawPrefs && typeof rawPrefs === "object" && !Array.isArray(rawPrefs)
      ? rawPrefs
      : {};
  const rawSaves = read(savesKey, []);
  const saves = Array.isArray(rawSaves)
    ? rawSaves.filter(
        (x) =>
          x &&
          typeof x.id === "string" &&
          typeof x.name === "string" &&
          typeof x.club === "string" &&
          Number.isFinite(Date.parse(x.createdAt)),
      )
    : [];
  function toast(text) {
    clearTimeout(timer);
    status.textContent = text;
    status.hidden = false;
    timer = setTimeout(() => {
      status.hidden = true;
    }, 3800);
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      toast("O navegador não conseguiu salvar neste dispositivo.");
      return false;
    }
  }
  function apply() {
    const el = document.documentElement;
    el.style.fontSize = [80, 90, 100, 115, 130].includes(
      Number(prefs.fontScale),
    )
      ? Number(prefs.fontScale) + "%"
      : "";
    el.dataset.theme = ["night", "blue"].includes(prefs.theme)
      ? prefs.theme
      : "classic";
    el.dataset.contrast = prefs.contrast ? "on" : "off";
    el.dataset.colorblind = prefs.colorblind ? "on" : "off";
    el.dataset.simple = prefs.simple ? "on" : "off";
  }
  const screens = {
    home: "renderFootHome",
    new: "renderFootWizard",
    settings: "renderFootSettings",
    saves: "renderFootSaves",
    career: "renderFootCareer",
    loading: "renderFootLoading",
    roster: "renderFootRoster",
    play: "renderFootPlay",
    match: "renderFootMatch",
    liveMatch: "renderFootLiveMatch",
    match2d: "renderFootMatch2D",
    match3d: "renderFootMatch3D",
    tactics: "renderFootTactics",
    opponent: "renderFootOpponent",
    pending: "renderFootPending",
    achievements: "renderFootAchievements",
    inbox: "renderFootInbox",
    market: "renderFootMarket",
    standings: "renderFootStandings",
    games: "renderFootGames",
    friendlies: "renderFootFriendlies",
    youth: "renderFootYouth",
    teamB: "renderFootTeamB",
    ground: "renderFootGround",
    training: "renderFootTraining",
    medical: "renderFootMedical",
    finance: "renderFootFinance",
    sponsors: "renderFootSponsors",
    staff: "renderFootStaff",
    contracts: "renderFootContracts",
    stats: "renderFootStats",
    teamOverview: "renderFootTeamOverview",
    trophy: "renderFootTrophy",
    clubs: "renderFootClubs",
    playerSearch: "renderFootPlayerSearch",
    favorites: "renderFootPlayerSearch",
    compare: "renderFootCompare",
    clubRanking: "renderFootClubRanking",
    coachRanking: "renderFootCoachRanking",
    coachChanges: "renderFootCoachChanges",
    referees: "renderFootReferees",
    presidents: "renderFootPresidents",
    shirts: "renderFootShirts",
    topScorers: "renderFootTopScorers",
    awards: "renderFootAwards",
    qualified: "renderFootQualified",
    playerRankings: "renderFootPlayerRankings",
    teamOfRound: "renderFootTeamOfRound",
    yearChampions: "renderFootYearChampions",
    recap: "renderFootRecap",
    pastSeasons: "renderFootPastSeasons",
    topTransfers: "renderFootTopTransfers",
    worldRecords: "renderFootWorldRecords",
  };
  function snapshot(next) {
    return { footliga: next, saveId: activeSave?.id ?? null, settingsFrom };
  }
  function render(next) {
    window.closeFootMenu?.(false);
    if (next !== "loading") transition++;
    route =
      [
        "career",
        "roster",
        "play",
        "match",
        "liveMatch",
        "match2d",
        "match3d",
        "tactics",
        "opponent",
        "pending",
        "achievements",
        "inbox",
        "market",
        "standings",
        "games",
        "friendlies",
        "youth",
        "teamB",
        "ground",
        "training",
        "medical",
        "finance",
        "sponsors",
        "staff",
        "contracts",
        "stats",
        "teamOverview",
        "trophy",
        "clubs",
        "playerSearch",
        "favorites",
        "compare",
        "clubRanking",
        "coachRanking",
        "coachChanges",
        "referees",
        "presidents",
        "shirts",
        "topScorers",
        "awards",
        "qualified",
        "playerRankings",
        "teamOfRound",
        "yearChampions",
        "recap",
        "pastSeasons",
        "topTransfers",
        "worldRecords",
      ].includes(next) && !activeSave
        ? "saves"
        : next;
    app.replaceChildren();
    app.dataset.screen = route;
    const page = window[screens[route]];
    if (typeof page !== "function") {
      app.textContent = "Esta tela não está disponível.";
      return;
    }
    page(app, ctx);
    window.scrollTo(0, 0);
    const target = app.querySelector("h1");
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }
  function go(next) {
    if (!Object.hasOwn(screens, next)) return;
    if (next === "settings" && route !== "settings") settingsFrom = route;
    if (next !== route) history.pushState(snapshot(next), "");
    else if (history.state?.saveId !== (activeSave?.id ?? null))
      history.replaceState(snapshot(next), "");
    render(next);
  }
  const startView = () =>
    typeof window.renderFootRoster === "function" ? "roster" : "career";
  window.renderFootNav = (ctx, active) => {
    const items = [
      [
        "Jogar",
        "play",
        '<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 5h-5L8 10z M12 7V3 M16 10l4-2m-5.5 7 2 4m-7-4-2 4M8 10 4 8"/>',
      ],
      [
        "Elenco",
        "roster",
        '<path d="m8 4-5 3 2 6 3-1v8h8v-8l3 1 2-6-5-3c-2 3-6 3-8 0Z"/>',
      ],
      [
        "Carreira",
        "career",
        '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-12 4h1m2 0h1m2 0h1m-7 3h1m2 0h1m2 0h1"/>',
      ],
      [
        "Futebol",
        "football",
        '<path d="M3 21V6h10v15M13 11h7v10M1 21h22M6 9h1m3 0h1m-5 4h1m3 0h1m-5 4h1m3 0h1m6-2h1m-1 3h1"/>',
      ],
      [
        "Mundo",
        "world",
        '<path d="M7 3h10v5a5 5 0 0 1-10 0V3Zm0 2H3v2c0 3 2 5 5 5m9-7h4v2c0 3-2 5-5 5m-4 1v7m-4 1h8"/>',
      ],
      [
        "Configurações",
        "settings",
        '<path d="m9 3 6 0 1 3 3 .7 2 3.4-2 2.3.3 3.2-3.4 2-2.6-1.1-2.6 1.1-3.4-2 .3-3.2L4 10.1l2-3.4L8 6Z"/><circle cx="12.5" cy="10.8" r="2.6"/>',
      ],
    ];
    const bar = document.createElement("nav");
    bar.className = "fr-nav fl-nav";
    bar.setAttribute("aria-label", "Áreas do jogo");
    for (const [label, key, shape] of items) {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", label);
      button.innerHTML =
        '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
        shape +
        "</svg><small>" +
        label +
        "</small>";
      if (key === active) button.setAttribute("aria-current", "page");
      if (["career", "football", "world", "settings"].includes(key)) {
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-expanded", "false");
        button.onclick = () => {
          if (window.openFootMenu) window.openFootMenu(key, button, ctx);
          else ctx.go(key === "settings" ? "settings" : "career");
        };
      } else button.onclick = () => ctx.go(key);
      bar.append(button);
    }
    return bar;
  };
  const ctx = {
    prefs,
    get saves() {
      return [...saves];
    },
    get activeSave() {
      return activeSave;
    },
    get loadingPhase() {
      return loadingPhase;
    },
    go,
    toast,
    backFromSettings() {
      go(settingsFrom);
    },
    saveCurrent() {
      if (activeSave && write(savesKey, saves))
        toast("Jogo salvo neste navegador.");
    },
    updateCurrent(patch) {
      if (!activeSave) return false;
      const i = saves.findIndex((s) => s.id === activeSave.id),
        updated = { ...activeSave, ...patch };
      if (i < 0) return false;
      const list = [...saves];
      list[i] = updated;
      if (!write(savesKey, list)) return false;
      saves[i] = activeSave = updated;
      return true;
    },
    setPrefs(patch) {
      Object.assign(prefs, patch);
      apply();
      write(settingsKey, prefs);
    },
    openSave(id) {
      const save = saves.find((s) => s.id === id);
      if (!save) return toast("Save não encontrado.");
      activeSave = save;
      go(startView());
    },
    createSave(data) {
      if (
        !data ||
        !String(data.name ?? "").trim() ||
        !String(data.club ?? "").trim()
      ) {
        toast("Escolha um clube e dê um nome ao save.");
        return false;
      }
      const save = {
        ...data,
        id:
          globalThis.crypto?.randomUUID?.() ??
          Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
        createdAt: new Date().toISOString(),
      };
      if (!write(savesKey, [save, ...saves])) return false;
      saves.unshift(save);
      if (typeof window.renderFootLoading !== "function") {
        ctx.openSave(save.id);
        return true;
      }
      activeSave = save;
      loadingPhase = 1;
      const token = ++transition;
      render("loading");
      setTimeout(() => {
        if (transition !== token || route !== "loading") return;
        loadingPhase = 2;
        render("loading");
      }, 530);
      setTimeout(() => {
        if (transition === token && route === "loading") go(startView());
      }, 1170);
      return true;
    },
  };
  apply();
  history.replaceState(snapshot("home"), "");
  window.addEventListener("popstate", (e) => {
    const state = e.state,
      destination = Object.hasOwn(screens, state?.footliga)
        ? state.footliga
        : "home";
    activeSave = saves.find((save) => save.id === state?.saveId) ?? null;
    settingsFrom = Object.hasOwn(screens, state?.settingsFrom)
      ? state.settingsFrom
      : "home";
    render(destination);
  });
  render("home");
})();
