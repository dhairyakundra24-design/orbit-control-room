# Orbit

**An open-source developer control room for your services** — health, deploys, and live logs in one dense, keyboard-first interface.

[![MIT License](https://img.shields.io/badge/license-MIT-35e0c2.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6.svg)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646cff.svg)](https://vite.dev)

![Orbit overview](docs/screenshot.png)

Orbit is a complete, working front-end with a realistic mock backend, so you can
clone it, run it, and click through every interaction immediately. No API keys,
no database, no sign-up. When you're ready, swap the data layer in `src/lib/`
for your own service catalog and log stream.

---

## Table of contents

- [What it is](#what-it-is)
- [Features](#features)
- [Screenshots](#screenshots)
- [Download & install](#download--install)
- [Run it on your phone](#run-it-on-your-phone)
- [How to use it](#how-to-use-it)
- [How it works](#how-it-works)
- [Project files](#project-files)
- [Connecting real data](#connecting-real-data)
- [Deploying](#deploying)
- [Customizing](#customizing)
- [Scripts](#scripts)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## What it is

Orbit is an open-source **developer dashboard / control room** built with React,
TypeScript, and Vite. It gives you the screens a small platform team checks every
day:

- Which services are healthy?
- What changed recently?
- What are the logs saying right now?
- Did that deploy go live?

The project is deliberately **dependency-light**: React is the only runtime
dependency. There is no component library, no CSS framework, and no charting
library. Every icon, sparkline, chart, dialog, and toast is hand-built with plain
SVG and CSS. That makes it a useful reference if you want to see how a real
dashboard is assembled without hiding the details behind abstractions.

This repository contains **all of the source code** used to build the UI — every
component, page, style, data generator, config file, and CI workflow. Nothing is
compiled from a private source or omitted.

---

## Features

- **Overview dashboard** — requests, p95 latency, error rate, and uptime with
  sparklines and 1h / 24h / 7d time ranges.
- **Service catalog** — sortable, searchable, health-filtered table with CPU
  saturation bars and per-service traffic trends.
- **Service detail drawer** — uptime, latency, error rate, CPU, endpoint,
  traffic chart, recent deploys, restart and log actions.
- **Live log tail** — simulated streaming logs with pause/resume, level filters
  (info / warn / error / debug), service filter, text search, follow mode, and
  "jump to latest".
- **Deployments** — build statuses, commit hashes, authors, durations, rollback
  actions, and a simulated deploy that moves from `building` to `live`.
- **Command palette** — `⌘K` / `Ctrl K` (or `/`) to jump to pages and services,
  toggle the theme, or copy workspace details. Full arrow-key support.
- **Dark & light themes** — CSS-token driven, persisted to `localStorage`, and
  applied before first paint so there is no flash.
- **Responsive** — desktop sidebar collapses to an icon rail; on phones the nav
  becomes an off-canvas drawer.
- **Installable on your phone (PWA)** — add Orbit to your home screen on Android
  or iPhone, with its own icon, standalone full-screen mode, and an offline app
  shell.
- **Accessible** — focus-visible rings, skip link, dialog/combobox semantics,
  `aria-sort` on sortable columns, status messages, reduced-motion support.
- **Open-source ready** — MIT license, contributing guide, CI, and a GitHub
  Pages deployment workflow.

---

## Screenshots

| Dark theme | Light theme |
| --- | --- |
| ![Orbit in dark mode](docs/screenshot.png) | ![Orbit in light mode](docs/screenshot-light.png) |

| Command palette (`⌘K`) | Phone layout |
| --- | --- |
| ![Command palette](docs/screenshot-palette.png) | ![Orbit on mobile](docs/screenshot-mobile.png) |

---

## Download & install

### Requirements

- **Node.js 22 or newer** (Node 20.19+ also works)
- **npm** (bundled with Node) — or pnpm/yarn if you prefer
- A terminal

### Option A — Download the ZIP (no Git required)

1. Open this repository on GitHub.
2. Click the green **Code** button → **Download ZIP**.
3. Unzip it and open a terminal in the extracted folder.
4. Continue with [Install & run](#install--run).

### Option B — Clone with Git

```bash
git clone https://github.com/dhairyakundra24-design/orbit-control-room.git
cd orbit-control-room
```

The URL above is also available from the green **Code** button on GitHub.

### Install & run

```bash
npm install
npm run dev
```

Open **http://localhost:5173** in your browser. The dev server supports hot
module replacement, so edits to components and styles appear instantly.

### Production build

```bash
npm run build     # type-check + bundle into dist/
npm run preview   # serve the production build at http://localhost:4173
```

The generated `dist/` folder is a fully static site that can be hosted anywhere.

---

## Run it on your phone

### Download / install Orbit on your phone

**Live app link:** https://dhairyakundra24-design.github.io/orbit-control-room/

Orbit is a **PWA** (installable web app), so you can put it on your home screen
like a native app — no app store needed:

- **Android (Chrome):** open the link above → tap the **⋮** menu → **Install app**
  (or tap the download icon in Orbit's top bar → **Install app**).
- **iPhone / iPad (Safari):** open the link above → tap **Share** → **Add to Home Screen**.
  The download icon in Orbit's top bar shows these steps on iOS.

Once installed it opens full-screen with the Orbit icon and works offline for
revisits (the app shell is cached by `public/sw.js`).

**Download the source code as a ZIP:**
https://github.com/dhairyakundra24-design/orbit-control-room/archive/refs/heads/main.zip
(or on GitHub: **Code → Download ZIP**).

### Same Wi-Fi network (local network)

Vite only listens on `localhost` by default, so a phone cannot connect until you
expose it on your network:

```bash
npm run dev -- --host 0.0.0.0
```

Then find your computer's LAN IP:

| OS | Command |
| --- | --- |
| macOS | `ipconfig getifaddr en0` |
| Linux | `hostname -I` or `ip addr` |
| Windows | `ipconfig` (look for IPv4 Address) |

Open `http://<LAN-IP>:5173` on your phone, for example
`http://192.168.1.42:5173`. Both devices must be on the same Wi-Fi and your
firewall must allow port 5173.

> **Note:** If Orbit is running inside a container, VM, or remote sandbox, the
> "LAN IP" above is internal and your phone cannot reach it. Use a tunnel or the
> deployed URL instead (next section).

### From anywhere (tunnel or deployment)

- **Tunnel** (quick, temporary):

  ```bash
  npx localtunnel --port 5173
  # or: cloudflared tunnel --url http://localhost:5173
  # or: ngrok http 5173
  ```

  Open the public URL from your phone.

- **Deploy it** (permanent): see [Deploying](#deploying). A GitHub Pages,
  Netlify, or Vercel URL works on any device.

> **HTTPS caveat:** the copy-to-clipboard buttons use the modern Clipboard API,
> which browsers only allow on HTTPS or `localhost`. Over a plain-HTTP LAN
> address the app still works, but copying may fall back to failing. Use a
> tunnel/deployment with HTTPS if you need clipboard actions.

---

## How to use it

Orbit opens on the **Overview**. Use the sidebar to move between sections.

### Overview

- Switch **1h / 24h / 7d** to change the metric range.
- The red banner announces the active incident; **Investigate** opens the
  affected service, and the × dismisses the banner.
- Click any row in the **Services** table to open its detail drawer.
- **Live logs** at the bottom stream new events every ~1.4 seconds. Pause,
  filter by level, search, or clear them.

### Services

- Use the search box to filter by name, description, owner, or region.
- Health tabs filter **All / Healthy / Degraded / Down**.
- Click a column header (Service, Status, p95, Errors, CPU) to sort; click again
  to reverse.
- Click a row → drawer with uptime, latency, traffic chart, endpoint, deploy
  history, and **Restart** / **View logs** actions.

### Deployments

- Filter by **Live / Building / Failed / Rolled back**.
- **Deploy api-gateway** adds a new build in `building` state and flips it to
  `live` after a few seconds.
- A failed deployment offers **Roll back**, which updates its state live.

### Live logs

- Pause/resume the stream; resume continues from the current buffer.
- Toggle level chips to include or hide info, warn, error, and debug lines.
- Pick a service from the dropdown, or type in the search box.
- Scroll up and Orbit stops auto-following; click **Jump to latest** to resume.
- The right rail summarizes level counts and the busiest services.

### Settings

- Pick the dark or light theme (also available from the top bar).
- Toggle preferences (live tail, compact rows, alerts, notifications, digest).
- Copy workspace fields; read the shortcut cheat sheet.

### Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `⌘K` / `Ctrl K` | Open or close the command palette |
| `/` | Open the command palette |
| `↑` `↓` | Move through palette results |
| `Home` / `End` | Jump to first/last palette result |
| `Enter` | Run the selected command |
| `Esc` | Close the palette, drawer, or mobile nav |

In the palette, type a page name, a service name, or actions such as `theme`,
`copy workspace`, or `install`.

---

## How it works

Orbit is a single-page React application with **no backend**. It uses in-memory
mock data and a small timer to imitate a live log stream.

```text
src/lib/data.ts ──► App.tsx (state) ──► pages/* ──► components/*
                          │
                          ├─ view: overview | services | deployments | logs | settings
                          ├─ theme: dark | light (localStorage)
                          ├─ paletteOpen, selectedService, sidebar state
                          └─ useLiveLogs() → appends a new log line every 1.4s
```

### Key implementation notes

- **State lives in `App.tsx`.** It owns the active view, theme, selected service,
  time range, and palette visibility. Pages receive data and callbacks as props,
  which keeps them easy to reuse with a real API.
- **Theming** is done with CSS custom properties in `src/index.css`. Applying
  `data-theme="dark|light"` to `<html>` swaps the token set. A tiny inline script
  in `index.html` sets the saved theme before React mounts, avoiding a flash.
- **Live logs** (`src/lib/useLiveLogs.ts`) seed ~44 realistic lines, then append
  one line every 1.4 seconds while `live` is true. The buffer is capped at 240
  lines, and log lines are generated from weighted per-service message pools.
- **Sparklines** (`Sparkline.tsx`) map numbers to SVG points and draw a smoothed
  cubic path plus a gradient area fill. No chart library is involved.
- **Command palette** builds a flat command list, filters it by a query across
  labels/keywords, groups results, and supports arrow/enter/escape keys with
  `role="listbox"` semantics.
- **Phone installation** uses `public/manifest.webmanifest`, PNG app icons, and
  `public/sw.js`. The service worker caches the app shell for offline revisits,
  and `useInstallPrompt.ts` handles both Chrome's `beforeinstallprompt` and
  Safari's manual "Add to Home Screen" flow.
- **Accessibility** details are intentional: the skip link, focus-visible ring,
  `aria-sort` on tables, `aria-pressed` on filters, `role="switch"` toggles,
  dialog focus handling in the drawer, and a `prefers-reduced-motion` block.

---

## Project files

Every file that makes up the app is listed here. Generated folders
(`node_modules/`, `dist/`) are ignored by Git.

### Root

| File | Purpose |
| --- | --- |
| `index.html` | HTML entry point, meta tags, theme bootstrap script |
| `package.json` | Dependencies and npm scripts |
| `package-lock.json` | Reproducible dependency lockfile |
| `vite.config.ts` | Vite + React plugin configuration |
| `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` | TypeScript project config (strict, bundler mode) |
| `.oxlintrc.json` | Oxlint configuration |
| `.gitignore` | Ignores dependencies, builds, logs, editor files |
| `README.md` | This document |
| `CONTRIBUTING.md` | Contribution workflow and guidelines |
| `LICENSE` | MIT license |
| `public/favicon.svg` | Vector favicon / Orbit mark |
| `public/manifest.webmanifest` | PWA app metadata (name, icons, standalone display) |
| `public/sw.js` | Service worker that caches the app shell for offline use |
| `public/icons/*.png` | Home-screen app icons (192, 512, maskable, Apple touch) |
| `docs/screenshot*.png` | Screenshots used in this README |

### GitHub automation

| File | Purpose |
| --- | --- |
| `.github/workflows/ci.yml` | Installs, lints, and builds on every push/PR |
| `.github/workflows/deploy-pages.yml` | Builds and deploys the app to GitHub Pages |

### Application shell

| File | Purpose |
| --- | --- |
| `src/main.tsx` | Mounts React, wraps the app in `ToastProvider` |
| `src/App.tsx` | App shell: view routing, theme, shortcuts, drawer/palette state |
| `src/index.css` | Design tokens (dark/light), layout, and all component styles |

### Pages

| File | Purpose |
| --- | --- |
| `src/pages/Overview.tsx` | Metric cards, incident banner, services preview, activity, logs |
| `src/pages/ServicesPage.tsx` | Full service catalog with search and health filters |
| `src/pages/DeploymentsPage.tsx` | Deployment feed, filters, deploy simulation, rollback |
| `src/pages/LogsPage.tsx` | Full-screen log tail plus signal/source summaries |
| `src/pages/SettingsPage.tsx` | Theme picker, preferences, workspace fields, shortcuts |

### Components

| File | Purpose |
| --- | --- |
| `src/components/Sidebar.tsx` | Brand, workspace card, navigation, palette hint, status |
| `src/components/Topbar.tsx` | Breadcrumbs, search trigger, status, theme, notifications, avatar |
| `src/components/CommandPalette.tsx` | `⌘K` command menu with filtering and keyboard navigation |
| `src/components/ServiceTable.tsx` | Sortable service table with status pills, CPU bars, sparklines |
| `src/components/ServiceDrawer.tsx` | Slide-over service details and actions |
| `src/components/LogConsole.tsx` | Streaming log viewer with filters, search, and follow mode |
| `src/components/ActivityFeed.tsx` | Workspace event timeline |
| `src/components/MetricCard.tsx` | KPI card with delta chip and sparkline |
| `src/components/Sparkline.tsx` | Dependency-free SVG sparkline / area chart |
| `src/components/StatusPill.tsx` | Healthy / Degraded / Down pill |
| `src/components/Toaster.tsx` | Toast provider and animated notifications |
| `src/components/Icon.tsx` | Inline SVG icon set (no icon dependency) |

### Library / logic

| File | Purpose |
| --- | --- |
| `src/lib/data.ts` | Demo services, deployments, activity, seeded RNG, log generator |
| `src/lib/navigation.ts` | View ids, titles, and sidebar navigation groups |
| `src/lib/theme.ts` | Read, apply, and persist the dark/light theme |
| `src/lib/useLiveLogs.ts` | Hook that seeds and streams the live log buffer |
| `src/lib/useInstallPrompt.ts` | PWA install prompt / iOS install guidance |
| `src/lib/toast.ts` | Toast context and `useToast` hook |
| `src/lib/format.ts` | Time, number, clamp, and clipboard helpers |

---

## Connecting real data

All demo content is isolated in `src/lib/` and the page callbacks, so you can
replace it without touching the presentation components.

1. **Services** — replace `SERVICES` in `src/lib/data.ts` (or fetch it in
   `App.tsx`) with your catalog. Keep the `Service` shape, or map your API
   response onto it.
2. **Deployments & activity** — replace `DEPLOYMENTS` and `ACTIVITY` in
   `src/lib/data.ts`, or lift them into hooks that call your API.
3. **Logs** — replace the timer in `src/lib/useLiveLogs.ts` with an SSE,
   WebSocket, or polling subscription. Feed the same `LogLine` objects into
   `LogConsole`.
4. **Actions** — the Restart, Deploy, Rollback, and copy buttons currently show
   toasts. Replace those handlers with real mutations.

The components accept plain props, so your real types can be adapted at the page
boundary rather than rewriting the UI.

---

## Deploying

### GitHub Pages (included workflow)

This repo ships with `.github/workflows/deploy-pages.yml`.

1. Push the repository to GitHub (see below).
2. Go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab).
4. Your app will be live at
   `https://<your-username>.github.io/<repository-name>/`.

The workflow builds with the correct base path for a project site. If you rename
the repository, the base updates automatically from the repository name. If you
deploy to a **user/organization site** (`<username>.github.io`), change the build
command to `npm run build` (without the `--base` flag).

### Netlify / Vercel / Cloudflare Pages

Use these settings:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node version | 22 |

No environment variables are required.

### Any static host

Run `npm run build` and upload the contents of `dist/`. Orbit has no server-side
requirements. Because it doesn't use a URL router, it also works when hosted in a
subdirectory (adjust `base` in `vite.config.ts` if your host needs it).

---

## Customizing

- **Colors and spacing** — edit the CSS variables at the top of `src/index.css`.
  Dark and light themes share the same token names, so one change updates both.
- **Branding** — update the wordmark in `src/components/Sidebar.tsx`, the page
  title in `index.html`, and `public/favicon.svg`.
- **Data** — see [Connecting real data](#connecting-real-data).
- **Navigation** — edit `src/lib/navigation.ts` to add, remove, or rename views.
- **Log content** — edit the per-service message pools in `src/lib/data.ts`.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server (port 5173) |
| `npm run dev -- --host` | Expose the dev server on your LAN (for phones) |
| `npm run build` | Type-check with `tsc -b` and bundle to `dist/` |
| `npm run preview` | Preview the production build (port 4173) |
| `npm run lint` | Run Oxlint |

---

## Troubleshooting

- **`npm install` fails** — check that Node is 22+ (`node -v`) and that you're in
  the project folder (the one containing `package.json`).
- **Port 5173 is busy** — run `npm run dev -- --port 5174` and open that port.
- **Phone can't connect** — start with `--host 0.0.0.0`, verify both devices are
  on the same network, allow the port in your firewall, and use the computer's
  LAN IP (not `localhost`).
- **Copy buttons don't work** — the Clipboard API requires HTTPS or `localhost`.
  Use a tunnel or the deployed site.
- **Theme resets** — the theme is stored in `localStorage` per browser. Clearing
  site data resets it to your system preference.
- **No data changes** — Orbit is a demo with in-memory data; edits reset on
  refresh. Connect a real API (see above) for persistence.

---

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, then:

```bash
npm install
npm run lint
npm run build
```

Please keep the project dependency-light (React only for runtime UI) and include
screenshots for visual changes.

---

## License

Released under the [MIT License](LICENSE). You can use, modify, and distribute
it, including commercially, with attribution.
