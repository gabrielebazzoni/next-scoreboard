/**
 * lib/db/schema.ts
 */
import { integer, sqliteTable, text ,} from "drizzle-orm/sqlite-core"

export const score = sqliteTable("score", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    homeName: text("homeName").notNull().default("Home"),
    guestName: text("guestName").notNull().default("Guest"),
    homeScore: integer("homeScore").notNull().default(0),
    guestScore: integer("guestScore").notNull().default(0),
    homeSets: integer("houseSets").notNull().default(0),
    guestSets: integer("guestSets").notNull().default(0),
    name: text("name").notNull().default("NextScoreboard"),
    image: text("image").notNull().default("/icon.ico"),
    sides: integer("sides").default(1),
})

// Tipi inferiti da Drizzle — niente duplicazione manuale
export type ScoreRow = typeof score.$inferSelect
export type ScoreInsert = typeof score.$inferInsert