"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Minus, Plus } from "lucide-react"
import { Side } from "@/types"
import { resetScore } from "@/db/score.queries"
import { Input } from "./ui/input"

// ─── Constants ────────────────────────────────────────────────────

const SETS_NEEDED = 3

const CARD_FACE = "#f5f4f0"
const CARD_BORDER = "rgba(0,0,0,0.12)"

// ─── Types ────────────────────────────────────────────────────────

interface SetResult { home: number; guest: number; winner: Side }

export interface ScoreBoardProps {
    homeTeam?: string
    guestTeam?: string
    homeScore: number
    guestScore: number
    homeSets: number
    guestSets: number
    history?: SetResult[]
    winner?: Side | null
    onReset?: () => void
    homeColor?: string
    guestColor?: string
    edit?: boolean
    onEditScore?: (side: Side, type: "add" | "remove") => void
    onEditSet?: (side: Side, type: "add" | "remove") => void,
    onTeamNameChange?: (side: Side, name: string) => void
}

// ─── Keyframes ────────────────────────────────────────────────────
// IMPORTANTE: perspective() NON va nei keyframes — va sul contenitore.
// Metterla dentro rotateX causa jitter quando le card sono molto grandi.

const STYLES = `
  @keyframes sb-out {
    0%   { transform: rotateX(0deg);   filter: brightness(1); }
    100% { transform: rotateX(-90deg); filter: brightness(0.45); }
  }

  @keyframes sb-in {
    0%   { transform: rotateX(90deg);  filter: brightness(0.5); }
    78%  { transform: rotateX(-5deg);  filter: brightness(1.05); }
    100% { transform: rotateX(0deg);   filter: brightness(1); }
  }

  @keyframes sb-fade-up {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .sb-fade-up { animation: sb-fade-up 0.28s ease both; }
`

// ─── CardFace ─────────────────────────────────────────────────────

function CardFace({ digit, color, size }: { digit: number; color: string; size: string }) {
    return (
        <>
            <div style={{
                position: "absolute", inset: 0,
                background: "linear-gradient(to bottom, rgba(0,0,0,0.07) 0%, transparent 35%)",
                borderRadius: "inherit",
                pointerEvents: "none",
            }} />
            <span style={{
                fontFamily: "var(--font-sans, sans-serif)",
                fontWeight: 900,
                fontSize: size,
                lineHeight: 1,
                color,
                userSelect: "none",
                position: "relative",
                zIndex: 2,
            }}>
                {digit}
            </span>
            <div style={{
                position: "absolute",
                top: "50%",
                left: 0, right: 0,
                height: "2px",
                background: "rgba(0,0,0,0.06)",
                zIndex: 3,
                pointerEvents: "none",
            }} />
        </>
    )
}

// ─── FlipCard ─────────────────────────────────────────────────────

