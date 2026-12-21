export type UserRole = "BUY" | "SELL" | "ADMIN";

export type AuthProvider = "credentials" | "google";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  provider: AuthProvider;
  passwordHash?: string;
  avatarUrl?: string;
  createdAt: string;
};

export type AuthSession = {
  userId: string;
  email: string;
  provider: AuthProvider;
  signedInAt: string;
};

const USERS_KEY = "bechedaw:users";
const SESSION_KEY = "bechedaw:session";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);

  if (typeof crypto !== "undefined" && crypto.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  // Fallback for browsers where SubtleCrypto is unavailable.
  let hash = 2166136261;
  for (const byte of data) {
    hash ^= byte;
    hash = Math.imul(hash, 16777619);
  }
  return `fallback-${(hash >>> 0).toString(16)}`;
}

export function readUsers(): AuthUser[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(USERS_KEY);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (value): value is AuthUser =>
        typeof value === "object" &&
        value !== null &&
        typeof (value as AuthUser).email === "string",
    );
  } catch {
    return [];
  }
}

function writeUsers(users: AuthUser[]) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function isEmailRegistered(email: string): boolean {
  const normalizedEmail = normalizeEmail(email);
  return readUsers().some((user) => user.email === normalizedEmail);
}

export function findUserByEmail(email: string): AuthUser | undefined {
  const normalizedEmail = normalizeEmail(email);
  return readUsers().find((user) => user.email === normalizedEmail);
}

export function saveUser(user: AuthUser) {
  const users = readUsers();
  const existingIndex = users.findIndex((item) => item.email === user.email);

  if (existingIndex >= 0) {
    users[existingIndex] = user;
  } else {
    users.push(user);
  }

  writeUsers(users);
}

export async function createCredentialUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<AuthUser> {
  const user: AuthUser = {
    id: generateId(),
    name: input.name.trim(),
    email: normalizeEmail(input.email),
    role: input.role,
    provider: "credentials",
    passwordHash: await hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };

  saveUser(user);
  return user;
}

export async function verifyCredentialUser(
  email: string,
  password: string,
): Promise<AuthUser | null> {
  const user = findUserByEmail(email);

  if (!user || !user.passwordHash) return null;

  const passwordHash = await hashPassword(password);
  return user.passwordHash === passwordHash ? user : null;
}

export function getSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    return JSON.parse(stored) as AuthSession;
  } catch {
    return null;
  }
}

export function setSession(session: AuthSession) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
}
