// ============================================================
// OS Studio — design, build, ship and grow your own operating
// system. Compete with the world's incumbent platforms.
// ============================================================
import { kv } from "../ui.js";
import { money, clamp, RIVAL_OS } from "../state.js";

const KERNELS = [
  { id: "scratch", name: "From Scratch", baseScope: 110, baseStability: 42, desc: "Total control — and total work." },
  { id: "unix", name: "Unix-like", baseScope: 75, baseStability: 64, desc: "A proven, stable foundation." },
  { id: "hybrid", name: "Hybrid Microkernel", baseScope: 95, baseStability: 56, desc: "Modern, modular architecture." },
];

const FEATURES = [
  { id: "gui", name: "GUI Shell", emoji: "🪟", appeal: 14, cost: 30, hit: 4 },
  { id: "multitask", name: "Multitasking", emoji: "🔀", appeal: 12, cost: 25, hit: 5 },
  { id: "security", name: "Security Suite", emoji: "🛡️", appeal: 10, cost: 22, hit: -2 },
  { id: "appstore", name: "App Store", emoji: "🛍️", appeal: 13, cost: 28, hit: 3 },
  { id: "drivers", name: "Driver Framework", emoji: "🔌", appeal: 9, cost: 20, hit: 6 },
  { id: "cloud", name: "Cloud Sync", emoji: "☁️", appeal: 8, cost: 18, hit: 3 },
  { id: "ai", name: "AI Assistant", emoji: "🤖", appeal: 16, cost: 35, hit: 7 },
];

function osWorkPoints(s, ctx) {
  return 16 * ctx.sim.pcPower(s) * (0.55 + s.skills.coding / 90);
}

export const osdevApp = {
  id: "osdev", name: "OS Studio", emoji: "💿", width: 660, height: 580,
  render(body, ctx) {
    const s = ctx.state;
    if (!s.os) return renderStart(body, ctx);

    const os = s.os;
    const scope = ctx.sim.osScope(s);
    const readiness = ctx.sim.osReadiness(s);
    const quality = ctx.sim.osQuality(s);
    const wp = osWorkPoints(s, ctx);
    const canRelease = readiness >= 100;

    const featChips = FEATURES.map((f) => {
      const on = os.features.some((x) => x.id === f.id);
      return `<div class="chip ${on ? "on" : ""}" data-feat="${f.id}" title="Appeal +${f.appeal}, work +${f.cost}">
        ${f.emoji} ${f.name} ${on ? "✓" : `<span class="dim">+${f.cost}w</span>`}</div>`;
    }).join("");

    const rivals = [...RIVAL_OS.map((r) => ({ name: r.name, share: r.share, you: false }))];
    if (os.released) rivals.push({ name: os.name, share: os.marketShare, you: true });
    rivals.sort((a, b) => b.share - a.share);
    const rivalRows = rivals.map((r) =>
      `<tr><td>${r.you ? "⭐ " : ""}${r.name}</td><td>${(r.share * 100).toFixed(2)}%</td></tr>`).join("");

    body.innerHTML = `<div class="app">
      <div class="card">
        <div class="row between">
          <div><h2>💿 ${os.name} ${os.released ? os.version : "(in development)"}</h2>
          <p>${KERNELS.find((k) => k.id === os.kernel).name} kernel · ${os.releaseCount} release(s)</p></div>
          <div style="text-align:right"><div class="muted">Quality</div><div class="big-num">${Math.round(quality)}</div></div>
        </div>
        <div class="grid3" style="margin-top:8px">
          ${kv("Stability", Math.round(os.stability) + "/100", os.stability < 50 ? "warn" : "good")}
          ${kv("Market share", (os.marketShare * 100).toFixed(2) + "%")}
          ${kv("OS income/day", money(ctx.sim.osDailyRevenue(s)), "good")}
        </div>
      </div>

      <div class="card">
        <h4>🧩 Features ${os.released ? "(next version)" : ""}</h4>
        <p>Toggle features to include. More features = more appeal but more work and bugs.</p>
        <div class="chips" style="margin-top:10px">${featChips}</div>
      </div>

      <div class="card">
        <h4>${os.released ? "🔧 Next build" : "🏗️ Build"}</h4>
        <div class="stat-line" style="margin:6px 0">
          <div class="lab"><span>Readiness</span><span>${Math.round(readiness)}% · ${Math.round(os.progress)}/${scope} work</span></div>
          <div class="bar progress"><i style="width:${readiness}%"></i></div>
        </div>
        <div class="row">
          <button class="btn btn-primary" data-act="work">💻 Write code (4h)</button>
          <button class="btn btn-good" data-act="release" ${canRelease ? "" : "disabled"}>
            🚀 ${os.released ? "Ship update v" + nextVersion(os) : "Release v1.0"}</button>
        </div>
        <p style="margin-top:6px">Your session adds ~${wp.toFixed(1)} work (scales with PC & coding).
          ${canRelease ? "<span class='good'>Ready to ship!</span>" : ""}</p>
      </div>

      <div class="card">
        <h4>🌍 Global OS market</h4>
        <table><thead><tr><th>Operating system</th><th>Share</th></tr></thead><tbody>${rivalRows}</tbody></table>
      </div>
    </div>`;

    // wiring
    body.querySelectorAll("[data-feat]").forEach((c) => {
      c.onclick = () => toggleFeature(c.dataset.feat, ctx);
    });
    const workBtn = body.querySelector('[data-act="work"]');
    if (workBtn) workBtn.onclick = () => {
      ctx.act({
        label: "Develop " + os.name, hours: 4, needs: { energy: -13, fun: -5, social: -3 }, skills: { coding: 1.5 },
        reqEnergy: 12,
        onApply: () => { os.progress += osWorkPoints(s, ctx); },
        toast: { title: "Dev session", body: `${os.name}: ${Math.round(ctx.sim.osReadiness(s))}% ready.` },
      });
    };
    const relBtn = body.querySelector('[data-act="release"]');
    if (relBtn) relBtn.onclick = () => release(ctx);
  },
};

