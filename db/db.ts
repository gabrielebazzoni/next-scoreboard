import Database from "better-sqlite3"
import { drizzle } from "drizzle-orm/better-sqlite3"
import { score } from "./schema"
export const runtime = "nodejs"
const sqlite = new Database("score.db")

export const db = drizzle(sqlite, { schema: { score } })
// ── Seed: inserisce la prima riga se la tabella è vuota ──────────────────────
const existing = db.select().from(score).limit(1).all()
if (existing.length === 0) {
    db.insert(score).values({}).run()
}