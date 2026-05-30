# 🖥️ World Life Simulator

A full **life simulator** that runs inside a simulated desktop operating system, **WorldOS**.
Boot your PC, sign in, manage your character's life, found a tech company, and **build and ship your own operating systems** to compete for the world market.

> Pure HTML/CSS/JavaScript — no build step, no dependencies. Just open it in a browser.

![WorldOS desktop](docs/screenshot-desktop.png)

## ✨ Features

- **Realistic boot + login** — a WorldOS boot sequence and a real account/password sign-in screen. Your save is protected by the password you set.
- **Life simulation** — manage six needs (energy, hunger, hygiene, fun, social, health) through dozens of daily actions (sleep, cook, shower, work out, socialize, study…). Neglect them and your health collapses.
- **Time & economy** — every action consumes hours; days advance, rent is charged, payroll is paid and revenue lands. Watch the taskbar clock and your bank balance.
- **Skills that matter** — grow Coding, Business, Design and Marketing. Higher skills mean better products and operating systems.
- **TechVenture (your company)** — found a startup, build & ship products (Mobile Apps, SaaS, Games, AI Tools), hire a team (devs, designers, marketers) for passive R&D, and run marketing campaigns for recurring revenue.
- **OS Studio (the headline)** — design your own operating system: pick a kernel base, toggle features (GUI, Multitasking, Security, App Store, AI Assistant…), write code to build it, then **release versions** and ship updates. Quality and stability drive your **market share** against incumbents (Windoors, macORB, Linuux).
- **Win & lose conditions** — go bankrupt or burn out and it's game over. Build a tech empire worth **$10M** to win as a **Tech Titan**.
- **Save anywhere** — progress is stored locally in your browser; sign out and resume later.

## 🎮 How to play

1. Open the game (see below). Wait for WorldOS to boot.
2. **Create an account** — pick a name and password.
3. On the desktop, open apps from the **desktop icons**, the **Start menu** (⊞) or the **taskbar**:
   - **This PC** — overview + "pass time" controls.
   - **Life** — keep your needs topped up and study to grow skills.
   - **TechVenture** — found a company and ship products.
   - **OS Studio** — build and release your operating system.
   - **Bank** — finances, daily cashflow and activity log.
   - **Store** — upgrade your hardware (faster dev) and housing.
4. Balance your **needs** against **work**. Spend time wisely — every hour counts.
5. Grow income → buy a faster PC → ship a better OS → capture market share → become a **Tech Titan**.

## 🚀 Run locally

The game uses native ES modules, so it must be served over HTTP (opening `index.html` via `file://` will be blocked by the browser).

```bash
# Python 3
python -m http.server 8080
# then open http://localhost:8080
```

Any static file server works (e.g. `npx serve`, `php -S localhost:8080`, VS Code Live Server).

## 🗂️ Project structure

```
index.html            # boot / login / desktop shell markup
styles/main.css       # WorldOS theme + all UI styling
src/
  main.js             # boot animation, login & account flow
  state.js            # game state, save/load, constants, helpers
  sim.js              # economy + needs simulation and daily tick
  ui.js               # tiny HTML render helpers
  wm.js               # window manager: windows, taskbar, start menu, toasts, modals
  game.js             # orchestrator: action/time engine, game-over
  apps/
    dashboard.js      # "This PC" overview
    life.js           # needs + daily life actions
    business.js       # TechVenture company management
    osdev.js          # OS Studio
    bank.js           # finances
    store.js          # hardware & housing upgrades
```

## 📦 Tech

Vanilla JavaScript (ES modules), HTML and CSS. No frameworks, no dependencies, no build.
