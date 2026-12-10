import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { AuthUser } from "@/types/hush";

export const SESSION_COOKIE_NAME = "hush_session";
const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;

interface StoredUserRecord extends AuthUser {
  passwordHash: string;
}

interface UsersDatabase {
  users: StoredUserRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".hush-data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SECRET_FILE = path.join(DATA_DIR, "auth.secret");

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getAuthSecret(): string {
  if (process.env.HUSH_AUTH_SECRET) {
    return process.env.HUSH_AUTH_SECRET;
  }
  ensureDataDir();
  if (fs.existsSync(SECRET_FILE)) {
    const existing = fs.readFileSync(SECRET_FILE, "utf8").trim();
    if (existing.length >= 32) return existing;
  }
  const generated = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(SECRET_FILE, generated, "utf8");
  return generated;
}

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "HU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function generateKeyFingerprint(seed: string): string {
  const hex = crypto
    .createHash("sha256")
    .update(seed)
    .digest("hex")
    .toUpperCase()
    .slice(0, 16);
  return `${hex.slice(0, 4)} ${hex.slice(4, 8)} ${hex.slice(8, 12)} ${hex.slice(12, 16)}`;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hashHex] = stored.split(":");
  if (!salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function sanitizeUser(record: StoredUserRecord): AuthUser {
  const { passwordHash: _ignored, ...safe } = record;
  return safe;
}

function readDb(): UsersDatabase {
  ensureDataDir();
  if (!fs.existsSync(USERS_FILE)) {
    const seeded: UsersDatabase = {
      users: [
        {
          id: "user-you",
          name: "Kalyan Rao",
          handle: "@kalyan",
          email: "kalyan@hush.app",
          phone: "+1 (415) 555-0192",
          location: "San Francisco, CA",
          birthday: "1996-05-14",
          pronouns: "he/him",
          occupation: "Product Lead",
          bio: "Building calm, private tools for async teams.",
          statusMessage: "Speak freely. Stay focused.",
          avatarInitials: "KR",
          avatarColor: "#2563EB",
          publicKeyFingerprint: "7A91 E4B0 3C2D 8F11",
          createdAt: new Date("2026-01-15T09:00:00.000Z").toISOString(),
          passwordHash: hashPassword("hushdemo123"),
        },
      ],
    };
    fs.writeFileSync(USERS_FILE, JSON.stringify(seeded, null, 2), "utf8");
    return seeded;
  }

  try {
    const raw = fs.readFileSync(USERS_FILE, "utf8");
    const parsed = JSON.parse(raw) as UsersDatabase;
    if (Array.isArray(parsed.users)) {
      return parsed;
    }
  } catch {
    // Recover below
  }
  return { users: [] };
}

function writeDb(db: UsersDatabase): void {
  ensureDataDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(db, null, 2), "utf8");
}

export function signSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + SESSION_TTL_MS }),
    "utf8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { uid?: string; exp?: number };
    if (!parsed.uid || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed.uid;
  } catch {
    return null;
  }
}

export function getUserById(userId: string): AuthUser | null {
  const db = readDb();
  const found = db.users.find((u) => u.id === userId);
  return found ? sanitizeUser(found) : null;
}

export function searchRegisteredUsers(query: string, excludeUserId?: string): AuthUser[] {
  const q = query.trim().toLowerCase().replace(/^@+/, "");
  const db = readDb();
  return db.users
    .filter((u) => {
      if (excludeUserId && u.id === excludeUserId) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.handle.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    })
    .slice(0, 12)
    .map(sanitizeUser);
}

export function registerAccount(input: {
  name: string;
  handle: string;
  email: string;
  phone?: string;
  location?: string;
  birthday?: string;
  pronouns?: string;
  occupation?: string;
  bio?: string;
  password: string;
  avatarColor?: string;
  avatarImage?: string;
  statusMessage?: string;
}): { user?: AuthUser; error?: string; status?: number } {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const rawHandle = input.handle.trim().toLowerCase().replace(/^@+/, "");
  const handle = `@${rawHandle}`;

  if (name.length < 2) {
    return { error: "Please enter your full name (at least 2 characters).", status: 400 };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address.", status: 400 };
  }
  if (!/^[a-z0-9_]{3,20}$/.test(rawHandle)) {
    return {
      error: "Handle must be 3–20 characters using letters, numbers, or underscores.",
      status: 400,
    };
  }
  if (input.password.length < 8) {
    return { error: "Password must be at least 8 characters long.", status: 400 };
  }

  const db = readDb();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    return { error: "An account with this email already exists.", status: 409 };
  }
  if (db.users.some((u) => u.handle.toLowerCase() === handle)) {
    return { error: "That @handle is already taken.", status: 409 };
  }

  const id = `user-${crypto.randomUUID().slice(0, 8)}`;
  const createdAt = new Date().toISOString();
  const newRecord: StoredUserRecord = {
    id,
    name,
    handle,
    email,
    phone: input.phone?.trim() || undefined,
    location: input.location?.trim() || undefined,
    birthday: input.birthday?.trim() || undefined,
    pronouns: input.pronouns?.trim() || undefined,
    occupation: input.occupation?.trim() || undefined,
    bio: input.bio?.trim() || "Joined Hush",
    statusMessage: input.statusMessage?.trim() || "Available • Speak freely.",
    avatarInitials: computeInitials(name),
    avatarColor: input.avatarColor || "#2563EB",
    avatarImage: input.avatarImage || undefined,
    publicKeyFingerprint: generateKeyFingerprint(`${id}:${email}:${createdAt}`),
    createdAt,
    passwordHash: hashPassword(input.password),
  };

  db.users.push(newRecord);
  writeDb(db);
  return { user: sanitizeUser(newRecord) };
}

