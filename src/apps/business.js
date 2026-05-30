// ============================================================
// TechVenture — found a company, build & ship products, hire a
// team and run marketing to grow recurring revenue.
// ============================================================
import { kv } from "../ui.js";
import { money, clamp } from "../state.js";

const PRODUCT_TYPES = [
  { type: "Mobile App", emoji: "📱", scope: 45, revMult: 1.0 },
  { type: "Web SaaS", emoji: "☁️", scope: 70, revMult: 1.3 },
  { type: "Indie Game", emoji: "🎮", scope: 60, revMult: 1.15 },
  { type: "AI Tool", emoji: "🤖", scope: 90, revMult: 1.5 },
];

const ROLES = [
  { role: "Junior Dev", emoji: "👶", salary: 60, output: 4, mkt: 0 },
  { role: "Senior Dev", emoji: "🧑‍💻", salary: 150, output: 10, mkt: 0 },
  { role: "Designer", emoji: "🎨", salary: 95, output: 5, mkt: 0 },
  { role: "Marketer", emoji: "📣", salary: 85, output: 0, mkt: 3 },
];

const FOUND_COST = 1000;

function workPoints(s, ctx) {
  // your personal contribution per work session
  return 12 * ctx.sim.pcPower(s) * (0.6 + s.skills.coding / 100 + s.skills.design / 220);
}

export const businessApp = {
  id: "business", name: "TechVenture", emoji: "🏢", width: 640, height: 560,
  render(body, ctx) {
    const s = ctx.state;
    if (!s.company) return renderFound(body, ctx);

    const c = s.company;
    const wip = c.products.find((p) => !p.shipped);
    const shipped = c.products.filter((p) => p.shipped);
    const wp = workPoints(s, ctx);

    body.innerHTML = `<div class="app">
      <div class="card">
        <div class="row between">
          <div><h2>${c.name}</h2><p>${c.type} · founded Day ${c.founded}</p></div>
          <div style="text-align:right">
            <div class="muted">Reputation</div><div class="big-num">${Math.round(c.reputation)}</div>
          </div>
        </div>
        <div class="grid3" style="margin-top:8px">
          ${kv("Revenue/day", money(ctx.sim.businessDailyRevenue(s)), "good")}
          ${kv("Payroll/day", money(ctx.sim.employeeSalaries(s)), "bad")}
          ${kv("Marketing", Math.round(c.marketing) + "/100")}
        </div>
      </div>

      <div class="card">
        <h4>🛠️ Product development</h4>
        ${wip ? `
          <div class="row between"><b>${wip.emoji} ${wip.name}</b><span class="tag">${wip.type}</span></div>
          <div class="stat-line" style="margin:8px 0">
            <div class="lab"><span>Build progress</span><span>${Math.round(wip.progress)}/${wip.scope}</span></div>
            <div class="bar progress"><i style="width:${clamp(wip.progress / wip.scope * 100, 0, 100)}%"></i></div>
          </div>
          <div class="row">
            <button class="btn btn-primary" data-act="work">💻 Work on it (4h)</button>
            <button class="btn btn-good" data-act="ship" ${wip.progress >= wip.scope ? "" : "disabled"}>🚀 Ship it</button>
          </div>
          <p style="margin-top:6px">Your session adds ~${wp.toFixed(1)} progress (scales with PC & coding skill).</p>
        ` : `
          <p>No product in development. Start a new one:</p>
          <div class="row" style="margin-top:8px">
            ${PRODUCT_TYPES.map((t) => `<button class="btn" data-new="${t.type}">${t.emoji} ${t.type}</button>`).join("")}
          </div>
        `}
      </div>

      <div class="card">
        <h4>📦 Shipped products</h4>
        ${shipped.length ? `<table><thead><tr><th>Product</th><th>Type</th><th>Quality</th></tr></thead><tbody>
          ${shipped.map((p) => `<tr><td>${p.emoji} ${p.name}</td><td>${p.type}</td><td>${Math.round(p.quality)}</td></tr>`).join("")}
        </tbody></table>` : `<p>Nothing shipped yet.</p>`}
      </div>

      <div class="card">
        <h4>👥 Team (${c.employees.length})</h4>
        <div class="row" style="margin-bottom:8px">
          ${ROLES.map((r) => `<button class="btn btn-sm" data-hire="${r.role}" ${s.money >= r.salary * 3 ? "" : "disabled"}>${r.emoji} Hire ${r.role} (${money(r.salary)}/d)</button>`).join("")}
        </div>
        ${c.employees.length ? `<table><thead><tr><th>Role</th><th>Salary</th><th>Output</th></tr></thead><tbody>
          ${c.employees.map((e) => `<tr><td>${e.emoji} ${e.role}</td><td>${money(e.salary)}/d</td><td>${e.output ? e.output + " dev" : e.mkt + " mkt"}</td></tr>`).join("")}
        </tbody></table>` : `<p>No employees. Hiring adds passive R&D and marketing each day.</p>`}
      </div>

      <div class="card">
        <h4>📣 Marketing</h4>
        <p>Run a campaign to boost product revenue and OS adoption.</p>
        <div class="row" style="margin-top:8px">
          <button class="btn" data-mkt="500" ${s.money >= 500 ? "" : "disabled"}>Small ($500, +12)</button>
          <button class="btn" data-mkt="2000" ${s.money >= 2000 ? "" : "disabled"}>Big ($2,000, +30)</button>
        </div>
      </div>
    </div>`;

    // ---- wiring ----
    body.querySelectorAll("[data-new]").forEach((b) => {
      b.onclick = () => startProduct(b.dataset.new, ctx);
    });
    const workBtn = body.querySelector('[data-act="work"]');
    if (workBtn) workBtn.onclick = () => {
      ctx.act({
        label: "Work on " + wip.name, hours: 4, needs: { energy: -12, fun: -4 }, skills: { coding: 1.2, design: 0.5 },
        reqEnergy: 12,
        onApply: () => { wip.progress += workPoints(s, ctx); },
        toast: { title: "Coding session", body: `${wip.name}: ${Math.round(clamp(wip.progress / wip.scope * 100, 0, 100))}% built.` },
      });
    };
    const shipBtn = body.querySelector('[data-act="ship"]');
    if (shipBtn) shipBtn.onclick = () => shipProduct(wip, ctx);

    body.querySelectorAll("[data-hire]").forEach((b) => {
      b.onclick = () => hire(b.dataset.hire, ctx);
    });
    body.querySelectorAll("[data-mkt]").forEach((b) => {
      b.onclick = () => {
        const spend = +b.dataset.mkt;
        if (s.money < spend) return;
        s.money -= spend;
        c.marketing = clamp(c.marketing + (spend === 500 ? 12 : 30), 0, 100);
        ctx.log(`Marketing campaign (${money(spend)})`);
        ctx.toast("Campaign live", `Marketing reach is now ${Math.round(c.marketing)}/100.`, "good");
        ctx.refresh();
      };
    });
  },
};

