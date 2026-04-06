export interface ScoreBoardProps {
    homeTeam?: string
    guestTeam?: string
    score1: number
    score2: number
    sets1: number
    sets2: number
    history?: SetResult[]
    winner?: Side | null
    onReset?: () => void
    homeColor?: string
    guestColor?: string
    edit: boolean
    onEditScore?: (side: Side, type: "add" | "remove") => void
    onEditSet?: (side: Side, type: "add" | "remove") => void
}

type Side = "home" | "guest"