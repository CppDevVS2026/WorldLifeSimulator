// ============================================================
// Dashboard — "This PC" overview and quick life summary.
// ============================================================
import { statLine, kv } from "../ui.js";
import { money, ageFromDays, dayName, fmtTime, PC_TIERS, HOUSING } from "../state.js";

export const dashboardApp = {
  id: "dashboard", name: "This PC", emoji: "🖥️", width: 620, height: 520,
  render(body, ctx) {
    const s = ctx.state;
    const m = ctx.sim.mood(s);
    const nw = ctx.sim.netWorth(s);
    const brev = ctx.sim.businessDailyRevenue(s);
    const orev = ctx.sim.osDailyRevenue(s);

    body.innerHTML = `<div class="app">
      <div class="row between">
        <div>
          <h2>${m.emoji} ${s.name}</h2>
          <p>Age ${ageFromDays(s.day)} · ${dayName(s.day)}, Day ${s.day} · ${fmtTime(s.hour)}
            · <span class="tag ${m.kind}">${m.label}</span></p>
        </div>
      </div>

      <div class="grid2">
        <div class="card">
          <h4>💼 Finances</h4>
          ${kv("Cash", money(s.money), s.money < 0 ? "bad" : "good")}
          ${kv("Net worth", money(nw), "good")}
          ${kv("Daily business income", money(brev))}
          ${kv("Daily OS income", money(orev))}
          ${kv("Rent / day", money(HOUSING[s.housing].rent))}
        </div>
        <div class="card">
          <h4>🧠 Skills</h4>
          ${kv("Coding", Math.round(s.skills.coding))}
          ${kv("Business", Math.round(s.skills.business))}
          ${kv("Design", Math.round(s.skills.design))}
          ${kv("Marketing", Math.round(s.skills.marketing))}
          <div class="divider"></div>
          ${kv("PC", PC_TIERS[s.pcTier].name)}
          ${kv("Home", HOUSING[s.housing].name)}
        </div>
      </div>

      <div class="card">
        <h4>🧬 Wellbeing</h4>
        <div class="grid3">
          ${statLine("energy", "⚡", s.needs.energy)}
          ${statLine("hunger", "🍔", s.needs.hunger)}
          ${statLine("hygiene", "🚿", s.needs.hygiene)}
          ${statLine("fun", "🎉", s.needs.fun)}
          ${statLine("social", "💬", s.needs.social)}
          ${statLine("health", "❤️", s.needs.health)}
        </div>
      </div>

      <div class="card">
        <h4>🏢 Ventures</h4>
        ${s.company
          ? kv(s.company.name, `${s.company.products.filter((p) => p.shipped).length} shipped · rep ${Math.round(s.company.reputation)}`)
          : `<p>No company yet. Open <b>TechVenture</b> to found one.</p>`}
        ${s.os
          ? kv(`${s.os.name} ${s.os.version || "(in dev)"}`, s.os.released ? `${(s.os.marketShare * 100).toFixed(2)}% market share` : `${Math.round(ctx.sim.osReadiness(s))}% built`)
          : `<p>No OS project. Open <b>OS Studio</b> to start building one.</p>`}
      </div>

      <div class="card">
        <h4>⏭️ Pass time</h4>
        <p>Idle while you wait — needs will still decay.</p>
        <div class="row" style="margin-top:10px">
          <button class="btn" data-wait="1">Wait 1h</button>
          <button class="btn" data-wait="4">Wait 4h</button>
          <button class="btn" data-wait="8">Wait 8h</button>
          <button class="btn btn-primary" data-wait="next">Skip to morning</button>
        </div>
      </div>
    </div>`;

    body.querySelectorAll("[data-wait]").forEach((b) => {
      b.onclick = () => {
        const v = b.dataset.wait;
        let hrs;
        if (v === "next") {
          // advance to 08:00 next morning
          hrs = (24 - s.hour) + 8;
        } else hrs = parseInt(v, 10);
        ctx.act({ label: "Wait", hours: hrs });
      };
    });
  },
};
