# Hush Architecture Overview

**Hush** ("Speak freely. Stay focused.") is built on Next.js App Router, React, TypeScript, Tailwind CSS, and Framer Motion with a calm Blue & White workspace layout.

## Layout & Modules

- **Left Sidebar (`src/components/Sidebar.tsx`)**: Navigation tabs, Focus Mode selector (`active`, `quiet_hours`, `stealth`), search bar, and conversation list with red/green read-dot indicators.
- **Active Chat Thread (`src/components/ChatWindow.tsx`, `src/components/MessageComposer.tsx`)**: End-to-end encrypted metadata badges, Silent Send (`BellOff`), scheduled send, collapsible sub-threads, voice messages, and inline `/poll`, `/split`, `/task` cards.
- **Right Context Drawer (`src/components/ContextVaultDrawer.tsx`)**: Per-contact privacy overrides and extracted Decisions, Tasks, Links, and Media.
- **Local-First Persistence & Sync (`src/lib/storage.ts`, `src/lib/realtime.ts`)**: `localStorage` persistence paired with `BroadcastChannel` multi-tab sync and `/api/events` SSE streaming.
