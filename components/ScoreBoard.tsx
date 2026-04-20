"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeftRight, Minus, Plus } from "lucide-react"
import { Side } from "@/types"
import { resetScore, switchSides } from "@/db/score.queries"
import { Input } from "./ui/input"


// ─── Constants ────────────────────────────────────────────────────

const SETS_NEEDED = 3
const CARD_FACE = "#ffffff"
const CARD_BORDER = "rgba(0,0,0,0.15)"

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
    onEditSet?: (side: Side, type: "add" | "remove") => void
    onTeamNameChange?: (side: Side, name: string) => void
    sides: boolean
}

// ─── Keyframes ────────────────────────────────────────────────────

const STYLES = `
  @keyframes sb-slide-from-left {
    from { opacity: 0; transform: translateX(-40px) scale(0.97); }
    to   { opacity: 1; transform: translateX(0)     scale(1); }
  }
  @keyframes sb-slide-from-right {
    from { opacity: 0; transform: translateX(40px)  scale(0.97); }
    to   { opacity: 1; transform: translateX(0)     scale(1); }
  }
  .sb-slide-left  { animation: sb-slide-from-left  0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
  .sb-slide-right { animation: sb-slide-from-right 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both; }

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
                background: "linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, transparent 40%)",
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
                background: "rgba(0,0,0,0.08)",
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

    const W = "clamp(6rem,   min(19vw, 34vh), 99999px)"
    const H = "clamp(7.5rem, min(24vw, 42vh), 99999px)"
    const FONT = "clamp(4.5rem, min(26vw, 46vh), 99999px)"
    const RADIUS = "clamp(0.5rem, 1vw, 2rem)"
    const HOLE_S = "clamp(0.5rem, 0.8vw, 1.8rem)"
    const HOLE_X = "clamp(0.6rem, 1.2vw, 2.5rem)"
    const HOLE_Y = "clamp(0.3rem, 0.6vw, 1.2rem)"

    const shellStyle: React.CSSProperties = {
        position: "relative",
        width: W,
        height: H,
        flexShrink: 0,
        perspective: "clamp(1200px, 120vh, 3200px)",
        perspectiveOrigin: "50% 50%",
        isolation: "isolate",
    }

    const baseStyle: React.CSSProperties = {
        position: "absolute",
        inset: 0,
        borderRadius: RADIUS,
        background: CARD_FACE,
        border: `2px solid ${CARD_BORDER}`,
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
            <div style={{
                ...baseStyle,
                zIndex: 1,
                transform: "translateZ(0)",
                boxShadow: [
                    "0 2px 0 rgba(0,0,0,0.12)",
                    "0 4px 12px rgba(0,0,0,0.22)",
                    "0 12px 40px rgba(0,0,0,0.18)",
                    `0 0 0 1px ${CARD_BORDER}`,
                ].join(", "),
            }}>
                <CardFace digit={displayDigit} color={color} size={FONT} />
            </div>

            {flipping && (
                <div key={`out-${flipKey}`} style={{
                    ...baseStyle,
                    zIndex: 10,
                    pointerEvents: "none",
                    boxShadow: "0 4px 18px rgba(0,0,0,0.30)",
                    animation: "sb-out 0.27s cubic-bezier(0.42, 0, 1, 0.58) forwards",
                }}>
                    <CardFace digit={prevRef.current} color={color} size={FONT} />
                </div>
            )}

            {flipping && (
                <div key={`in-${flipKey}`} style={{
                    ...baseStyle,
                    zIndex: 9,
                    pointerEvents: "none",
                    boxShadow: "0 4px 18px rgba(0,0,0,0.26)",
                    animation: "sb-in 0.38s cubic-bezier(0.34, 1.4, 0.64, 1) 0.27s both",
                }}>
                    <CardFace digit={digit} color={color} size={FONT} />
                </div>
            )}

            {[{ left: HOLE_X }, { right: HOLE_X }].map((pos, i) => (
                <div key={i} style={{
                    position: "absolute",
                    top: HOLE_Y,
                    ...pos,
                    width: HOLE_S,
                    height: HOLE_S,
                    borderRadius: "50%",
                    background: "rgba(0,0,0,0.28)",
                    boxShadow: "inset 0 1px 4px rgba(0,0,0,0.5)",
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
        <Card
            className="relative flex h-full w-full flex-1 flex-col items-center justify-center overflow-hidden"
            style={{
                border: `2px solid color-mix(in srgb, ${color} 35%, hsl(var(--border)))`,
                boxShadow: `0 0 0 1px hsl(var(--border)), 0 8px 32px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.06)`,
                background: `color-mix(in srgb, ${color} 5%, hsl(var(--card)))`,
            }}
        >
            <div className="absolute inset-x-0 top-0" style={{
                height: "clamp(4px, 0.5vw, 10px)",
                background: color,
                opacity: 0.9,
            }} />
            <CardContent
                className="flex flex-col items-center justify-center w-full h-full"
                style={{ padding: "clamp(0.75rem, 1.5vw, 2.5rem)" }}
            >
                <div style={{
                    width: "clamp(10rem, 30vw, 60rem)",
                    height: "clamp(4px, 0.4vw, 10px)",
                    borderRadius: "999px",
                    background: `color-mix(in srgb, ${color} 40%, transparent)`,
                    boxShadow: `0 2px 8px ${color}44`,
                    marginBottom: "clamp(0.3rem, 0.6vw, 1.2rem)",
                }} />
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
    const iconSize = compact ? "clamp(1.5rem, 3vw, 5rem)" : "clamp(1.8rem, 3.5vw, 6rem)"
    const btnSize = compact ? "clamp(3.5rem, 6vw, 11rem)" : "clamp(4rem, 7vw, 13rem)"

    return (
        <Button
            variant="secondary"
            size="icon"
            onClick={onClick}
            className={cn("shrink-0 rounded-xl", !compact && "w-full")}
            style={{ width: compact ? btnSize : "100%", height: btnSize }}
        >
            {type === "add"
                ? <Plus style={{ width: iconSize, height: iconSize }} />
                : <Minus style={{ width: iconSize, height: iconSize }} />
            }
            <span className="sr-only">{type}</span>
        </Button>
    )
}

// ─── Name ─────────────────────────────────────────────────────────

function Name({ name, color, leading, edit, setName, onTeamNameChange, side }: {
    name: string; color: string; leading: boolean
    edit: boolean; setName: (v: string) => void
    onTeamNameChange?: (side: Side, name: string) => void
    side: Side
}) {
    const containerRef = useRef<HTMLDivElement>(null)
    const spanRef = useRef<HTMLSpanElement>(null)
    const [fontSize, setFontSize] = useState("clamp(1.5rem, min(5vw, 8vh), 99999px)")

    useEffect(() => {
        const container = containerRef.current
        const span = spanRef.current
        if (!container || !span) return

        const fit = () => {
            const maxW = container.clientWidth - 32
            const maxH = container.clientHeight - 16
            let size = Math.min(maxH * 0.75, maxW * 0.25, 200)
            span.style.fontSize = size + "px"
            while (size > 18 && (span.scrollWidth > maxW || span.scrollHeight > maxH)) {
                size -= 1
                span.style.fontSize = size + "px"
            }
            setFontSize(size + "px")
        }

        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(container)
        return () => ro.disconnect()
    }, [name, edit])

    return (
        <Card
            className="flex w-full items-center justify-center transition-all duration-300 overflow-hidden"
            style={{
                border: leading
                    ? `2px solid color-mix(in srgb, ${color} 70%, transparent)`
                    : "2px solid hsl(var(--border))",
                background: leading
                    ? `color-mix(in srgb, ${color} 10%, hsl(var(--card)))`
                    : "hsl(var(--card))",
                boxShadow: leading
                    ? `0 0 0 1px color-mix(in srgb, ${color} 30%, transparent), 0 4px 20px ${color}22`
                    : "none",
                height: "clamp(4rem, 14vh, 99999px)",
                minHeight: 0,
            }}
        >
            <CardContent
                ref={containerRef}
                className="flex w-full h-full items-center justify-center overflow-hidden"
                style={{ padding: "clamp(0.4rem, 0.8vw, 1.5rem) clamp(0.6rem, 1.5vw, 3rem)" }}
            >
                {edit ? (
                    <Input
                        value={name}
                        onChange={e => setName(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === "Enter") onTeamNameChange?.(side, e.currentTarget.value)
                        }}
                        className="text-center font-black uppercase tracking-widest w-full"
                        style={{
                            fontSize: fontSize,
                            color: leading ? color : "hsl(var(--muted-foreground))",
                            lineHeight: 1.1,
                            height: "auto",
                        }}
                    />
                ) : (
                    <span
                        ref={spanRef}
                        className="font-sans font-black uppercase tracking-widest transition-colors duration-300"
                        style={{
                            fontSize: fontSize,
                            color: leading ? color : "hsl(var(--foreground))",
                            lineHeight: 1.1,
                            whiteSpace: "nowrap",
                            display: "block",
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
    const size = "clamp(0.9rem, 1.6vw, 3rem)"
    return (
        <div className="flex justify-center" style={{ gap: "clamp(0.4rem, 0.7vw, 1.2rem)" }}>
            {Array.from({ length: SETS_NEEDED }).map((_, i) => (
                <div key={i} style={{
                    width: size,
                    height: size,
                    borderRadius: "50%",
                    transition: "all 0.3s",
                    background: i < won ? color : "hsl(var(--muted-foreground)/0.2)",
                    border: i < won
                        ? `2px solid color-mix(in srgb, ${color} 60%, transparent)`
                        : "2px solid hsl(var(--border))",
                    boxShadow: i < won ? `0 0 12px ${color}88, 0 0 4px ${color}` : "none",
                }} />
            ))}
        </div>
    )
}

// ─── SetsColumn ───────────────────────────────────────────────────

function SetsColumn({ sets, color, edit, onEdit }: {
    sets: number; color: string; edit?: boolean
    onEdit?: (type: "add" | "remove") => void
}) {
    return (
        <div
            className="flex flex-1 flex-col items-center justify-center"
            style={{
                gap: "clamp(0.5rem, 0.8vw, 1.5rem)",
                padding: "clamp(1rem, 2.5vw, 4rem) clamp(0.5rem, 1.2vw, 2rem)",
                background: `linear-gradient(160deg, color-mix(in srgb, ${color} 18%, transparent) 0%, transparent 55%)`,
            }}
        >
            {edit && <EditValue compact type="add" onClick={() => onEdit?.("add")} />}
            <span
                className="font-sans font-black tabular-nums leading-none"
                style={{ fontSize: "clamp(4rem, min(11vw, 22vh), 99999px)", color }}
            >
                {sets}
            </span>
            <SetPips won={sets} color={color} />
            {edit && <EditValue compact type="remove" onClick={() => onEdit?.("remove")} />}
        </div>
    )
}

// ─── Sets ─────────────────────────────────────────────────────────

function Sets({ homeSets, guestSets, history = [], homeColor, guestColor, edit, onEditSet, sides }: {
    homeSets: number; guestSets: number; history?: SetResult[]
    homeColor: string; guestColor: string; edit?: boolean
    onEditSet?: (side: Side, type: "add" | "remove") => void
    sides: boolean
}) {
    // When sides are swapped, render guest column first (left), home second (right)
    const left = sides ? { sets: homeSets, color: homeColor, side: "home" as Side } : { sets: guestSets, color: guestColor, side: "guest" as Side }
    const right = sides ? { sets: guestSets, color: guestColor, side: "guest" as Side } : { sets: homeSets, color: homeColor, side: "home" as Side }

    return (
        <div className="flex shrink-0 flex-col items-center" style={{
            width: "clamp(180px, 18vw, 99999px)",
            gap: "clamp(0.4rem, 0.8vw, 1.5rem)",
        }}>
            {edit && (
                <Button
                    variant="outline"
                    className="w-full rounded-xl"
                    onClick={async () => await switchSides()}
                    style={{
                        fontSize: "clamp(0.8rem, 1.4vw, 2.5rem)",
                        height: "clamp(2.5rem, 4.5vw, 8rem)",
                        gap: "clamp(0.3rem, 0.5vw, 0.8rem)",
                    }}
                >
                    <ArrowLeftRight style={{ width: "clamp(1rem, 1.6vw, 2.8rem)", height: "clamp(1rem, 1.6vw, 2.8rem)" }} />
                    Switch
                </Button>
            )}

            <Badge
                variant="outline"
                className="w-full justify-center rounded-xl uppercase"
                style={{
                    padding: "clamp(0.4rem, 0.6vw, 1rem) 0",
                    fontSize: "clamp(0.55rem, 0.8vw, 1.4rem)",
                    letterSpacing: "0.2em",
                    border: "2px solid hsl(var(--border))",
                    color: "hsl(var(--foreground))",
                    fontWeight: 700,
                }}
            >
                Best of {SETS_NEEDED * 2 - 1}
            </Badge>

            <Card className="w-full overflow-hidden" style={{
                border: "2px solid hsl(var(--border))",
                boxShadow: "0 0 0 1px hsl(var(--border)/0.5), 0 8px 32px rgba(0,0,0,0.2)",
                background: "hsl(var(--card))",
            }}>
                <CardContent className="flex p-0">
                    <SetsColumn
                        sets={left.sets} color={left.color} edit={edit}
                        onEdit={t => onEditSet?.(left.side, t)}
                    />
                    <div style={{ width: "1px", background: "hsl(var(--border))", flexShrink: 0 }} />
                    <SetsColumn
                        sets={right.sets} color={right.color} edit={edit}
                        onEdit={t => onEditSet?.(right.side, t)}
                    />
                </CardContent>
            </Card>

            {edit && (
                <Button
                    variant="destructive"
                    className="w-full rounded-xl"
                    onClick={async () => await resetScore()}
                    style={{
                        fontSize: "clamp(0.8rem, 1.4vw, 2.5rem)",
                        height: "clamp(2.5rem, 4.5vw, 8rem)",
                    }}
                >
                    Reset Scores
                </Button>
            )}

            {history.map((s, i) => (
                <Card key={i} className="sb-fade-up w-full"
                    style={{ animationDelay: `${i * 40}ms`, border: "2px solid hsl(var(--border))" }}
                >
                    <CardContent className="flex items-center justify-between" style={{
                        padding: "clamp(0.4rem, 0.8vw, 1.5rem) clamp(0.6rem, 1.2vw, 2rem)",
                    }}>
                        <span className="font-sans tabular-nums" style={{
                            fontSize: "clamp(1.2rem, 2vw, 4rem)",
                            fontWeight: s.winner === "home" ? 800 : 400,
                            color: s.winner === "home" ? homeColor : "hsl(var(--muted-foreground))",
                            opacity: s.winner === "home" ? 1 : 0.45,
                        }}>{s.home}</span>
                        <Badge variant="secondary" className="uppercase font-bold"
                            style={{ fontSize: "clamp(0.5rem, 0.6vw, 1rem)", letterSpacing: "0.18em" }}>
                            Set {i + 1}
                        </Badge>
                        <span className="font-sans tabular-nums" style={{
                            fontSize: "clamp(1.2rem, 2vw, 4rem)",
                            fontWeight: s.winner === "guest" ? 800 : 400,
                            color: s.winner === "guest" ? guestColor : "hsl(var(--muted-foreground))",
                            opacity: s.winner === "guest" ? 1 : 0.45,
                        }}>{s.guest}</span>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

// ─── WinnerOverlay ────────────────────────────────────────────────

function WinnerOverlay({ winner, homeColor, guestColor, homeTeam, guestTeam, onReset }: {
    winner: Side; homeColor: string; guestColor: string
    homeTeam: string; guestTeam: string; onReset?: () => void
}) {
    const color = winner === "home" ? homeColor : guestColor
    const name = winner === "home" ? homeTeam : guestTeam
    return (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-8 rounded-xl bg-background/90 backdrop-blur-md">
            <div className="sb-fade-up flex flex-col items-center gap-3">
                <span
                    className="font-sans font-black uppercase tracking-tight"
                    style={{ fontSize: "clamp(4rem, min(9vw, 16vh), 99999px)", color }}
                >
                    {name}
                </span>
                <span className="uppercase font-bold" style={{
                    fontSize: "clamp(0.7rem, 1.2vw, 2rem)",
                    letterSpacing: "0.3em",
                    color: "hsl(var(--foreground))",
                }}>
                    wins the match
                </span>
            </div>
            {onReset && (
                <Button variant="outline" size="lg" onClick={onReset}
                    className="rounded-full px-10 uppercase tracking-widest text-xs font-bold">
                    New Match
                </Button>
            )}
        </div>
    )
}

// ─── TeamSection ──────────────────────────────────────────────────

function TeamSection({ name, color, score, leading, edit, setName, onTeamNameChange, onEditScore, side }: {
    name: string; color: string; score: number; leading: boolean
    edit: boolean; setName: (v: string) => void
    onTeamNameChange?: (side: Side, name: string) => void
    onEditScore?: (side: Side, type: "add" | "remove") => void
    side: Side
}) {
    return (
        <Team>
            <Name name={name} color={color} leading={leading}
                edit={edit} setName={setName} onTeamNameChange={onTeamNameChange} side={side} />
            {edit && <EditValue type="add" onClick={() => onEditScore?.(side, "add")} />}
            <Score score={score} color={color} />
            {edit && <EditValue type="remove" onClick={() => onEditScore?.(side, "remove")} />}
        </Team>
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
    sides = false,
}: ScoreBoardProps) {
    const [homeName, setHomeName] = useState(homeTeam)
    const [guestName, setGuestName] = useState(guestTeam)

    useEffect(() => setHomeName(homeTeam), [homeTeam])
    useEffect(() => setGuestName(guestTeam), [guestTeam])

    const leading: Side | null =
        homeScore > guestScore ? "home" : guestScore > homeScore ? "guest" : null

    // When sides=false the teams are swapped visually: guest left, home right
    const leftTeam = sides
        ? { name: homeName, setName: setHomeName, color: homeColor, score: homeScore, side: "home" as Side, leading: leading === "home" }
        : { name: guestName, setName: setGuestName, color: guestColor, score: guestScore, side: "guest" as Side, leading: leading === "guest" }
    const rightTeam = sides
        ? { name: guestName, setName: setGuestName, color: guestColor, score: guestScore, side: "guest" as Side, leading: leading === "guest" }
        : { name: homeName, setName: setHomeName, color: homeColor, score: homeScore, side: "home" as Side, leading: leading === "home" }

    return (
        <>
            <style>{STYLES}</style>
            <div
                className="relative flex h-full w-full items-center justify-center"
                style={{ gap: "clamp(0.4rem, 0.8vw, 1.5rem)" }}
            >
                {winner && (
                    <WinnerOverlay
                        winner={winner} homeColor={homeColor} guestColor={guestColor}
                        homeTeam={homeName} guestTeam={guestName} onReset={onReset}
                    />
                )}

                <div
                    key={`left-${sides}`}
                    className="flex h-full w-full min-w-0 flex-1 sb-slide-left"
                >
                    <TeamSection {...leftTeam} edit={edit} onTeamNameChange={onTeamNameChange} onEditScore={onEditScore} />
                </div>

                <Sets
                    homeSets={homeSets} guestSets={guestSets}
                    homeColor={homeColor} guestColor={guestColor}
                    history={history} edit={edit}
                    onEditSet={onEditSet} sides={sides}
                />

                <div
                    key={`right-${sides}`}
                    className="flex h-full w-full min-w-0 flex-1 sb-slide-right"
                >
                    <TeamSection {...rightTeam} edit={edit} onTeamNameChange={onTeamNameChange} onEditScore={onEditScore} />
                </div>
            </div>
        </>
    )
}