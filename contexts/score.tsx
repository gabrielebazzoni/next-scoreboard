"use client";

import { ScoreRow } from "@/db/schema";
import {
    createContext,
    useEffect,
    useContext,
    useState,
} from "react";

type ScoreContextType = ScoreRow | undefined | null;

const ScoreContext = createContext<ScoreContextType>(null);

export function ScoreProvider({ children }: { children: any }) {
    const [score, setScore] = useState<ScoreRow>()
    useEffect(() => {
        const eventSource = new EventSource(
            `/api/score`
        );

        eventSource.onmessage = (e) => {
            const data: ScoreRow = JSON.parse(e.data);
            setScore(data)
        };
    }, [])

    return (
        <ScoreContext.Provider value={score}>
            {children}
        </ScoreContext.Provider>
    );
}

export function useScore() {
    return useContext(ScoreContext);
}