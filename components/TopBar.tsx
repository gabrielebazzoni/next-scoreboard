"use client"

import { useEffect, useRef, useState } from "react"
import { Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import { cn } from "@/lib/utils"

interface TopBarProps {
    edit?:              boolean
    onEditToggle?:      () => void
    appName?:           string
    onAppNameChange?:   (name: string) => void
    iconSrc?:           string
    onIconChange?:      (dataUrl: string) => void
}

export default function TopBar({
    edit             = false,
    onEditToggle,
    appName          = "NextScoreboard",
    onAppNameChange,
    iconSrc          = "/icon.ico",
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

    // Tutte le misure scalano con la viewport — visibili da 360px a 4K
    const iconSize   = "clamp(20px, 2.5vw, 72px)"
    const fontSize   = "clamp(1rem, 2vw, 3.5rem)"
    const padding    = "clamp(0.5rem, 1.2vw, 2.5rem)"
    const gap        = "clamp(0.4rem, 0.8vw, 1.5rem)"
    const dotSize    = "clamp(0.4rem, 0.6vw, 1rem)"
    const inputW     = "clamp(8rem, 16vw, 28rem)"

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
                        width={72}
                        height={72}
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
                            width:     inputW,
                            height:    "auto",
                            padding:   `clamp(0.25rem, 0.5vw, 0.75rem) clamp(0.5rem, 1vw, 1.5rem)`,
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

            {/* ── Right — toggle edit ───────────────────────────── */}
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

                {/* Pallino indicatore edit mode */}
                {edit && (
                    <span
                        className="absolute -right-0.5 -top-0.5 rounded-full bg-primary"
                        style={{ width: dotSize, height: dotSize }}
                    />
                )}
                <span className="sr-only">{edit ? "Exit edit mode" : "Edit"}</span>
            </Button>
        </div>
    )
}