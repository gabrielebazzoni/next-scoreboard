/**
 * lib/db/score.queries.ts
 * Query tipizzate per la tabella score.
 * L'API è sincrona (better-sqlite3).
 */
"use server"
import { eq, sql } from "drizzle-orm"
import { db } from "./db"
import { score } from "./schema"
import type { ScoreRow, ScoreInsert } from "./schema"
import { Side } from "@/types"

// ─── Mapping DB → props del componente ───────────────────────────────────────

export interface ScoreState {
    id: number
    homeScore: number   // ← homeScore
    guestScore: number
    homeSets: number   // ← homeSets
    guestSets: number
    name: string
    image: string
}

export async function toState(row: ScoreRow): Promise<ScoreState> {
    return {
        id: row.id,
        homeScore: row.homeScore,
        guestScore: row.guestScore,
        homeSets: row.homeSets,
        guestSets: row.guestSets,
        name: row.name,
        image: row.image,
    }
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getScore(id: number): Promise<ScoreRow | undefined> {
    return db.select().from(score).where(eq(score.id, id)).get()
}

export async function getFirstScore(): Promise<ScoreRow> {
    return db.select().from(score).limit(1).all()[0]
}


export async function getAllScores(): Promise<ScoreRow[]> {
    return db.select().from(score).all()
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createScore(data: Omit<ScoreInsert, "id">): Promise<ScoreRow> {
    const result = db.insert(score).values(data).returning().get()
    return result
}

// ─── Update (patch parziale) ──────────────────────────────────────────────────

export async function patchScore(
    id: number,
    patch: Partial<Omit<ScoreInsert, "id">>,
): Promise<ScoreRow | undefined> {
    if (Object.keys(patch).length === 0) return getScore(id)
    return db
        .update(score)
        .set(patch)
        .where(eq(score.id, id))
        .returning()
        .get()
}

// ─── Shortcut: +1 / -1 con floor a 0 ────────────────────────────────────────

type AdjustField = "homeScore" | "guestScore" | "homeSets" | "guestSets"

export async function adjustScore(
    field: AdjustField,
    delta: 1 | -1,
): Promise<ScoreRow | undefined> {
    return db
        .update(score)
        .set({ [field]: sql`MAX(0, ${score[field]} + ${delta})` })
        .returning()
        .get()
}


export async function updateName(
    name: string,
): Promise<ScoreRow | undefined> {
    return db
        .update(score)
        .set({ name: name })
        .returning()
        .get()
}

export async function updateIcon(
    icon: string,
): Promise<ScoreRow | undefined> {
    return db
        .update(score)
        .set({ image: icon })
        .returning()
        .get()
}

export async function resetScore(): Promise<ScoreRow | undefined> {
    return db
        .update(score)
        .set({ homeScore: 0, guestScore: 0 })
        .returning()
        .get()
}

export async function updateTeamName(
    name: string,
    side: Side
): Promise<ScoreRow | undefined> {
    switch (side) {
        case "home":
            return db
                .update(score)
                .set({ homeName: name })
                .returning()
                .get()
        case "guest":
            return db
                .update(score)
                .set({ guestName: name })
                .returning()
                .get()
    }

}


export async function resetAll(): Promise<ScoreRow | undefined> {
    return db
        .update(score)
        .set({ homeScore: 0, guestScore: 0, homeName: "HOME", guestName: "GUEST", homeSets: 0, guestSets: 0, sides: 1 })
        .returning()
        .get()
}

export async function switchSides(): Promise<ScoreRow | undefined> {
    const sides = (db.select().from(score).limit(1).all()[0]).sides
    return db
        .update(score)
        .set({ sides: sides == 0 ? 1 : 0 })
        .returning()
        .get()
}