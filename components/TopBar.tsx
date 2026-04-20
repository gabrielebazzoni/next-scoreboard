"use client"

import { useEffect, useRef, useState } from "react"
import { Wrench, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "./ui/alert-dialog"
import { resetAll } from "@/db/score.queries"


interface TopBarProps {
    edit?: boolean
    onEditToggle?: () => void
    appName?: string
    onAppNameChange?: (name: string) => void
    iconSrc?: string
    onIconChange?: (dataUrl: string) => void
}


export default function TopBar({
    edit = false,
    onEditToggle,
    appName = "NextScoreboard",
    onAppNameChange,
    iconSrc = "/icon.ico",
    onIconChange,
}: TopBarProps) {
    const [name, setName] = useState<string>(appName)
    useEffect(() => setName(appName), [appName])

    const fileInputRef = useRef<HTMLInputElement>(null)

    function handleIconClick() {
        if (edit) fileInputRef.current?.click()
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = () => onIconChange?.(reader.result as string)
        reader.readAsDataURL(file)
        e.target.value = ""
    }

    const iconSize  = "clamp(64px, 8vw, 180px)"
    const fontSize  = "clamp(2.5rem, 6vw, 9rem)"
    const padding   = "clamp(0.5rem, 1.2vw, 2.5rem)"
    const gap       = "clamp(0.4rem, 0.8vw, 1.5rem)"
    const dotSize   = "clamp(0.4rem, 0.6vw, 1rem)"
    const inputW    = "clamp(14rem, 40vw, 70rem)"

    // Reset button: same height as the wrench button, proportional icon + label
    const resetBtnSize  = `calc(${iconSize} * 1.4)`
    const resetIconSize = "clamp(1.2rem, 2vw, 3.5rem)"
    const resetFontSize = "clamp(0.6rem, 1vw, 1.6rem)"

    const reset = async () => {
        try {
            await resetAll()
        } catch {
            console.log("Error reset all")
        }
    }

    return (
        <div
            className="flex w-full shrink-0 flex-row items-center justify-between border-b border-border bg-card"
            style={{ padding: `0 ${padding}` }}
        >
            {/* ── Left — icona ─────────────────────────────────── */}
            <div className="flex items-center" style={{ gap }}>
                <button
                    onClick={handleIconClick}
                    disabled={!edit}
                    className={cn(
                        "flex items-center justify-center rounded-sm transition-opacity",
                        edit && "cursor-pointer opacity-70 hover:opacity-100 ring-1 ring-border hover:ring-primary"
                    )}
                    title={edit ? "Click to change icon" : undefined}
                    style={{ width: iconSize, height: iconSize }}
                >
                    <Image
                        src={iconSrc}
                        width={96}
                        height={96}
                        alt="App icon"
                        className="rounded-sm block w-full h-full object-contain"
                    />
                </button>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                />
            </div>

            {/* ── Center — nome app ─────────────────────────────── */}
            <div className="flex items-center">
                {edit ? (
                    <Input
                        value={name}
                        onChange={e => setName(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === "Enter") onAppNameChange?.(e.currentTarget.value)
                        }}
                        className="text-center font-semibold tracking-wide"
                        style={{
                            fontSize,
                            width:   inputW,
                            height:  "auto",
                            padding: `clamp(0.25rem, 0.5vw, 0.75rem) clamp(0.5rem, 1vw, 1.5rem)`,
                        }}
                    />
                ) : (
                    <span
                        className="font-sans font-semibold tracking-wide text-foreground"
                        style={{ fontSize }}
                    >
                        {name}
                    </span>
                )}
            </div>

            {/* ── Right — reset + toggle edit ──────────────────── */}
            <div className="flex items-center" style={{ gap }}>
                {edit && (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button
                                variant="destructive"
                                className="relative flex flex-col items-center justify-center gap-0 rounded-xl"
                                style={{
                                    width:  resetBtnSize,
                                    height: resetBtnSize,
                                }}
                            >
                                <RotateCcw style={{ width: resetIconSize, height: resetIconSize }} />
                                <span style={{ fontSize: resetFontSize, fontWeight: 600, letterSpacing: "0.05em" }}>
                                    Reset
                                </span>
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Sei sicuro?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Questo resetterà tutti i punteggi, i set e i nomi.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancella</AlertDialogCancel>
                                <AlertDialogAction onClick={reset}>Sicuro</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}

                <Button
                    variant={edit ? "secondary" : "ghost"}
                    size="icon"
                    onClick={onEditToggle}
                    className={cn(
                        "relative shrink-0 transition-colors",
                        edit
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                    )}
                    style={{
                        width:  `calc(${iconSize} * 1.4)`,
                        height: `calc(${iconSize} * 1.4)`,
                    }}
                >
                    <Wrench style={{ width: iconSize, height: iconSize }} />

                    {edit && (
                        <span
                            className="absolute -right-0.5 -top-0.5 rounded-full bg-primary"
                            style={{ width: dotSize, height: dotSize }}
                        />
                    )}
                    <span className="sr-only">{edit ? "Exit edit mode" : "Edit"}</span>
                </Button>
            </div>
        </div>
    )
}