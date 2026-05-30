// ============================================================
// Game state: defaults, persistence, and small helpers.
// ============================================================

export const SAVE_KEY = "wls_save_v1";
export const VERSION = 1;

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Hardware tiers the player can buy in the Store. Better hardware = faster dev.
export const PC_TIERS = [
  { id: 0, name: "Hand-me-down Laptop", power: 1.0, price: 0, desc: "Slow, but it boots." },
  { id: 1, name: "Office Desktop", power: 1.6, price: 1200, desc: "A reliable workhorse." },
  { id: 2, name: "Developer Rig", power: 2.4, price: 4500, desc: "Compiles without complaints." },
  { id: 3, name: "Workstation Pro", power: 3.6, price: 14000, desc: "Multi-core monster." },
  { id: 4, name: "Quantum Cluster", power: 6.0, price: 60000, desc: "Ships OSes overnight." },
];

// Housing affects rent and how much energy sleep restores.
export const HOUSING = [
  { id: 0, name: "Parents' Basement", rent: 0, sleepBonus: 1.0, desc: "Free, but cramped." },
  { id: 1, name: "Studio Apartment", rent: 45, sleepBonus: 1.15, desc: "Your own space." },
  { id: 2, name: "Downtown Loft", rent: 130, sleepBonus: 1.3, desc: "Great for hosting." },
  { id: 3, name: "Suburban House", rent: 280, sleepBonus: 1.45, desc: "Room to grow." },
  { id: 4, name: "Hillside Mansion", rent: 650, sleepBonus: 1.6, desc: "You've made it." },
];

// Competitor operating systems in the world market.
export const RIVAL_OS = [
  { name: "Windoors", share: 0.62, quality: 78 },
  { name: "macORB", share: 0.20, quality: 86 },
  { name: "Linuux", share: 0.08, quality: 72 },
];

export function defaultState() {
  return {
    version: VERSION,
    // account / identity
    name: "New User",
    password: "",
    created: false,
    // time
    day: 1,
    hour: 9, // 0..24
    // economy
    money: 2500,
    netWorthPeak: 2500,
    // life needs (0..100)
    needs: { energy: 90, hunger: 75, hygiene: 80, fun: 65, social: 60, health: 90 },
    // skills (0..100)
    skills: { coding: 12, business: 6, design: 9, marketing: 4 },
    // possessions
    pcTier: 0,
    housing: 0,
    // business
    company: null, // {name, type, reputation, employees, products[], marketing}
    // OS development
    os: null, // {name, version, progress, features[], stability, marketShare, released, kernel}
    // bookkeeping
    log: [],
    flags: { firstJob: false, daysUnpaid: 0 },
    gameOver: null, // {reason, win}
    stats: { daysLived: 0, productsShipped: 0, osReleases: 0 },
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.version !== VERSION) return null;
    return data;
  } catch (e) {
    return null;
  }
}

export function save(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    /* storage may be unavailable; ignore */
  }
}

export function wipe() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
}

// ---------- helpers ----------
export const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

export function money(n) {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(Math.round(n));
  return sign + "$" + abs.toLocaleString("en-US");
}

export function dayName(day) {
  return DAY_NAMES[(day - 1) % 7];
}

export function fmtTime(hour) {
  const h = Math.floor(hour) % 24;
  const m = Math.round((hour - Math.floor(hour)) * 60);
  const hh = String(h).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function ageFromDays(day) {
  return 18 + Math.floor((day - 1) / 365);
}
