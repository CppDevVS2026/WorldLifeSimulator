// ============================================================
// Game orchestrator: builds the shared context, wires the
// action/time engine, registers apps and handles game-over.
// ============================================================
import * as sim from "./sim.js";
import { save, wipe, clamp, money, fmtTime, dayName, ageFromDays } from "./state.js";
import { initWM, openApp, refreshOpenWindows, toast, modal, confirmModal, closeAllWindows } from "./wm.js";
import { dashboardApp } from "./apps/dashboard.js";
import { lifeApp } from "./apps/life.js";
import { bankApp } from "./apps/bank.js";
import { storeApp } from "./apps/store.js";
import { businessApp } from "./apps/business.js";
import { osdevApp } from "./apps/osdev.js";

const APPS = [dashboardApp, lifeApp, businessApp, osdevApp, bankApp, storeApp];

let ctx = null;
let gameOverShown = false;

export function startGame(state, { onSignOut }) {
  gameOverShown = false;

  ctx = {
    state,
    sim,
    money, fmtTime, dayName, ageFromDays, clamp,
    openApp,
    toast,
    modal,
    confirmModal,
    save: () => save(state),
    log(text) {
      state.log.push({ day: state.day, text });
      if (state.log.length > 200) state.log.shift();
    },
    signOut() { onSignOut(); },
    refresh() {
      updateTray(state);
      refreshOpenWindows();
      save(state);
    },
    advanceTime(hours) { advanceTime(state, hours); },
    act(def) { performAction(state, def); },
  };

  initWM(APPS, ctx);
  updateTray(state);
  openApp("dashboard");

  if (state.gameOver) showGameOver(state);
}

function performAction(state, def) {
  const cost = def.cost || 0;
  if (cost > state.money) { toast("Can't afford that", "Not enough cash.", "bad"); return; }
  if (def.reqEnergy != null && state.needs.energy < def.reqEnergy) {
    toast("Too tired", "Rest before doing this.", "warn");
    return;
  }
  if (cost) state.money -= cost;
  advanceTime(state, def.hours || 0);

  if (def.needs) for (const k in def.needs) state.needs[k] = clamp(state.needs[k] + def.needs[k]);
  if (def.skills) for (const k in def.skills) state.skills[k] = clamp(state.skills[k] + def.skills[k]);
  if (typeof def.onApply === "function") def.onApply();

  if (def.toast) toast(def.toast.title, def.toast.body, def.toast.kind || "");

  ctx.refresh();
  checkGameOver(state);
}

function advanceTime(state, hours) {
  let remaining = Math.max(0, hours);
  while (remaining > 1e-9) {
    const toMidnight = 24 - state.hour;
    const step = Math.min(remaining, toMidnight);
    sim.decayNeeds(state, step);
    state.hour += step;
    remaining -= step;
    if (state.hour >= 24 - 1e-9) {
      state.hour = 0;
      state.day += 1;
      const events = sim.dailyTick(state);
      for (const e of events) state.log.push({ day: state.day, text: e });
      if (state.log.length > 200) state.log.splice(0, state.log.length - 200);
      summarizeDay(state, events);
      if (state.gameOver) break;
    }
  }
}

function summarizeDay(state, events) {
  const money_ = state.money;
  const kind = money_ < 0 ? "bad" : "";
  toast(`📅 Day ${state.day} — ${dayName(state.day)}`, `Cash: ${money(money_)}. ${events.length ? events[events.length - 1] : "A quiet day."}`, kind);
}

function updateTray(state) {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set("tray-money", money(state.money));
  set("tray-energy", Math.round(state.needs.energy) + "%");
  set("tray-time", fmtTime(state.hour));
  set("tray-date", `${dayName(state.day)} · Day ${state.day}`);
  const tm = document.getElementById("tray-money");
  if (tm) tm.style.color = state.money < 0 ? "var(--bad)" : "var(--text)";
}

function checkGameOver(state) {
  if (state.gameOver && !gameOverShown) showGameOver(state);
}

async function showGameOver(state) {
  gameOverShown = true;
  const go = state.gameOver;
  await modal({
    center: true,
    emoji: go.win ? "🏆" : "💀",
    title: go.win ? "You Win — Tech Titan!" : "Game Over",
    bodyHTML: `<p>${go.reason}</p>
      <div class="card" style="margin-top:14px;text-align:left">
        <div class="kv"><span>Days lived</span><span>${state.stats.daysLived}</span></div>
        <div class="kv"><span>Age reached</span><span>${ageFromDays(state.day)}</span></div>
        <div class="kv"><span>Peak net worth</span><span>${money(state.netWorthPeak)}</span></div>
        <div class="kv"><span>Products shipped</span><span>${state.stats.productsShipped}</span></div>
        <div class="kv"><span>OS releases</span><span>${state.stats.osReleases}</span></div>
      </div>`,
    cancel: false,
    confirmLabel: "Start a new life",
  });
  wipe();
  closeAllWindows();
  location.reload();
}
