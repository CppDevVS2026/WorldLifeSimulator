// ============================================================
// Life app — manage your character's needs through daily actions.
// ============================================================
import { statLine, actionBtn } from "../ui.js";

// Action catalog. Effects are applied on top of time-based decay.
// reqEnergy: minimum energy required to perform the action.
const ACTIONS = [
  // Rest
  { id: "sleep", cat: "Rest", emoji: "🛌", title: "Sleep", hours: 8, sleepEnergy: 65, needs: { health: 3 }, sub: "8h · restores energy" },
  { id: "nap", cat: "Rest", emoji: "😴", title: "Power nap", hours: 2, needs: { energy: 22 }, sub: "2h · quick recharge" },
  // Food
  { id: "snack", cat: "Food", emoji: "🍫", title: "Grab a snack", hours: 0.5, cost: 6, needs: { hunger: 18 }, sub: "0.5h · $6" },
  { id: "cook", cat: "Food", emoji: "🍳", title: "Cook a meal", hours: 1.5, cost: 14, needs: { hunger: 42, health: 2 }, sub: "1.5h · $14" },
  { id: "takeout", cat: "Food", emoji: "🥡", title: "Order takeout", hours: 1, cost: 28, needs: { hunger: 50, fun: 6 }, sub: "1h · $28" },
  { id: "dineout", cat: "Food", emoji: "🍽️", title: "Dine out", hours: 2, cost: 55, needs: { hunger: 55, fun: 14, social: 10 }, sub: "2h · $55" },
  // Hygiene
  { id: "shower", cat: "Hygiene", emoji: "🚿", title: "Shower", hours: 0.5, needs: { hygiene: 55 }, sub: "0.5h" },
  { id: "groom", cat: "Hygiene", emoji: "🧴", title: "Deep clean & groom", hours: 1.5, needs: { hygiene: 78, fun: 4 }, sub: "1.5h" },
  // Leisure
  { id: "games", cat: "Leisure", emoji: "🎮", title: "Play games", hours: 2, needs: { fun: 30, energy: -4, social: 4 }, sub: "2h" },
  { id: "movie", cat: "Leisure", emoji: "🎬", title: "Watch a movie", hours: 2, needs: { fun: 24 }, sub: "2h" },
  // Social
  { id: "call", cat: "Social", emoji: "📞", title: "Call a friend", hours: 1, needs: { social: 25 }, sub: "1h" },
  { id: "night", cat: "Social", emoji: "🌃", title: "Night out", hours: 4, cost: 40, needs: { social: 45, fun: 25, energy: -10 }, sub: "4h · $40", reqEnergy: 15 },
  // Fitness
  { id: "gym", cat: "Fitness", emoji: "🏋️", title: "Gym workout", hours: 1.5, needs: { health: 12, energy: -8, fun: 4 }, sub: "1.5h", reqEnergy: 12 },
  { id: "run", cat: "Fitness", emoji: "🏃", title: "Go for a run", hours: 1, needs: { health: 7, energy: -6 }, sub: "1h", reqEnergy: 8 },
  // Learn
  { id: "code", cat: "Learn", emoji: "💻", title: "Study programming", hours: 3, needs: { energy: -8 }, skills: { coding: 4 }, sub: "3h · +coding", reqEnergy: 15 },
  { id: "biz", cat: "Learn", emoji: "📚", title: "Read business books", hours: 2, needs: { energy: -5 }, skills: { business: 3, marketing: 1 }, sub: "2h · +business", reqEnergy: 10 },
  { id: "design", cat: "Learn", emoji: "🎨", title: "Design course", hours: 3, cost: 30, needs: { energy: -7 }, skills: { design: 4 }, sub: "3h · $30 · +design", reqEnergy: 12 },
];

const CATS = ["Rest", "Food", "Hygiene", "Leisure", "Social", "Fitness", "Learn"];

export const lifeApp = {
  id: "life", name: "Life", emoji: "🧬", width: 600, height: 540,
  render(body, ctx) {
    const s = ctx.state;
    const n = s.needs;
    let html = `<div class="app">
      <div class="card">
        <div class="grid3">
          ${statLine("energy", "⚡ Energy", n.energy)}
          ${statLine("hunger", "🍔 Hunger", n.hunger)}
          ${statLine("hygiene", "🚿 Hygiene", n.hygiene)}
          ${statLine("fun", "🎉 Fun", n.fun)}
          ${statLine("social", "💬 Social", n.social)}
          ${statLine("health", "❤️ Health", n.health)}
        </div>
      </div>`;

    for (const cat of CATS) {
      const acts = ACTIONS.filter((a) => a.cat === cat);
      html += `<div><h3>${cat}</h3><div class="actions">`;
      for (const a of acts) {
        const tooPoor = (a.cost || 0) > s.money;
        const tooTired = a.reqEnergy != null && n.energy < a.reqEnergy;
        const dis = tooPoor || tooTired;
        const sub = tooPoor ? "Not enough money" : tooTired ? "Too tired" : a.sub;
        html += actionBtn({ id: a.id, emoji: a.emoji, title: a.title, sub, disabled: dis });
      }
      html += `</div></div>`;
    }
    html += `</div>`;
    body.innerHTML = html;

    body.querySelectorAll("[data-action]").forEach((btn) => {
      btn.onclick = () => {
        const a = ACTIONS.find((x) => x.id === btn.dataset.action);
        if (!a) return;
        const needs = { ...(a.needs || {}) };
        // sleep energy is scaled by housing comfort
        if (a.sleepEnergy) needs.energy = a.sleepEnergy * ctx.sim.housingSleepBonus(s);
        ctx.act({ label: a.title, hours: a.hours || 0, cost: a.cost || 0, needs, skills: a.skills || {} });
      };
    });
  },
};