export function authenticateAccount(input: {
  identifier: string;
  password: string;
}): { user?: AuthUser; error?: string; status?: number } {
  const identifier = input.identifier.trim().toLowerCase();
  if (!identifier || !input.password) {
    return { error: "Email/handle and password are required.", status: 400 };
  }

  const db = readDb();
  const normalizedHandle = identifier.startsWith("@") ? identifier : `@${identifier}`;
  const found = db.users.find(
    (u) =>
      u.email.toLowerCase() === identifier ||
      u.handle.toLowerCase() === normalizedHandle
  );

  if (!found || !verifyPassword(input.password, found.passwordHash)) {
    return { error: "Invalid email/handle or password.", status: 401 };
  }

  return { user: sanitizeUser(found) };
}

export function updateAccountProfile(
  userId: string,
  patch: {
    name?: string;
    handle?: string;
    phone?: string;
    location?: string;
    birthday?: string;
    pronouns?: string;
    occupation?: string;
    bio?: string;
    statusMessage?: string;
    avatarColor?: string;
    avatarImage?: string;
    currentPassword?: string;
    newPassword?: string;
  }
): { user?: AuthUser; error?: string; status?: number } {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { error: "Account not found.", status: 404 };
  }

  const current = db.users[idx];
  const nextName = patch.name !== undefined ? patch.name.trim() : current.name;
  if (nextName.length < 2) {
    return { error: "Display name must be at least 2 characters.", status: 400 };
  }

  let nextHandle = current.handle;
  if (patch.handle !== undefined) {
    const rawHandle = patch.handle.trim().toLowerCase().replace(/^@+/, "");
    if (!/^[a-z0-9_]{3,20}$/.test(rawHandle)) {
      return {
        error: "Handle must be 3–20 characters (letters, numbers, underscores).",
        status: 400,
      };
    }
    nextHandle = `@${rawHandle}`;
    if (
      db.users.some(
        (u) => u.id !== userId && u.handle.toLowerCase() === nextHandle
      )
    ) {
      return { error: "That @handle is already taken.", status: 409 };
    }
  }

  let nextPasswordHash = current.passwordHash;
  if (patch.newPassword) {
    if (!patch.currentPassword || !verifyPassword(patch.currentPassword, current.passwordHash)) {
      return { error: "Current password is incorrect.", status: 401 };
    }
    if (patch.newPassword.length < 8) {
      return { error: "New password must be at least 8 characters.", status: 400 };
    }
    nextPasswordHash = hashPassword(patch.newPassword);
  }

  const updated: StoredUserRecord = {
    ...current,
    name: nextName,
    handle: nextHandle,
    avatarInitials: computeInitials(nextName),
    phone: patch.phone !== undefined ? patch.phone.trim() || undefined : current.phone,
    location:
      patch.location !== undefined
        ? patch.location.trim() || undefined
        : current.location,
    birthday:
      patch.birthday !== undefined
        ? patch.birthday.trim() || undefined
        : current.birthday,
    pronouns:
      patch.pronouns !== undefined
        ? patch.pronouns.trim() || undefined
        : current.pronouns,
    occupation:
      patch.occupation !== undefined
        ? patch.occupation.trim() || undefined
        : current.occupation,
    bio: patch.bio !== undefined ? patch.bio.trim() || undefined : current.bio,
    statusMessage:
      patch.statusMessage !== undefined
        ? patch.statusMessage.trim() || undefined
        : current.statusMessage,
    avatarColor: patch.avatarColor || current.avatarColor,
    avatarImage:
      patch.avatarImage !== undefined
        ? patch.avatarImage || undefined
        : current.avatarImage,
    passwordHash: nextPasswordHash,
  };

  db.users[idx] = updated;
  writeDb(db);
  return { user: sanitizeUser(updated) };
}
