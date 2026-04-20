"use client"

import { Minus, Plus } from "lucide-react"
import { Button } from "./ui/button"
import { cn } from "@/lib/utils"


export default function EditValue({
    type,
    onClick,
    compact = false,
}: {
    type: "add" | "remove"
    onClick?: () => void
    compact?: boolean
}) {
    const iconSize = compact
        ? "clamp(1.5rem, 3vw, 5rem)"
        : "clamp(1.8rem, 3.5vw, 6rem)"

    const btnSize = compact
        ? "clamp(3.5rem, 6vw, 11rem)"
        : "clamp(4rem, 7vw, 13rem)"

    return (
        <Button
            variant="secondary"
            size="icon"
            onClick={onClick}
            className={cn("shrink-0 rounded-xl", compact ? "" : "w-full")}
            style={{
                width:  compact ? btnSize : "100%",
                height: btnSize,
            }}
        >
            {type === "add"
                ? <Plus  style={{ width: iconSize, height: iconSize }} />
                : <Minus style={{ width: iconSize, height: iconSize }} />
            }
            <span className="sr-only">{type}</span>
        </Button>
    )
}