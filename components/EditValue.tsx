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
    return (
        <Button
            variant="secondary"
            size={compact ? "icon" : "default"}
            onClick={onClick}
            className={cn(
                "shrink-0",
                compact ? "h-10 w-10 rounded-xl" : "h-12 rounded-xl"
            )}
        >
            {type === "add" ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
            <span className="sr-only">{type}</span>
        </Button>
    )
}