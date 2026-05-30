// ============================================================
// Store — upgrade PC hardware (dev speed) and housing (rent/sleep).
// ============================================================
import { money, PC_TIERS, HOUSING } from "../state.js";

export const storeApp = {
  id: "store", name: "Store", emoji: "🛒", width: 600, height: 520,
  render(body, ctx) {
    const s = ctx.state;

    const pcCards = PC_TIERS.map((t) => {
      const owned = s.pcTier === t.id;
      const below = t.id <= s.pcTier;
      const afford = s.money >= t.price;
      let btn;
      if (owned) btn = `<span class="tag good">In use</span>`;
      else if (below) btn = `<span class="tag">Owned</span>`;
      else btn = `<button class="btn btn-primary btn-sm" data-pc="${t.id}" ${afford ? "" : "disabled"}>${afford ? "Buy " + money(t.price) : "Need " + money(t.price)}</button>`;
      return `<div class="card tight">
        <div class="row between"><b>${t.name}</b>${btn}</div>
        <p>${t.desc}</p>
        <div class="muted" style="font-size:12px;margin-top:6px">Dev speed ×${t.power.toFixed(1)}</div>
      </div>`;
    }).join("");

    const homeCards = HOUSING.map((h) => {
      const owned = s.housing === h.id;
      const below = h.id <= s.housing;
      const afford = s.money >= h.price;
      let btn;
      if (owned) btn = `<span class="tag good">Current</span>`;
      else if (below) btn = `<span class="tag">Past home</span>`;
      else btn = `<button class="btn btn-primary btn-sm" data-home="${h.id}" ${afford ? "" : "disabled"}>${afford ? "Move in " + money(h.price) : "Need " + money(h.price)}</button>`;
      return `<div class="card tight">
        <div class="row between"><b>${h.name}</b>${btn}</div>
        <p>${h.desc}</p>
        <div class="muted" style="font-size:12px;margin-top:6px">Rent ${money(h.rent)}/day · sleep ×${h.sleepBonus.toFixed(2)}</div>
      </div>`;
    }).join("");

    body.innerHTML = `<div class="app">
      <div><h3>🖥️ Hardware — faster builds</h3><div class="list">${pcCards}</div></div>
      <div><h3>🏠 Housing — comfort & rent</h3><div class="list">${homeCards}</div></div>
    </div>`;

    body.querySelectorAll("[data-pc]").forEach((b) => {
      b.onclick = () => {
        const t = PC_TIERS[+b.dataset.pc];
        if (s.money < t.price) return;
        s.money -= t.price;
        s.pcTier = t.id;
        ctx.log(`Bought ${t.name}`);
        ctx.toast("New hardware", `${t.name} installed — dev speed ×${t.power.toFixed(1)}.`, "good");
        ctx.refresh();
      };
    });
    body.querySelectorAll("[data-home]").forEach((b) => {
      b.onclick = () => {
        const h = HOUSING[+b.dataset.home];
        if (s.money < h.price) return;
        s.money -= h.price;
        s.housing = h.id;
        ctx.log(`Moved into ${h.name}`);
        ctx.toast("New home", `You moved into the ${h.name}.`, "good");
        ctx.refresh();
      };
    });
  },
};
