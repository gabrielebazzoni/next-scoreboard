"use client"
import ScoreBoard from "@/components/ScoreBoard";
import TopBar from "@/components/TopBar";
import { useScore } from "@/contexts/score";
import { adjustScore, updateIcon, updateName, updateTeamName } from "@/db/score.queries";
import { useEffect, useState } from "react";

export default function Page() {
  const scores = useScore();
  const [homeName, setHomeName] = useState<string>("Home")
  const [guestName, setGuestName] = useState<string>("Guest")
  const [homeScore, setHomeScore] = useState<number>(0)
  const [guestScore, setGuestScore] = useState<number>(0)
  const [homeSets, setHomeSets] = useState<number>(0)
  const [guestSets, setGuestSets] = useState<number>(0)
  const [appName, setAppName] = useState("NextScoreboard")
  const [iconSrc, setIconSrc] = useState("/icon.ico")
  const [history, setHistory] = useState<any[]>([])
  const [edit, setEdit] = useState<boolean>(false)
  const [sides, setSides] = useState<boolean>(false)
  useEffect(() => {
    if (scores) {
      setHomeName(scores.homeName)
      setGuestName(scores.guestName)
      setHomeScore(scores.homeScore)
      setGuestScore(scores.guestScore)
      setHomeSets(scores.homeSets)
      setGuestSets(scores.guestSets)
      setIconSrc(scores.image)
      setAppName(scores.name)
      setSides(scores.sides == 0 ? false : true)
      // setHistory((prev) => {
      //   prev.push({
      //     home: homeScore,
      //     guest: guestScore,
      //   })
      //   return prev
      // })
    }
  }, [scores])

  return (
    <div className="flex h-svh p-6 w-full flex-col gap-5">


      <TopBar
        edit={edit}
        onEditToggle={() => setEdit(e => !e)}
        appName={appName}
        onAppNameChange={async (name) => { await updateName(name) }}
        iconSrc={iconSrc}
        onIconChange={async (icon) => { await updateIcon(icon) }}
      />
      <ScoreBoard
        homeTeam={homeName}
        guestTeam={guestName}
        homeScore={homeScore}
        guestScore={guestScore}
        homeSets={homeSets}
        guestSets={guestSets}
        edit={edit}
        history={history}
        sides={sides}
        onEditScore={async (side, type) => {
          switch (side) {
            case "home":
              if (type == "add") {

                await adjustScore("homeScore", 1)
              } else {
                await adjustScore("homeScore", -1)
              }
              break
            case "guest":
              if (type == "add") {
                await adjustScore("guestScore", 1)
              } else {
                await adjustScore("guestScore", -1)
              }
              break
          }
        }}
        onEditSet={async (side, type) => {
          switch (side) {
            case "home":
              if (type == "add") {
                await adjustScore("homeSets", 1)
              } else {
                await adjustScore("homeSets", -1)
              }
              break
            case "guest":
              if (type == "add") {
                await adjustScore("guestSets", 1)
              } else {
                await adjustScore("guestSets", -1)
              }
              break
          }
        }}

        onTeamNameChange={async (side, name) => {
          try {
            await updateTeamName(name, side)
          } catch {
          }
        }}
      />
    </div>
  )
}