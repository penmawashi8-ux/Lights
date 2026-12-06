"use client";

import { useState } from "react";
import ModeSelectScreen from "@/components/ModeSelectScreen";
import SettingsPanel from "@/components/SettingsPanel";
import GameScreen from "@/components/GameScreen";
import ChallengeGameScreen from "@/components/ChallengeGameScreen";
import LevelSelectScreen from "@/components/LevelSelectScreen";
import AdventureGameScreen from "@/components/AdventureGameScreen";
import { Pattern, BoardSize } from "@/lib/gameLogic";
import { type PatternKey } from "@/lib/levels";

type Screen = "mode-select" | "settings" | "game" | "challenge-settings" | "challenge" | "level-select" | "adventure";

// 上に吊る豆電球。駄菓子屋の軒先の飾り。
// 同じ色が隣り合わないよう、4色を順に回す。
const BULBS = ['#ffcf4d', '#f49ab0', '#7ec8e8', '#9fdc9f'];

export default function Home() {
  const [screen, setScreen] = useState<Screen>("mode-select");
  const [pattern, setPattern] = useState<Pattern>("plus");
  const [boardSize, setBoardSize] = useState<BoardSize>(5);

  // Adventure mode state
  const [advPattern, setAdvPattern] = useState<PatternKey>("plus");
  const [advSize, setAdvSize]       = useState<BoardSize>(3);
  const [advIndex, setAdvIndex]     = useState(0);

  function handleAdventureComplete(pat: PatternKey, sz: BoardSize, completedIdx: number) {
    const nextIdx = completedIdx + 1;
    if (nextIdx <= 99) {
      setAdvPattern(pat);
      setAdvSize(sz);
      setAdvIndex(nextIdx);
    } else {
      setScreen("level-select");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* 軒先の豆電球。夜のホタルを紙の上に持ってきても埃にしか見えないので、
          駄菓子屋の飾りに置き換えた。電球はこげ茶で縁取って形を出す。 */}
      <div className="absolute top-0 left-0 right-0 pointer-events-none z-10 px-2">
        <div className="relative h-7">
          <svg className="absolute inset-x-0 top-0 w-full h-5" viewBox="0 0 100 12"
            preserveAspectRatio="none" aria-hidden>
            <path d="M0 2 Q 25 11 50 5 T 100 2" fill="none" stroke="#4a3524" strokeWidth="1.2" />
          </svg>
          <div className="absolute inset-x-0 top-2.5 flex justify-around">
            {Array.from({ length: 10 }).map((_, i) => (
              <span
                key={i}
                className="w-3 h-3 rounded-full border-2 border-[#4a3524] firefly-dot"
                style={{
                  backgroundColor: BULBS[i % BULBS.length],
                  marginTop: i % 2 === 0 ? 3 : 7,
                  animationDelay: `${i * 0.4}s`,
                  animationDuration: `${2 + (i % 3) * 0.5}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 足もとの森。絵文字の木は端末ごとに別の絵が出るので、
          同じ形で並ぶ図形に置き換えた。 */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none z-0 opacity-60">
        <svg className="w-full h-20" viewBox="0 0 360 80" preserveAspectRatio="none" aria-hidden>
          {[12, 62, 112, 162, 212, 262, 312].map((x, i) => (
            <g key={x} fill="#7fae5f" stroke="#4a3524" strokeWidth="2.5"
              strokeLinejoin="round" transform={`translate(${x} ${i % 2 ? 14 : 0})`}>
              <path d="M18 6 32 34H4Z" />
              <path d="M18 22 34 56H2Z" />
              <rect x="14" y="56" width="8" height="12" rx="2" fill="#8a6a44" />
            </g>
          ))}
        </svg>
      </div>

      <div className="relative z-10 w-full">
        {screen === "mode-select" ? (
          <ModeSelectScreen
            onFreeMode={() => setScreen("settings")}
            onChallenge={() => setScreen("challenge-settings")}
            onAdventure={() => setScreen("level-select")}
          />
        ) : screen === "settings" ? (
          <SettingsPanel
            pattern={pattern} boardSize={boardSize}
            title="フリーモード"
            onPatternChange={setPattern} onBoardSizeChange={setBoardSize}
            onStart={() => setScreen("game")}
            onBack={() => setScreen("mode-select")}
          />
        ) : screen === "game" ? (
          <GameScreen pattern={pattern} boardSize={boardSize}
            onChangeSettings={() => setScreen("settings")} />
        ) : screen === "challenge-settings" ? (
          <SettingsPanel
            pattern={pattern} boardSize={boardSize}
            title="チャレンジモード"
            onPatternChange={setPattern} onBoardSizeChange={setBoardSize}
            onStart={() => setScreen("challenge")}
            onBack={() => setScreen("mode-select")}
          />
        ) : screen === "challenge" ? (
          <ChallengeGameScreen pattern={pattern} boardSize={boardSize}
            onChangeSettings={() => setScreen("challenge-settings")} />
        ) : screen === "level-select" ? (
          <LevelSelectScreen
            onSelectLevel={(pat, sz, idx) => {
              setAdvPattern(pat); setAdvSize(sz); setAdvIndex(idx);
              setScreen("adventure");
            }}
            onBack={() => setScreen("mode-select")}
          />
        ) : (
          <AdventureGameScreen
            key={`${advPattern}_${advSize}_${advIndex}`}
            pattern={advPattern} size={advSize} levelIndex={advIndex}
            onComplete={handleAdventureComplete}
            onBack={() => setScreen("level-select")}
          />
        )}
      </div>
    </main>
  );
}
