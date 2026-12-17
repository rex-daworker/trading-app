<div align="center">

<img src="screenshots/logo.svg" alt="TradeFlow" width="72" height="72" />

# TradeFlow

**A real-time paper-trading web app — live market data, a simulated portfolio, and portfolio analytics.**

Built with React + TypeScript, Firebase, and TanStack Query.

_Reviewed by a senior engineer — 8.3/10 for code quality and architecture._

[![CI](https://github.com/rex-daworker/trading-app/actions/workflows/ci.yml/badge.svg)](https://github.com/rex-daworker/trading-app/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-Vercel-black?logo=vercel)](https://trading-app-rose-delta.vercel.app)
![Node](https://img.shields.io/badge/node-20.19%2B-339933?logo=node.js&logoColor=white)

</div>

---

## Overview

TradeFlow is a full-stack trading simulator demonstrating production-grade patterns: real-time data synchronization, atomic multi-document writes, containerized deployment, and automated CI/CD — built to mirror how a real fintech dashboard would be engineered, minus the real money.

A user tracks a live stock watchlist, "buys" and "sells" with a simulated cash balance, and sees their portfolio's performance — all against **real market prices**. No real money is involved; it's a portfolio project that demonstrates real-time data handling, authenticated multi-user state, a polished responsive UI, and a full DevOps pipeline from container to cluster.

The interface is a **terminal**: one dense, monospaced layout that every page shares, driven as much by the keyboard as by the mouse. It ships in a dark and a light theme, each with its own designed palette rather than one being an inversion of the other.

> **Note:** TradeFlow is desktop-first. Below 768px it switches to a single-column layout built for the phone rather than a squeezed desktop.

## Screenshots

| Dashboard — live watchlist              | Analytics — portfolio & allocation      |
| --------------------------------------- | --------------------------------------- |
| ![Dashboard](screenshots/dashboard.png) | ![Analytics](screenshots/analytics.png) |

**Live deployment (Vercel, Dec 2026)** — real-time quotes, EN/FI/SV language switcher, dark/light toggle, and Alerts / History / News navigation:

![TradeFlow live on Vercel](screenshots/dashboard-live.png)

## Features

- **Public landing page** — the product explains itself before you sign up, including an interactive order ticket that runs the app's own parser and validator, so the demo cannot drift from the real thing.
- **Accounts** — email/password sign-up with live password-strength feedback, confirm-password matching, and field-level validation shared with the rest of the app.
- **Live watchlist** — real-time quotes from Finnhub in a dense table, refreshed on an interval and timestamped in the status line.
- **Search & manage** — add or remove any symbol; each user's watchlist is persisted per-account in Firestore.
- **Candlestick charts** — daily candles for the selected symbol, from Alpha Vantage.
- **Paper trading** — start with a simulated balance, then buy/sell at live prices. Trades are written atomically and cost basis is tracked with a weighted average.
- **Portfolio analytics** — cash, holdings value, and total value (with count-up animations), a live profit/loss table, and an allocation donut with a value/percentage breakdown.
- **Positions heatmap** — a treemap where size is portfolio weight and colour is the day's move.
- **Price alerts** — set target prices on watched symbols and get notified when they're hit.
- **Company news** — latest headlines for the day's top movers.
- **Multi-currency** — view every figure in USD, EUR, GBP, or NGN using live exchange rates.
- **Profiles** — editable name, date of birth, address, and an avatar that defaults to "prefer not to say".
- **Keyboard-driven** — `Ctrl`/`Cmd`+`K` opens a command palette that parses typed orders (`buy NVDA 10`); `1`–`6` jump between pages; `j`/`k` walk the watchlist and `b`/`s` trade the row you land on; `?` lists every shortcut. Keys stand down while you are typing in a field.
- **CSV export** — download your trade history. Quoted per RFC 4180, dates in ISO, numbers unformatted so the columns stay numeric, and a UTF-8 BOM so Excel reads the Finnish and Swedish rows correctly.
- **Light, dark, or match the system** — two designed terminal palettes, both measured against WCAG AA, with a third option that follows the OS.
- **Responsive layout** — a compact single-column shell below 768px, with a session chart and a condensed watchlist.
- **Thoughtful UX** — toast notifications, confirm dialogs for destructive actions (including logout), and shimmer loading skeletons.
- **Full multi-language support** — every page and component in English, Finnish, and Swedish, selected from a dropdown, with 393 compile-time type-checked translation keys per language (a bad or missing key fails the build instead of surfacing at runtime).

## Tech stack

| Area                 | Technology                                |
| -------------------- | ----------------------------------------- |
| Framework            | React 19 + TypeScript (strict)            |
| Build tool           | Vite                                      |
| Server state         | TanStack Query (React Query) v5           |
| Styling              | Tailwind CSS v4                           |
| Charts               | Recharts                                  |
| Routing              | React Router v7                           |
| Auth & database      | Firebase Authentication + Cloud Firestore |
| Icons                | lucide-react                              |
| Market data          | Finnhub (quotes, search, company news)    |
| Historical prices    | Alpha Vantage (daily candles)             |
| Exchange rates       | open.er-api.com                           |
| Internationalization | react-i18next (English, Finnish, Swedish) |
| Testing              | Vitest + React Testing Library (137 tests) |
| Containerization     | Docker (multi-stage build, nginx)         |
| CI/CD                | GitHub Actions                            |
| Orchestration        | Kubernetes (`kind`)                       |
| Hosting              | Vercel                                    |

## Architecture

TradeFlow separates **server state** from **application state**:

- **Server state** (live quotes, news, FX rates) is fetched and cached with **TanStack Query** — automatic refetching, deduping, and stale handling.
- **Application state** (auth, profile, currency, watchlist, portfolio, theme, toasts, dialogs) is provided through composable **React context providers**.
- **Persistence** uses **Cloud Firestore** with real-time `onSnapshot` listeners, so the UI reacts the moment data changes. Buy/sell operations use a `writeBatch` so cash and holdings always update together.
- **Theming** is a set of `--tm-*` CSS custom properties defined once for each theme. Components never name a colour, so a page cannot be correct in one theme and wrong in the other — which is exactly the bug that shipped when the dashboard was left hardcoded.
- **Security rules** scope every document to its owner, so a signed-in user can only ever read and write their own portfolio, watchlist, and profile.

## DevOps & Deployment

```
 push / PR ──► GitHub Actions (lint · test · build) ──► merge to main ──► Vercel auto-deploy ──► live site
      └──────► Jenkins (self-hosted) ──► SonarQube gate ──► scans ──► package ──► Nexus
 Docker image (multi-stage, nginx) ──► kind cluster (2 replicas) for local Kubernetes
```

- **Containerized** — multi-stage Docker build (Node build stage, then `nginx:alpine`), with SPA routing in `nginx.conf`. Because Vite inlines `VITE_*` variables at build time, they are passed as Docker build args (see below).
- **CI (GitHub Actions)** — `.github/workflows/ci.yml` runs lint, tests and the production build on every push and pull request to `main`, injecting secrets from GitHub Secrets. Node 20, npm cache enabled.
- **CI/CD (Jenkins)** — the `Jenkinsfile` runs on a self-hosted Jenkins + SonarQube + Nexus stack: install → test → build → SonarQube analysis → quality gate → dependency audit → secret scan (Gitleaks) → vulnerability scan (Trivy) → package → publish the build artifact to Nexus. The audit and scan stages report findings without failing the build.
- **Kubernetes** — deployed locally via `kind`: a 2-replica Deployment behind a NodePort Service, reached through `kubectl port-forward`.
- **Live deployment** — hosted on Vercel (auto-deploys from `main`), with SPA routing configured via `vercel.json`.

## Getting started

### Prerequisites

- Node.js 20.19+ (or 22.12+) and npm — required by Vite 8; `.nvmrc` pins Node 20
- A Firebase project (Authentication + Firestore enabled)
- A free Finnhub API key

### Install & run

```bash
git clone https://github.com/rex-daworker/trading-app.git
cd trading-app
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

### Environment variables

Create a `.env.local` file in the project root (this file is git-ignored and must never be committed):

```bash
VITE_FINNHUB_KEY=your_finnhub_key
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_ALPHAVANTAGE_KEY=your_alphavantage_key   # daily candlestick charts (free tier: 25 calls/day)
```

### Firestore security rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /portfolios/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      match /holdings/{symbol} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
    match /profiles/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /watchlists/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Running with Docker

```bash
# Vite bakes VITE_* values in at build time, so pass them as build args.
# Without them the app builds fine but shows a blank page (auth/invalid-api-key).
set -a && source .env.local && set +a
docker build -t tradeflow \
  --build-arg VITE_FINNHUB_KEY \
  --build-arg VITE_FIREBASE_API_KEY \
  --build-arg VITE_FIREBASE_AUTH_DOMAIN \
  --build-arg VITE_FIREBASE_PROJECT_ID \
  --build-arg VITE_FIREBASE_APP_ID \
  --build-arg VITE_ALPHAVANTAGE_KEY .
docker run -p 8080:80 tradeflow
```

Or let Compose read `.env.local` for you: `docker compose --env-file .env.local up --build`.

### Running on Kubernetes (local `kind` cluster)

```bash
docker build -t tradeflow:latest .        # with the build args from the Docker section
kind create cluster --name tradeflow
kind load docker-image tradeflow:latest --name tradeflow
kubectl apply -f k8s/
kubectl port-forward service/tradeflow-service 8081:80
```

## Project structure

```
src/
├── api/            # Finnhub, Alpha Vantage and FX fetchers, with their response types
├── hooks/          # Data hooks (quotes, candles, news) + UI hooks (count-up, debounce, shortcuts)
├── context/        # Auth, Profile, Currency, Watchlist, Portfolio, Alerts, Theme, Palette, Toast, Confirm
├── components/
│   ├── shells/     # TerminalShell (desktop) and CompactShell (<768px)
│   ├── terminal/   # Panel, Table, Stat — the shared grammar every page is built from
│   ├── dash/       # Heatmap, sparkline, change and chart pieces
│   ├── controls/   # Language and theme selects
│   └── …           # Command palette, shortcut sheet, search, charts, skeletons
├── pages/
│   ├── dashboards/ # TerminalDashboard and CompactDashboard
│   └── …           # Landing, AuthPage, Analytics, Alerts, History, News, Settings, Account
├── i18n/           # Translation resources (en/fi/sv) and type-safe t() setup
├── lib/            # Firebase init + pure logic: portfolio maths, validation, CSV, keys, theme, treemap
├── test/           # Vitest setup
└── types/          # Shared TypeScript types
```

## Disclaimer

TradeFlow is a **paper-trading simulator built for education and portfolio purposes**. It uses live market data but involves no real money, brokerage, or transactions. Prices are provided by third-party APIs and may be delayed. Nothing here is financial advice.

## Roadmap

The original build plan — persisted transaction history, real historical price charts, and automated tests — is complete. Under consideration for later:

- Commodity price data (oil, gold, silver) via a dedicated provider; Finnhub's quote endpoint only reliably covers US-listed equities, not commodities or non-US exchanges.

---

<div align="center">
Built by <a href="https://github.com/rex-daworker">rex-daworker</a>
</div>
