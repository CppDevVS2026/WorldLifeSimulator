// ============================================================
// Window manager: desktop icons, draggable windows, taskbar,
// start menu, toast notifications and modal dialogs.
// ============================================================

const els = {
  desktop: () => document.getElementById("desktop"),
  icons: () => document.getElementById("desktop-icons"),
  windows: () => document.getElementById("windows"),
  taskbarApps: () => document.getElementById("taskbar-apps"),
  startBtn: () => document.getElementById("start-btn"),
  startMenu: () => document.getElementById("start-menu"),
  toasts: () => document.getElementById("toasts"),
  modalRoot: () => document.getElementById("modal-root"),
};

let APPS = [];           // [{id, name, emoji, render(body, ctx), desktop, onClose}]
let CTX = null;          // shared context passed to app render()
const open = new Map();  // id -> {win, body, app}
let zCounter = 100;
let cascade = 0;

export function initWM(apps, ctx) {
  APPS = apps;
  CTX = ctx;
  renderDesktopIcons();
  renderStartMenu();

  els.startBtn().onclick = (e) => {
    e.stopPropagation();
    els.startMenu().classList.toggle("hidden");
  };
  document.addEventListener("click", (e) => {
    const sm = els.startMenu();
    if (!sm.classList.contains("hidden") && !sm.contains(e.target) && e.target !== els.startBtn()) {
      sm.classList.add("hidden");
    }
  });
}

function renderDesktopIcons() {
  const c = els.icons();
  c.innerHTML = "";
  APPS.filter((a) => a.desktop !== false).forEach((a) => {
    const d = document.createElement("div");
    d.className = "dicon";
    d.innerHTML = `<div class="emoji">${a.emoji}</div><div class="label">${a.name}</div>`;
    d.ondblclick = () => openApp(a.id);
    d.onclick = (e) => { if (e.detail === 0) openApp(a.id); };
    c.appendChild(d);
  });
}

function renderStartMenu() {
  const sm = els.startMenu();
  sm.innerHTML = `<h3>All apps</h3><div class="start-grid"></div>
    <div class="start-foot">
      <button class="btn btn-ghost btn-sm" id="sm-save">💾 Save</button>
      <button class="btn btn-ghost btn-sm" id="sm-lock">🔒 Sign out</button>
    </div>`;
  const grid = sm.querySelector(".start-grid");
  APPS.forEach((a) => {
    const it = document.createElement("div");
    it.className = "start-item";
    it.innerHTML = `<div class="emoji">${a.emoji}</div><div>${a.name}</div>`;
    it.onclick = () => { openApp(a.id); sm.classList.add("hidden"); };
    grid.appendChild(it);
  });
  sm.querySelector("#sm-save").onclick = () => { CTX.save(); toast("Saved", "Your progress is stored locally.", "good"); sm.classList.add("hidden"); };
  sm.querySelector("#sm-lock").onclick = () => { CTX.signOut(); sm.classList.add("hidden"); };
}

export function openApp(id) {
  const app = APPS.find((a) => a.id === id);
  if (!app) return;
  if (open.has(id)) { focusWindow(id); return; }

  const win = document.createElement("div");
  win.className = "window";
  const w = app.width || 560;
  const h = app.height || 460;
  const left = 80 + (cascade % 6) * 34;
  const top = 40 + (cascade % 6) * 30;
  cascade++;
  win.style.width = w + "px";
  win.style.height = h + "px";
  win.style.left = left + "px";
  win.style.top = top + "px";
  win.style.zIndex = ++zCounter;

  win.innerHTML = `
    <div class="win-title">
      <span class="wt-emoji">${app.emoji}</span>
      <span class="wt-name">${app.name}</span>
      <div class="win-ctrls">
        <button class="wc-min" title="Minimize">—</button>
        <button class="wc-max" title="Maximize">▢</button>
        <button class="wc-close" title="Close">✕</button>
      </div>
    </div>
    <div class="win-body"></div>`;
  els.windows().appendChild(win);

  const body = win.querySelector(".win-body");
  const rec = { win, body, app };
  open.set(id, rec);

  win.addEventListener("mousedown", () => focusWindow(id), true);
  win.querySelector(".wc-close").onclick = (e) => { e.stopPropagation(); closeApp(id); };
  win.querySelector(".wc-min").onclick = (e) => { e.stopPropagation(); minimize(id); };
  win.querySelector(".wc-max").onclick = (e) => { e.stopPropagation(); toggleMax(id); };
  makeDraggable(win, win.querySelector(".win-title"));

  renderApp(id);
  refreshTaskbar();
  focusWindow(id);
}

function renderApp(id) {
  const rec = open.get(id);
  if (!rec) return;
  // preserve scroll position across re-renders
  const scroll = rec.body.scrollTop;
  rec.app.render(rec.body, CTX);
  rec.body.scrollTop = scroll;
}

export function refreshOpenWindows() {
  for (const id of open.keys()) renderApp(id);
  refreshTaskbar();
}

export function closeApp(id) {
  const rec = open.get(id);
  if (!rec) return;
  if (rec.app.onClose) rec.app.onClose();
  rec.win.remove();
  open.delete(id);
  refreshTaskbar();
}

function minimize(id) {
  const rec = open.get(id);
  if (!rec) return;
  rec.win.classList.toggle("hidden");
  refreshTaskbar();
}

function toggleMax(id) {
  const rec = open.get(id);
  if (!rec) return;
  const win = rec.win;
  if (win.classList.contains("maximized")) {
    win.classList.remove("maximized");
    Object.assign(win.style, win._restore || {});
  } else {
    win._restore = { left: win.style.left, top: win.style.top, width: win.style.width, height: win.style.height };
    win.classList.add("maximized");
    Object.assign(win.style, { left: "0px", top: "0px", width: "100%", height: "calc(100% - 48px)" });
  }
}

