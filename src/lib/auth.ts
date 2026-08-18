import { cookies } from "next/headers";
import { createHash, randomBytes } from "crypto";
import { getDb } from "./db";
import type { Session, User } from "./models";
const COOKIE = "hl_session";
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export async function createSession(userId: string) { const token = randomBytes(32).toString("hex"); const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14); const db = await getDb(); await db.collection<Session>("sessions").insertOne({ tokenHash: hash(token), userId, expiresAt }); (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: expiresAt }); }
export async function getUser() { const token = (await cookies()).get(COOKIE)?.value; if (!token) return null; const db = await getDb(); const session = await db.collection<Session>("sessions").findOne({ tokenHash: hash(token), expiresAt: { $gt: new Date() } }); if (!session) return null; const user = await db.collection<User>("users").findOne({ id: session.userId }, { projection: { passwordHash: 0 } }); return user ? { id: user.id, email: user.email, name: user.name } : null; }
export async function logout() { const store = await cookies(); const token = store.get(COOKIE)?.value; if (token) await (await getDb()).collection<Session>("sessions").deleteOne({ tokenHash: hash(token) }); store.delete(COOKIE); }
