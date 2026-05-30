// ============================================================
// Entry point: boot animation, login / account flow, and
// handing control to the game once the player signs in.
// ============================================================
import { defaultState, load, save, wipe, dayName, fmtTime } from "./state.js";
import { startGame } from "./game.js";

const $ = (id) => document.getElementById(id);
const show = (id) => $(id).classList.remove("hidden");
const hide = (id) => $(id).classList.add("hidden");

let state = null;     // current in-memory game state
let started = false;  // has startGame run this page-load?

const BOOT_MSGS = [
  "Starting WorldOS…",
  "Initializing kernel modules…",
  "Mounting world filesystem…",
  "Loading life subsystems…",
  "Connecting to the global market…",
  "Welcome.",
];

function runBoot() {
  let i = 0;
  const statusEl = $("boot-status");
  const tick = () => {
    statusEl.textContent = BOOT_MSGS[i];
    i++;
    if (i < BOOT_MSGS.length) setTimeout(tick, 360);
    else setTimeout(finishBoot, 500);
  };
  tick();
}

function finishBoot() {
  hide("boot");
  state = load();
  if (state && state.created) showLogin(true);
  else { state = null; showLogin(false); }
}

function refreshLoginClock() {
  const s = state || defaultState();
  $("login-time").textContent = fmtTime(s.hour);
  $("login-date").textContent = `${dayName(s.day)}, Day ${s.day}`;
}

function showLogin(returning) {
  show("login");
  hide("desktop");
  refreshLoginClock();
  if (returning && state) {
    $("login-name").textContent = state.name;
    hide("new-game");
    show("returning");
    $("lp-pass").value = "";
    hide("lp-error");
    $("lp-pass").focus();
  } else {
    $("login-name").textContent = "New User";
    show("new-game");
    hide("returning");
    $("np-name").focus();
  }
}

function enterDesktop() {
  hide("login");
  show("desktop");
  if (!started) {
    started = true;
    startGame(state, { onSignOut: lockScreen });
  }
}

function lockScreen() {
  save(state);
  showLogin(true);
}

function wireLogin() {
  // New account
  $("np-create").onclick = createAccount;
  $("np-pass").addEventListener("keydown", (e) => { if (e.key === "Enter") createAccount(); });
  $("np-name").addEventListener("keydown", (e) => { if (e.key === "Enter") $("np-pass").focus(); });

  // Returning sign-in
  $("lp-signin").onclick = signIn;
  $("lp-pass").addEventListener("keydown", (e) => { if (e.key === "Enter") signIn(); });
  $("lp-reset").onclick = () => {
    if (confirm("Delete this account and all progress? This cannot be undone.")) {
      wipe();
      state = null;
      started = false;
      showLogin(false);
    }
  };
}

function createAccount() {
  const name = $("np-name").value.trim();
  const pass = $("np-pass").value;
  if (!name) { $("np-name").focus(); return; }
  if (!pass) { $("np-pass").focus(); return; }
  state = defaultState();
  state.name = name;
  state.password = pass;
  state.created = true;
  state.log.push({ day: 1, text: `${name} began their journey.` });
  save(state);
  enterDesktop();
}

function signIn() {
  const pass = $("lp-pass").value;
  if (pass === state.password) {
    hide("lp-error");
    enterDesktop();
  } else {
    show("lp-error");
    $("lp-pass").value = "";
    $("lp-pass").focus();
  }
}

wireLogin();
runBoot();