function FlipCard({ digit, color }: { digit: number; color: string }) {
    const [displayDigit, setDisplayDigit] = useState(digit)
    const [flipping, setFlipping] = useState(false)
    const [flipKey, setFlipKey] = useState(0)

    const displayRef = useRef(digit)
    const prevRef = useRef(digit)
    const t1Ref = useRef<ReturnType<typeof setTimeout> | null>(null)
    const t2Ref = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        if (digit === displayRef.current) return
        if (t1Ref.current) clearTimeout(t1Ref.current)
        if (t2Ref.current) clearTimeout(t2Ref.current)

        prevRef.current = displayRef.current
        setFlipping(true)
        setFlipKey(k => k + 1)

        t1Ref.current = setTimeout(() => {
            setDisplayDigit(digit)
            displayRef.current = digit
        }, 270)

        t2Ref.current = setTimeout(() => setFlipping(false), 640)
    }, [digit])

    useEffect(() => () => {
        if (t1Ref.current) clearTimeout(t1Ref.current)
        if (t2Ref.current) clearTimeout(t2Ref.current)
    }, [])

    // ── Dimensioni ────────────────────────────────────────────────
    // min(vw, vh) impedisce overflow sia orizzontale che verticale
    // su qualsiasi risoluzione (1080p → 4K → ultrawide)
    const W = "clamp(5.5rem, min(15vw, 26vh), 99999px)"
    const H = "clamp(7rem,   min(19vw, 33vh), 99999px)"
    const FONT = "clamp(4rem,   min(13vw, 22vh), 99999px)"
    const RADIUS = "clamp(0.5rem, 1vw, 2rem)"
    const HOLE_S = "clamp(0.5rem, 0.8vw, 1.8rem)"
    const HOLE_X = "clamp(0.6rem, 1.2vw, 2.5rem)"
    const HOLE_Y = "clamp(0.3rem, 0.6vw, 1.2rem)"

    // perspective sul wrapper (NON nei keyframes): evita jitter con card grandi
    const shellStyle: React.CSSProperties = {
        position: "relative",
        width: W,
        height: H,
        flexShrink: 0,
        perspective: "clamp(1200px, 120vh, 3200px)",
        perspectiveOrigin: "50% 50%",
        isolation: "isolate",
    }

    // backfaceVisibility: "hidden" elimina il retro visibile durante il flip
    // willChange: pre-alloca layer GPU (fondamentale su TV 4K)
    const baseStyle: React.CSSProperties = {
        position: "absolute",
        inset: 0,
        borderRadius: RADIUS,
        background: CARD_FACE,
        border: `1px solid ${CARD_BORDER}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        transformOrigin: "center top",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        transformStyle: "preserve-3d",
        willChange: "transform, filter",
    }

    return (
        <div style={shellStyle}>

            {/* Carta statica: translateZ(0) forza compositing layer separato */}
            <div style={{
                ...baseStyle,
                zIndex: 1,
                boxShadow: "0 2px 8px rgba(0,0,0,0.14)",
                transform: "translateZ(0)",
            }}>
                <CardFace digit={displayDigit} color={color} size={FONT} />
            </div>

            {/* Foglio uscente */}
            {flipping && (
                <div key={`out-${flipKey}`} style={{
                    ...baseStyle,
                    zIndex: 10,
                    boxShadow: "0 4px 18px rgba(0,0,0,0.24)",
                    pointerEvents: "none",
                    animation: "sb-out 0.27s cubic-bezier(0.42, 0, 1, 0.58) forwards",
                }}>
                    <CardFace digit={prevRef.current} color={color} size={FONT} />
                </div>
            )}

            {/* Foglio entrante */}
            {flipping && (
                <div key={`in-${flipKey}`} style={{
                    ...baseStyle,
                    zIndex: 9,
                    boxShadow: "0 4px 18px rgba(0,0,0,0.20)",
                    pointerEvents: "none",
                    animation: "sb-in 0.38s cubic-bezier(0.34, 1.4, 0.64, 1) 0.27s both",
                }}>
                    <CardFace digit={digit} color={color} size={FONT} />
                </div>
            )}

            {/* Fori anelli */}
            {[{ left: HOLE_X }, { right: HOLE_X }].map((pos, i) => (
                <div key={i} style={{
                    position: "absolute",
                    top: HOLE_Y,
                    ...pos,
                    width: HOLE_S,
                    height: HOLE_S,
                    borderRadius: "50%",
                    background: "rgba(0,0,0,0.22)",
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.4)",
                    zIndex: 30,
                    pointerEvents: "none",
                }} />
            ))}
        </div>
    )
}

// ─── Score ────────────────────────────────────────────────────────

function Score({ score, color }: { score: number; color: string }) {
    const tens = Math.floor(score / 10)
    const units = score % 10

    return (
        <Card className="relative flex h-full w-full flex-1 flex-col items-center justify-center">
            <div className="absolute inset-x-0 top-0 h-[3px] opacity-40" style={{ background: color }} />
            <CardContent
                className="flex flex-col items-center justify-center w-full h-full"
                style={{ padding: "clamp(0.75rem, 1.5vw, 2.5rem)" }}
            >
                {/* Sbarra di montaggio */}
                <div style={{
                    width: "clamp(10rem, 30vw, 60rem)",
                    height: "clamp(4px, 0.4vw, 10px)",
                    borderRadius: "999px",
                    background: "hsl(var(--muted-foreground)/0.2)",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
                    marginBottom: "clamp(0.3rem, 0.6vw, 1.2rem)",
                }} />

                {/* Cifre */}
                <div className="flex items-center" style={{ gap: "clamp(0.4rem, 0.8vw, 1.5rem)" }}>
                    <FlipCard digit={tens} color={color} />
                    <FlipCard digit={units} color={color} />
                </div>
            </CardContent>
        </Card>
    )
}

// ─── EditValue ────────────────────────────────────────────────────

function EditValue({ type, onClick, compact = false }: {
    type: "add" | "remove"; onClick?: () => void; compact?: boolean
}) {
    return (
        <Button
            variant="secondary"
            size={compact ? "icon" : "default"}
            onClick={onClick}
            className={cn("shrink-0", compact ? "h-10 w-10 rounded-xl" : "w-full h-12 rounded-xl")}
        >
            {type === "add" ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
            <span className="sr-only">{type}</span>
        </Button>
    )
}

// ─── Name ─────────────────────────────────────────────────────────

function Name({ name, color, leading, edit, setName, onTeamNameChange, side }: { name: string; color: string; leading: boolean, edit: any, setName: any, onTeamNameChange: any, side: Side }) {
    return (
        <Card
            className={cn("flex w-full items-center justify-center transition-all duration-300", leading && "ring-1")}
            style={leading ? { "--tw-ring-color": `color-mix(in srgb, ${color} 40%, transparent)` } as React.CSSProperties : {}}
        >
            <CardContent className="flex items-center justify-center" style={{
                padding: "clamp(0.6rem, 1.2vw, 2rem) clamp(1rem, 3vw, 4rem)",
            }}>
                {edit ? (
                    <Input
                        value={name}
                        onChange={e => setName(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === "Enter") onTeamNameChange?.(side, e.currentTarget.value)
                        }}
                        className="text-center font-bold uppercase tracking-wide h-full"
                        style={{
                            fontSize: "clamp(2rem, min(5vw, 8vh), 99999px)",
                            color: leading ? color : "hsl(var(--muted-foreground))",
                        }}
                    />
                ) : (
                    <span
                        className="font-sans font-bold uppercase tracking-widest transition-colors duration-300"
                        style={{
                            fontSize: "clamp(2rem, min(5vw, 8vh), 99999px)",
                            color: leading ? color : "hsl(var(--muted-foreground))",
                        }}
                    >
                        {name}
                    </span>
                )}

            </CardContent>
        </Card>
    )
}

// ─── Team ─────────────────────────────────────────────────────────

function Team({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-full w-full min-w-0 flex-1 flex-col" style={{ gap: "clamp(0.4rem, 0.6vw, 1.2rem)" }}>
            {children}
        </div>
    )
}

// ─── SetPips ──────────────────────────────────────────────────────

function SetPips({ won, color }: { won: number; color: string }) {
    const size = "clamp(0.75rem, 1.2vw, 2.5rem)"
    return (
        <div className="flex justify-center" style={{ gap: "clamp(0.3rem, 0.5vw, 1rem)" }}>
            {Array.from({ length: SETS_NEEDED }).map((_, i) => (
                <div key={i} style={{
                    width: size,
                    height: size,
                    borderRadius: "50%",
                    transition: "all 0.3s",
                    background: i < won ? color : "hsl(var(--muted))",
                    opacity: i < won ? 0.85 : 1,
                }} />
            ))}
        </div>
    )
}

// ─── Sets ─────────────────────────────────────────────────────────

function Sets({ homeSets, guestSets, history = [], homeColor, guestColor, edit, onEditSet }: {
    homeSets: number; guestSets: number; history?: SetResult[]
    homeColor: string; guestColor: string; edit?: boolean
    onEditSet?: (side: Side, type: "add" | "remove") => void
}) {
    return (
        <div className="flex shrink-0 flex-col items-center" style={{
            width: "clamp(180px, 18vw, 99999px)",
            gap: "clamp(0.4rem, 0.8vw, 1.5rem)",
        }}>
            <Badge variant="outline" className="w-full justify-center rounded-xl uppercase text-muted-foreground"
                style={{
                    padding: "clamp(0.4rem, 0.6vw, 1rem) 0",
                    fontSize: "clamp(0.55rem, 0.7vw, 1.2rem)",
                    letterSpacing: "0.2em",
                }}>
                Best of {SETS_NEEDED * 2 - 1}
            </Badge>

            <Card className="w-full overflow-hidden">
                <CardContent className="flex p-0">
                    <div className="flex flex-1 flex-col items-center justify-center" style={{
                        gap: "clamp(0.5rem, 0.8vw, 1.5rem)",
                        padding: "clamp(0.75rem, 2vw, 3rem) clamp(0.5rem, 1.2vw, 2rem)",
                    }}>
                        {edit && <EditValue compact type="add" onClick={() => onEditSet?.("home", "add")} />}
                        <span className="font-sans font-black tabular-nums leading-none"
                            style={{ fontSize: "clamp(3.5rem, min(8vw, 14vh), 99999px)", color: homeColor }}>
                            {homeSets}
                        </span>
                        <SetPips won={homeSets} color={homeColor} />
                        {edit && <EditValue compact type="remove" onClick={() => onEditSet?.("home", "remove")} />}
                    </div>

                    <Separator orientation="vertical" className="my-6 h-auto" />

                    <div className="flex flex-1 flex-col items-center justify-center" style={{
                        gap: "clamp(0.5rem, 0.8vw, 1.5rem)",
                        padding: "clamp(0.75rem, 2vw, 3rem) clamp(0.5rem, 1.2vw, 2rem)",
                    }}>
                        {edit && <EditValue compact type="add" onClick={() => onEditSet?.("guest", "add")} />}
                        <span className="font-sans font-black tabular-nums leading-none"
                            style={{ fontSize: "clamp(3.5rem, min(8vw, 14vh), 99999px)", color: guestColor }}>
                            {guestSets}
                        </span>
                        <SetPips won={guestSets} color={guestColor} />
                        {edit && <EditValue compact type="remove" onClick={() => onEditSet?.("guest", "remove")} />}
                    </div>
                </CardContent>
            </Card>
            {edit && <Button onClick={async () => await resetScore()}>Reset Scores</Button>}
            {history.map((s, i) => (
                <Card key={i} className="sb-fade-up w-full" style={{ animationDelay: `${i * 40}ms` }}>
                    <CardContent className="flex items-center justify-between" style={{
                        padding: "clamp(0.4rem, 0.8vw, 1.5rem) clamp(0.6rem, 1.2vw, 2rem)",
                    }}>
                        <span className="font-sans tabular-nums" style={{
                            fontSize: "clamp(1.2rem, 2vw, 4rem)",
                            fontWeight: s.winner === "home" ? 700 : 400,
                            color: s.winner === "home" ? homeColor : "hsl(var(--muted-foreground))",
                            opacity: s.winner === "home" ? 1 : 0.4,
                        }}>{s.home}</span>
                        <Badge variant="secondary" style={{ fontSize: "clamp(0.5rem, 0.6vw, 1rem)", letterSpacing: "0.18em" }}
                            className="uppercase">
                            Set {i + 1}
                        </Badge>
                        <span className="font-sans tabular-nums" style={{
                            fontSize: "clamp(1.2rem, 2vw, 4rem)",
                            fontWeight: s.winner === "guest" ? 700 : 400,
                            color: s.winner === "guest" ? guestColor : "hsl(var(--muted-foreground))",
                            opacity: s.winner === "guest" ? 1 : 0.4,
                        }}>{s.guest}</span>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

// ─── WinnerOverlay ────────────────────────────────────────────────

function WinnerOverlay({ winner, homeColor, guestColor, onReset }: {
    winner: Side; homeColor: string; guestColor: string; onReset?: () => void
}) {
    const color = winner === "home" ? homeColor : guestColor
    const name = winner === "home" ? "Home" : "Guest"
    return (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-8 rounded-xl bg-background/85 backdrop-blur-md">
            <div className="sb-fade-up flex flex-col items-center gap-3">
                <span className="font-sans font-black uppercase tracking-tight"
                    style={{ fontSize: "clamp(4rem, min(9vw, 16vh), 99999px)", color }}>
                    {name}
                </span>
                <span className="uppercase text-muted-foreground"
                    style={{ fontSize: "clamp(0.7rem, 1.2vw, 2rem)", letterSpacing: "0.3em" }}>
                    wins the match
                </span>
            </div>
            {onReset && (
                <Button variant="outline" size="lg" onClick={onReset}
                    className="rounded-full px-10 uppercase tracking-widest text-xs">
                    New Match
                </Button>
            )}
        </div>
    )
}

// ─── ScoreBoard ───────────────────────────────────────────────────

export default function ScoreBoard({
    homeTeam = "Home",
    guestTeam = "Guest",
    homeScore = 0,
    guestScore = 0,
    homeSets = 0,
    guestSets = 0,
    history = [],
    winner = null,
    onReset,
    homeColor = "#c0392b",
    guestColor = "#1a5276",
    edit = false,
    onEditScore,
    onEditSet,
    onTeamNameChange,
}: ScoreBoardProps) {
    const [homeName, setHomeName] = useState<string>(homeTeam);
    const [guestName, setGuestName] = useState<string>(guestTeam);

    useEffect(() => {
        setHomeName(homeTeam)
        setGuestName(guestTeam)
    }, [homeTeam, guestTeam])

    const leading: Side | null =
        homeScore > guestScore ? "home" : guestScore > homeScore ? "guest" : null

    return (
        <>
            <style>{STYLES}</style>
            <div className="relative flex h-full w-full items-center justify-center flex-10"
                style={{ gap: "clamp(0.4rem, 0.8vw, 1.5rem)" }}>

                {winner && (
                    <WinnerOverlay winner={winner} homeColor={homeColor} guestColor={guestColor} onReset={onReset} />
                )}

                <Team>
                    <Name name={homeName} color={homeColor} leading={leading === "home"} edit={edit} onTeamNameChange={onTeamNameChange} setName={setHomeName} side={"home"} />
                    {edit && <EditValue type="add" onClick={() => onEditScore?.("home", "add")} />}
                    <Score score={homeScore} color={homeColor} />
                    {edit && <EditValue type="remove" onClick={() => onEditScore?.("home", "remove")} />}
                </Team>

                <Sets homeSets={homeSets} guestSets={guestSets} history={history}
                    homeColor={homeColor} guestColor={guestColor} edit={edit} onEditSet={onEditSet} />

                <Team>
                    <Name name={guestName} color={guestColor} leading={leading === "guest"} edit={edit} onTeamNameChange={onTeamNameChange} setName={setGuestName} side={"guest"} />
                    {edit && <EditValue type="add" onClick={() => onEditScore?.("guest", "add")} />}
                    <Score score={guestScore} color={guestColor} />
                    {edit && <EditValue type="remove" onClick={() => onEditScore?.("guest", "remove")} />}
                </Team>

            </div>
        </>
    )
}
