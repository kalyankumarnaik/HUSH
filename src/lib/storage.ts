import { createSeedWorkspace } from "@/lib/seedData";
import type { AuthUser, HushWorkspaceState } from "@/types/hush";

const IDB_NAME = "hush-local-first";
const IDB_STORE = "workspace";

function lsKeyFor(userId: string): string {
  return `hush.workspace.v1.${userId}`;
}

function idbKeyFor(userId: string): string {
  return `active-state-${userId}`;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readFromIdb(userId: string): Promise<HushWorkspaceState | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(idbKeyFor(userId));
      req.onsuccess = () => resolve((req.result as HushWorkspaceState) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeToIdb(state: HushWorkspaceState): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      const store = tx.objectStore(IDB_STORE);
      store.put(state, idbKeyFor(state.currentUserId));
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function loadWorkspaceSync(authUser?: AuthUser | null): HushWorkspaceState {
  const userId = authUser?.id ?? "user-you";
  if (typeof window === "undefined") {
    return createSeedWorkspace(authUser);
  }
  try {
    const raw = window.localStorage.getItem(lsKeyFor(userId));
    if (raw) {
      const parsed = JSON.parse(raw) as HushWorkspaceState;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.conversations)) {
        return parsed;
      }
    }
  } catch {
    // Fall through to seed
  }
  const seeded = createSeedWorkspace(authUser);
  try {
    window.localStorage.setItem(lsKeyFor(userId), JSON.stringify(seeded));
  } catch {
    // Ignore quota errors
  }
  return seeded;
}

export async function hydrateWorkspaceAsync(
  authUser?: AuthUser | null
): Promise<HushWorkspaceState> {
  const userId = authUser?.id ?? "user-you";
  const fromIdb = await readFromIdb(userId);
  if (fromIdb && fromIdb.version === 1 && Array.isArray(fromIdb.conversations)) {
    try {
      window.localStorage.setItem(lsKeyFor(userId), JSON.stringify(fromIdb));
    } catch {
      // Ignore
    }
    return fromIdb;
  }
  const synced = loadWorkspaceSync(authUser);
  await writeToIdb(synced);
  return synced;
}

export function persistWorkspace(state: HushWorkspaceState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      lsKeyFor(state.currentUserId),
      JSON.stringify(state)
    );
  } catch {
    // Ignore quota errors
  }
  void writeToIdb(state);
}

export async function resetWorkspaceStorage(
  authUser?: AuthUser | null
): Promise<HushWorkspaceState> {
  const fresh = createSeedWorkspace(authUser);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        lsKeyFor(fresh.currentUserId),
        JSON.stringify(fresh)
      );
    } catch {
      // Ignore
    }
    await writeToIdb(fresh);
  }
  return fresh;
}