function renderFound(body, ctx) {
  const s = ctx.state;
  body.innerHTML = `<div class="app">
    <div class="card center" style="text-align:center">
      <div class="big-emoji">🏢</div>
      <h2>Start your tech company</h2>
      <p>Found a startup to build and sell software. Costs ${money(FOUND_COST)} in seed capital.</p>
      <div style="margin-top:14px">
        <button class="btn btn-primary" id="found" ${s.money >= FOUND_COST ? "" : "disabled"}>
          ${s.money >= FOUND_COST ? "Found a company (" + money(FOUND_COST) + ")" : "Need " + money(FOUND_COST)}
        </button>
      </div>
    </div>
  </div>`;
  const btn = body.querySelector("#found");
  if (btn) btn.onclick = async () => {
    const v = await ctx.modal({
      title: "Found your company", emoji: "🏢", confirmLabel: "Found it",
      fields: [
        { key: "name", label: "Company name", placeholder: "e.g. Nimbus Labs", max: 22 },
        { key: "type", label: "Focus", type: "select", value: "Software Studio", options: [
          { value: "Software Studio", label: "Software Studio" },
          { value: "SaaS Startup", label: "SaaS Startup" },
          { value: "Game Studio", label: "Game Studio" },
          { value: "AI Lab", label: "AI Lab" },
        ] },
      ],
    });
    if (!v) return;
    const name = (v.name || "").trim() || "Untitled Inc.";
    s.money -= FOUND_COST;
    s.company = { name, type: v.type, founded: s.day, reputation: 10, marketing: 5, employees: [], products: [] };
    ctx.log(`Founded ${name}`);
    ctx.toast("Company founded!", `${name} is open for business.`, "good");
    ctx.refresh();
  };
}

async function startProduct(type, ctx) {
  const s = ctx.state;
  const def = PRODUCT_TYPES.find((t) => t.type === type);
  const v = await ctx.modal({
    title: `New ${type}`, emoji: def.emoji, confirmLabel: "Start building",
    fields: [{ key: "name", label: "Product name", placeholder: "e.g. PixelPro", max: 22 }],
  });
  if (!v) return;
  const name = (v.name || "").trim() || type;
  s.company.products.push({ name, type, emoji: def.emoji, scope: def.scope, revMult: def.revMult, progress: 0, quality: 0, shipped: false });
  ctx.log(`Started building ${name}`);
  ctx.toast("New project", `${name} is now in development.`);
  ctx.refresh();
}

function shipProduct(p, ctx) {
  const s = ctx.state;
  if (p.progress < p.scope) return;
  p.shipped = true;
  p.quality = clamp(30 + s.skills.coding * 0.35 + s.skills.design * 0.35 + s.company.marketing * 0.1, 1, 100);
  s.company.reputation = clamp(s.company.reputation + 6 + p.quality * 0.08, 0, 100);
  s.stats.productsShipped++;
  s.skills.business = clamp(s.skills.business + 2, 0, 100);
  ctx.log(`Shipped ${p.name} (quality ${Math.round(p.quality)})`);
  ctx.toast("🚀 Product shipped!", `${p.name} launched at quality ${Math.round(p.quality)}.`, "good");
  ctx.refresh();
}

function hire(role, ctx) {
  const s = ctx.state;
  const def = ROLES.find((r) => r.role === role);
  if (s.money < def.salary * 3) return;
  s.money -= def.salary * 3; // signing/onboarding ~ 3 days salary
  s.company.employees.push({ ...def });
  ctx.log(`Hired a ${role}`);
  ctx.toast("New hire", `A ${role} joined ${s.company.name}.`, "good");
  ctx.refresh();
}