function focusWindow(id) {
  const rec = open.get(id);
  if (!rec) return;
  if (rec.win.classList.contains("hidden")) rec.win.classList.remove("hidden");
  rec.win.style.zIndex = ++zCounter;
  refreshTaskbar();
}

function refreshTaskbar() {
  const tb = els.taskbarApps();
  tb.innerHTML = "";
  let topId = null, topZ = -1;
  for (const [id, rec] of open) {
    if (!rec.win.classList.contains("hidden")) {
      const z = parseInt(rec.win.style.zIndex || "0", 10);
      if (z > topZ) { topZ = z; topId = id; }
    }
  }
  for (const [id, rec] of open) {
    const b = document.createElement("button");
    b.className = "tb-app" + (id === topId ? " active" : "");
    b.innerHTML = `<span>${rec.app.emoji}</span><span>${rec.app.name}</span>`;
    b.onclick = () => {
      const hidden = rec.win.classList.contains("hidden");
      if (!hidden && id === topId) minimize(id);
      else focusWindow(id);
    };
    tb.appendChild(b);
  }
}

function makeDraggable(win, handle) {
  let sx, sy, ox, oy, dragging = false;
  handle.addEventListener("mousedown", (e) => {
    if (e.target.closest(".win-ctrls")) return;
    if (win.classList.contains("maximized")) return;
    dragging = true;
    sx = e.clientX; sy = e.clientY;
    ox = win.offsetLeft; oy = win.offsetTop;
    handle.style.cursor = "grabbing";
    e.preventDefault();
  });
  document.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    let nl = ox + (e.clientX - sx);
    let nt = oy + (e.clientY - sy);
    nl = Math.max(-win.offsetWidth + 80, Math.min(window.innerWidth - 60, nl));
    nt = Math.max(0, Math.min(window.innerHeight - 90, nt));
    win.style.left = nl + "px";
    win.style.top = nt + "px";
  });
  document.addEventListener("mouseup", () => { dragging = false; handle.style.cursor = "grab"; });
}

// ---------------- Toasts ----------------
export function toast(title, body = "", kind = "") {
  const t = document.createElement("div");
  t.className = "toast " + kind;
  t.innerHTML = `<div class="t-title">${title}</div>${body ? `<div class="t-body">${body}</div>` : ""}`;
  els.toasts().appendChild(t);
  setTimeout(() => {
    t.style.transition = "opacity .3s ease, transform .3s ease";
    t.style.opacity = "0";
    t.style.transform = "translateX(40px)";
    setTimeout(() => t.remove(), 320);
  }, 3600);
}

// ---------------- Modal dialogs ----------------
// modal({title, emoji, bodyHTML, fields:[{key,label,type,placeholder,value,options}], confirm, cancel})
// resolves with values object, or null if cancelled.
export function modal(opts) {
  return new Promise((resolve) => {
    const root = els.modalRoot();
    root.classList.remove("hidden");
    const fields = opts.fields || [];
    root.innerHTML = `
      <div class="modal ${opts.center ? "center" : ""}">
        ${opts.emoji ? `<div class="big-emoji">${opts.emoji}</div>` : ""}
        <h2>${opts.title || ""}</h2>
        ${opts.bodyHTML || (opts.message ? `<p>${opts.message}</p>` : "")}
        <div class="modal-fields"></div>
        <div class="modal-actions">
          ${opts.cancel === false ? "" : `<button class="btn btn-ghost" data-act="cancel">${opts.cancelLabel || "Cancel"}</button>`}
          <button class="btn btn-primary" data-act="ok">${opts.confirmLabel || "OK"}</button>
        </div>
      </div>`;
    const fc = root.querySelector(".modal-fields");
    fields.forEach((f) => {
      const wrap = document.createElement("label");
      wrap.style.cssText = "display:flex;flex-direction:column;gap:5px;margin-top:10px;font-size:12px;color:var(--muted)";
      let input;
      if (f.type === "select") {
        input = document.createElement("select");
        (f.options || []).forEach((o) => {
          const op = document.createElement("option");
          op.value = o.value; op.textContent = o.label;
          if (String(o.value) === String(f.value)) op.selected = true;
          input.appendChild(op);
        });
      } else {
        input = document.createElement("input");
        input.type = f.type || "text";
        if (f.placeholder) input.placeholder = f.placeholder;
        if (f.value != null) input.value = f.value;
        if (f.max) input.maxLength = f.max;
      }
      input.dataset.key = f.key;
      wrap.append(document.createTextNode(f.label || ""), input);
      fc.appendChild(wrap);
    });

    const close = (result) => {
      root.classList.add("hidden");
      root.innerHTML = "";
      resolve(result);
    };
    root.querySelector('[data-act="ok"]').onclick = () => {
      const values = {};
      fc.querySelectorAll("[data-key]").forEach((i) => (values[i.dataset.key] = i.value));
      close(values);
    };
    const cancelBtn = root.querySelector('[data-act="cancel"]');
    if (cancelBtn) cancelBtn.onclick = () => close(null);
    const first = fc.querySelector("input, select");
    if (first) first.focus();
  });
}

export function confirmModal(title, message, opts = {}) {
  return modal({ title, message, confirmLabel: opts.confirmLabel || "Confirm", cancelLabel: opts.cancelLabel || "Cancel", emoji: opts.emoji })
    .then((r) => r !== null);
}

export function closeAllWindows() {
  for (const id of [...open.keys()]) closeApp(id);
  cascade = 0;
}