function nextVersion(os) {
  return `1.${os.releaseCount}`;
}

function toggleFeature(id, ctx) {
  const s = ctx.state;
  const os = s.os;
  const def = FEATURES.find((f) => f.id === id);
  const idx = os.features.findIndex((x) => x.id === id);
  if (idx >= 0) os.features.splice(idx, 1);
  else os.features.push({ ...def });
  ctx.refresh();
}

async function renderStart(body, ctx) {
  const s = ctx.state;
  body.innerHTML = `<div class="app">
    <div class="card center" style="text-align:center">
      <div class="big-emoji">💿</div>
      <h2>Start an operating system</h2>
      <p>Design your own OS, build it feature by feature, ship it to the world and fight for market share against ${RIVAL_OS.map((r) => r.name).join(", ")}.</p>
      <div style="margin-top:14px"><button class="btn btn-primary" id="start-os">New OS project</button></div>
    </div>
  </div>`;
  body.querySelector("#start-os").onclick = async () => {
    const v = await ctx.modal({
      title: "New OS project", emoji: "💿", confirmLabel: "Create project",
      fields: [
        { key: "name", label: "OS name", placeholder: "e.g. NovaOS", max: 18 },
        { key: "kernel", label: "Kernel base", type: "select", value: "unix",
          options: KERNELS.map((k) => ({ value: k.id, label: `${k.name} — ${k.desc}` })) },
      ],
    });
    if (!v) return;
    const name = (v.name || "").trim() || "NovaOS";
    const kernel = KERNELS.find((k) => k.id === v.kernel) || KERNELS[1];
    s.os = {
      name, kernel: kernel.id, baseScope: kernel.baseScope, baseStability: kernel.baseStability,
      features: [{ ...FEATURES[0] }], // start with a GUI shell
      progress: 0, stability: 0, marketShare: 0, released: false, version: null, releaseCount: 0,
    };
    ctx.log(`Started OS project: ${name}`);
    ctx.toast("Project created", `${name} development has begun.`);
    ctx.refresh();
  };
}

function release(ctx) {
  const s = ctx.state;
  const os = s.os;
  if (ctx.sim.osReadiness(s) < 100) return;
  os.releaseCount++;
  os.version = `1.${os.releaseCount - 1}`;
  // stability is recomputed (bugs fixed) from current features + coding skill
  const complexity = os.features.reduce((a, f) => a + f.hit, 0);
  os.stability = clamp(os.baseStability + s.skills.coding * 0.35 - complexity + 12, 5, 100);
  if (!os.released) { os.released = true; os.marketShare = 0.0015; }
  else { os.marketShare = clamp(os.marketShare + 0.004, 0, 0.6); } // launch buzz
  os.progress = 0; // begin the next development cycle
  s.stats.osReleases++;
  s.skills.coding = clamp(s.skills.coding + 2, 0, 100);
  if (s.company) s.company.reputation = clamp(s.company.reputation + 5, 0, 100);
  ctx.log(`Released ${os.name} ${os.version} (quality ${Math.round(ctx.sim.osQuality(s))})`);
  ctx.toast("🚀 OS released!", `${os.name} ${os.version} is live. Quality ${Math.round(ctx.sim.osQuality(s))}, stability ${Math.round(os.stability)}.`, "good");
  ctx.refresh();
}
