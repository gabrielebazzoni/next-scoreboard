import { type ScoreRow } from "@/db/schema"
import { getFirstScore } from "@/db/score.queries"

export const dynamic = "force-dynamic"

const INTERVAL_MS = 1000

export async function GET() {
    const encoder = new TextEncoder()

    const stream = new ReadableStream({
        async start(controller) {
            function send(scores: ScoreRow) {
                try {
                    controller.enqueue(
                        encoder.encode(`data: ${JSON.stringify(scores)}\n\n`)
                    )
                } catch (e) {
                    console.log(e)
                }
            }
            let lastScores = await getFirstScore();
            send(lastScores)
            const interval = setInterval(async () => {
                try {
                    const scores = await getFirstScore();
                    if (checkScore(scores, lastScores)) {
                        send(scores)
                        lastScores = scores
                    }
                } catch (e) {
                    console.log(e)
                    clearInterval(interval)
                    try {
                        controller.close()
                    } catch {
                    }
                }
            }, INTERVAL_MS)
            return () => clearInterval(interval)
        },
    })

    return new Response(stream, {
        headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
            "Content-Encoding": "none",
            "Access-Control-Allow-Origin": "*",
        },
    })
}

function checkScore(scores: ScoreRow, lastScores: ScoreRow) {
    if (scores.guestScore === lastScores.guestScore
        && scores.guestSets === lastScores.guestSets
        && scores.homeScore === lastScores.homeScore
        && scores.homeSets === lastScores.homeSets
        && scores.image === lastScores.image
        && scores.name === lastScores.name
        && scores.homeName === lastScores.homeName
        && scores.guestName === lastScores.guestName
        && scores.sides === lastScores.sides
    ) {
        return false
    }
    return true
}