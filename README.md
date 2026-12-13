<div align="center">
  <img src="./public/hush-banner.png" alt="Hush — Speak freely. Stay focused." width="460" />
  <br />
  <h3>Calm, Privacy-First Messaging, Calls & Focus Workspace</h3>
  <p>Built with Next.js App Router, React 19, TypeScript, Tailwind CSS, Framer Motion, and Lucide Icons.</p>
  <p>
    <a href="https://github.com/kalyankumarnaik/HUSH/actions/workflows/ci.yml"><img src="https://github.com/kalyankumarnaik/HUSH/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <img src="https://img.shields.io/badge/TypeScript-5.x-2563EB?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Next.js-15-0F172A?logo=nextdotjs&logoColor=white" alt="Next.js" />
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-10B981" alt="MIT License" /></a>
  </p>
</div>

---

## Overview

**Hush** is a full-stack messaging platform designed around calm, WhatsApp-simple communication paired with async focus controls, granular per-chat privacy overrides, ephemeral rooms, voice/video/group calls, and custom chat backgrounds.

## Key Features

- **Real-World Accounts & Personal Profiles**
  - Sign up or sign in via `/api/auth/register` and `/api/auth/login` backed by salted `scrypt` password hashing and HMAC-SHA256 signed `HttpOnly` session cookies (`hush_session`).
  - Add personal details (phone, city/location, birthday, pronouns, occupation, status message, bio) and upload a **profile photo from your device**.
  - Search other registered Hush users by name, `@handle`, or email to start encrypted 1-on-1 chats.
- **Voice, Video & Group Calls (`/calls`)**
  - Dedicated [Calls page](src/app/calls/page.tsx) supporting **1-on-1 Voice Calls**, **HD Video Calls** (`getUserMedia` camera/mic with graceful fallback), and **Group Calls** with live participant tiles, active-speaker rings, screen-share toggle, mid-call invites, and recent call history.
- **Custom Chat Wallpapers from Device**
  - Upload any photo from your device (client-side resized for fast local persistence), adjust soft white tint and background blur, or pick curated Blue & White presets per chat or globally.
- **Async Focus & Calm Delivery**
  - **Focus Modes:** Switch between `Active`, `Quiet`, and `Stealth` (auto-sends silently).
  - **Silent Send (`BellOff`):** Deliver messages without notification alerts, tagged `"Silent"`.
  - **Schedule Send (`Clock`):** Queue messages for presets (`+15m`, `Tonight 8:00 PM`, `Tomorrow 9:00 AM`) or any custom date/time.
  - **Hush Digest:** Summarize unread messages into **Decisions Made**, **Action Items**, and **Shared Links**.
- **Inline Micro-Apps (`/poll`, `/split`, `/task`)**
  - Type `/` or click `+` in the composer to embed live multi-option **Polls**, **Expense Splits** with settle toggles, and **Shared Checklists**.
- **Ephemeral Hush Rooms & Granular Privacy**
  - Create self-destructing rooms (`1 hour`, `24 hours`, `7 days`) with live countdowns and automatic history wipe.
  - Toggle **Share Online Status**, **Typing Indicator**, and **Read Receipts** (red/green 2-dot indicators) independently per conversation, and inspect E2EE safety fingerprints.
- **Local-First Persistence & Real-Time Sync**
  - Workspace state persists per account across `localStorage` and `IndexedDB`, paired with `BroadcastChannel` cross-tab sync and Server-Sent Events (`/api/events`).

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Motion:** Tailwind CSS, Framer Motion, Lucide React
- **Storage & Auth:** `localStorage` + `IndexedDB` (client), JSON user store + Node `crypto` (`scrypt` + HMAC-SHA256) in `.hush-data/` (server)

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (tested on Node 24)
- **pnpm** (`npm install -g pnpm`)

### Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/kalyankumarnaik/HUSH.git
   cd HUSH
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Configure environment variables (optional for local dev):**
   ```bash
   cp .env.example .env.local
   ```
   > If `HUSH_AUTH_SECRET` is omitted locally, Hush automatically generates and persists a local secret in `.hush-data/auth.secret`.

4. **Start the development server:**
   ```bash
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Account

You can create a brand-new account on the **Create Account** tab, or click **Continue with Demo Account** using:
- **Email:** `kalyan@hush.app`
- **Password:** `hushdemo123`

---

## Available Scripts

| Script | Description |
| :--- | :--- |
| `pnpm dev` | Start Next.js development server |
| `pnpm build` | Create optimized production build |
| `pnpm start` | Serve production build |
| `pnpm test` | Run unit tests (`node --test tests/*.test.ts`) |
| `pnpm typecheck` | Run TypeScript compiler check (`tsc --noEmit`) |
| `pnpm lint` | Run Next.js ESLint check |

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Create a new user account & issue session cookie |
| `POST` | `/api/auth/login` | Authenticate with email/`@handle` + password |
| `POST` | `/api/auth/logout` | Clear active session cookie |
| `GET` | `/api/auth/session` | Fetch currently signed-in user profile |
| `PATCH` | `/api/profile` | Update personal details, avatar photo, or password |
| `GET` | `/api/users/search?q=` | Search registered users by name, `@handle`, or email |
| `GET` / `POST` | `/api/messages` | Sync encrypted message envelope metadata |
| `POST` | `/api/digest` | Generate structured Hush Digest summary |
| `GET` | `/api/events` | Server-Sent Events (SSE) realtime stream |
| `GET` | `/api/health` | Service health and cipher metadata |
| `GET` | `/api/ping` | Lightweight latency probe |
| `GET` | `/api/status` | Service readiness and feature availability |
| `GET` | `/api/version` | Application version, theme, and cipher suite |

---

## Documentation

- [Architecture Guide](./docs/ARCHITECTURE.md) — Layout, state, and local-first sync model
- [Privacy Model](./docs/PRIVACY_MODEL.md) — Focus modes, per-contact overrides, ephemeral rooms, and fingerprints
- [Shortcuts & Slash Commands](./docs/SHORTCUTS.md) — Keyboard shortcuts and `/poll`, `/split`, `/task` reference
- [Contributing Guide](./CONTRIBUTING.md) — Verification workflow and atomic PR conventions
- [Security Policy](./SECURITY.md) — Cryptography overview and vulnerability reporting

---

## Project Structure

```text
public/
  hush-banner.png          # Brand banner used on auth screen
  hush-icon.png            # Square emblem used in headers & favicon
  hush-logo.jpg            # Original brand logo artwork
src/
  app/
    api/                   # Auth, profile, user search, digest, SSE, and message routes
    calls/page.tsx         # Dedicated Voice, Video, and Group Calls route
    globals.css            # Global light Blue & White styles
    layout.tsx             # Root layout and HushProvider wrapper
    page.tsx               # Main chat workspace entry
  components/              # Modular UI (Sidebar, ChatWindow, MessageComposer, CallsView, etc.)
  context/HushContext.tsx  # Central workspace, auth, timer, call, and wallpaper state
  lib/                     # Crypto, storage, realtime, digest, auth, and seed helpers
  types/hush.ts            # TypeScript domain definitions
```

---

## License

Licensed under the [MIT License](./LICENSE).
