// ============================================================
// Small pure HTML helpers shared across apps.
// ============================================================

export function bar(kind, value, max = 100) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return `<div class="bar ${kind}"><i style="width:${pct}%"></i></div>`;
}

export function statLine(kind, label, value) {
  const v = Math.round(value);
  const cls = v < 25 ? "bad" : v < 50 ? "warn" : "";
  return `<div class="stat-line">
    <div class="lab"><span>${label}</span><span class="${cls}">${v}%</span></div>
    ${bar(kind, value)}
  </div>`;
}

export function kv(label, value, cls = "") {
  return `<div class="kv"><span>${label}</span><span class="${cls}">${value}</span></div>`;
}

// Renders an action button. def: {id, emoji, title, sub, disabled}
export function actionBtn(def) {
  return `<button class="action" data-action="${def.id}" ${def.disabled ? "disabled" : ""}>
    <span class="a-top">${def.emoji || ""} ${def.title}</span>
    <span class="a-sub">${def.sub || ""}</span>
  </button>`;
}
