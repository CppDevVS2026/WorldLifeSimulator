// ============================================================
// Bank — finances, cashflow breakdown and event log.
// ============================================================
import { kv } from "../ui.js";
import { money, HOUSING } from "../state.js";

export const bankApp = {
  id: "bank", name: "Bank", emoji: "🏦", width: 560, height: 480,
  render(body, ctx) {
    const s = ctx.state;
    const brev = ctx.sim.businessDailyRevenue(s);
    const orev = ctx.sim.osDailyRevenue(s);
    const sal = ctx.sim.employeeSalaries(s);
    const rent = HOUSING[s.housing].rent;
    const net = brev + orev - sal - rent;

    const logRows = (s.log.slice(-12).reverse())
      .map((l) => `<tr><td class="dim">Day ${l.day}</td><td>${l.text}</td></tr>`)
      .join("") || `<tr><td colspan="2" class="dim">No activity yet.</td></tr>`;

    body.innerHTML = `<div class="app">
      <div class="card">
        <div class="row between">
          <div><div class="muted">Available cash</div><div class="big-num ${s.money < 0 ? "bad" : "good"}">${money(s.money)}</div></div>
          <div style="text-align:right"><div class="muted">Net worth</div><div class="big-num">${money(ctx.sim.netWorth(s))}</div></div>
        </div>
      </div>

      <div class="card">
        <h4>📊 Daily cashflow</h4>
        ${kv("Business revenue", "+" + money(brev), "good")}
        ${kv("OS licensing", "+" + money(orev), "good")}
        ${kv("Payroll", "-" + money(sal), sal ? "bad" : "")}
        ${kv("Rent & utilities", "-" + money(rent), rent ? "bad" : "")}
        <div class="divider"></div>
        ${kv("Net per day", (net >= 0 ? "+" : "") + money(net), net >= 0 ? "good" : "bad")}
      </div>

      <div class="card">
        <h4>📒 Recent activity</h4>
        <table><tbody>${logRows}</tbody></table>
      </div>
    </div>`;
  },
};
