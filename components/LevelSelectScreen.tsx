"use client";

import { useState, useEffect } from "react";
import {
  PATTERN_KEYS, BOARD_SIZES, PATTERN_DISPLAY, type PatternKey,
} from "@/lib/levels";
import {
  loadProgress, getClearedSet, getUnlockedUpTo, getTotalCleared,
  type ProgressData,
} from "@/lib/progress";
import type { BoardSize } from "@/lib/gameLogic";

interface Props {
  onSelectLevel: (pattern: PatternKey, size: BoardSize, levelIndex: number) => void;
  onBack: () => void;
}

type Step = "pattern" | "size" | "levels";

export default function LevelSelectScreen({ onSelectLevel, onBack }: Props) {
  const [step, setStep]         = useState<Step>("pattern");
  const [pattern, setPattern]   = useState<PatternKey>("plus");
  const [size, setSize]         = useState<BoardSize>(3);
  const [progress, setProgress] = useState<ProgressData>({});

  useEffect(() => { setProgress(loadProgress()); }, []);

  const total = getTotalCleared(progress);

  /* ── Step 1: Choose pattern ── */
  if (step === "pattern") {
    return (
      <div className="w-full max-w-sm mx-auto fade-in-up space-y-4">
        <Header onBack={onBack} title="冒険モード" />

        <div className="bg-[#d7eed0] rounded-2xl px-4 py-2 border-2 border-[#4a3524] flex justify-between items-center">
          <span className="text-[#4a3524] text-sm">全クリア済み</span>
          <span className="text-[#4a3524] font-black">{total} / 1600</span>
        </div>

        <p className="text-[#4a3524] text-sm text-center font-semibold">パターンを選ぼう</p>

        <div className="grid grid-cols-2 gap-3">
          {PATTERN_KEYS.map((pk) => {
            const d = PATTERN_DISPLAY[pk];
            const cleared = BOARD_SIZES.reduce((n, s) =>
              n + getClearedSet(progress, pk, s).size, 0);
            return (
              <button
                key={pk}
                onClick={() => { setPattern(pk); setStep("size"); }}
                className="bg-[#9fdc9f] active:scale-95 rounded-2xl p-4 border-2 border-[#4a3524] shadow-lg transition-all duration-150 text-left"
              >
                <div className="text-3xl font-black text-[#4a3524] mb-1">{d.emoji}</div>
                <div className="text-[#4a3524] font-bold text-sm">{d.label}</div>
                <div className="text-[#4a3524] text-xs mt-0.5 leading-tight">{d.desc}</div>
                <div className="mt-2 text-[#4a3524] text-xs font-semibold">
                  {cleared} / 400
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ── Step 2: Choose board size ── */
  if (step === "size") {
    return (
      <div className="w-full max-w-sm mx-auto fade-in-up space-y-4">
        <Header onBack={() => setStep("pattern")} title={PATTERN_DISPLAY[pattern].label} />

        <p className="text-[#4a3524] text-sm text-center font-semibold">ボードサイズを選ぼう</p>

        <div className="grid grid-cols-2 gap-3">
          {BOARD_SIZES.map((s) => {
            const cleared = getClearedSet(progress, pattern, s);
            const unlocked = getUnlockedUpTo(cleared);
            return (
              <button
                key={s}
                onClick={() => { setSize(s); setStep("levels"); }}
                className="bg-[#9fdc9f] active:scale-95 rounded-2xl p-4 border-2 border-[#4a3524] shadow-lg transition-all duration-150 text-center"
              >
                <div className="text-2xl font-black text-[#4a3524] mb-1">{s}×{s}</div>
                <div className="text-[#4a3524] text-xs">ボード</div>
                <div className="mt-2 text-[#4a3524] text-xs font-semibold">
                  {cleared.size} / 100
                </div>
                <div className="text-[#4a3524] text-xs">
                  Lv {unlocked + 1} まで解放
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ── Step 3: 100-level grid ── */
  const cleared  = getClearedSet(progress, pattern, size);
  const unlocked = getUnlockedUpTo(cleared);
  const nextIdx  = (() => {
    for (let i = 0; i <= unlocked; i++) { if (!cleared.has(i)) return i; }
    return null;
  })();

  return (
    <div className="w-full max-w-sm mx-auto fade-in-up space-y-3">
      <Header
        onBack={() => setStep("size")}
        title={`${PATTERN_DISPLAY[pattern].label} — ${size}×${size}`}
      />

      <div className="bg-[#d7eed0] rounded-2xl px-4 py-2 border-2 border-[#4a3524] flex justify-between items-center">
        <span className="text-[#4a3524] text-sm">クリア</span>
        <span className="text-[#4a3524] font-black">{cleared.size} / 100</span>
      </div>

      <div className="grid grid-cols-10 gap-1 overflow-y-auto max-h-[55vh]">
        {Array.from({ length: 100 }, (_, i) => {
          const isCleared = cleared.has(i);
          const isLocked  = i > unlocked;
          const isNext    = i === nextIdx;

          return (
            <button
              key={i}
              disabled={isLocked}
              onClick={() => !isLocked && onSelectLevel(pattern, size, i)}
              className={[ "relative flex flex-col items-center justify-center rounded-xl border transition-all duration-150 aspect-square text-xs font-bold shadow-sm",
                isLocked
                  ? "bg-[#fffaf0] border-[#4a3524] cursor-not-allowed"
                  : isCleared
                    ? "bg-[#ffd277] border-[#4a3524] active:scale-90 hover:brightness-125 cursor-pointer"
                    : "bg-[#bfe8c4] border-[#4a3524] active:scale-90 hover:brightness-125 cursor-pointer",
                isNext ? "ring-2 ring-[#9a7a0c] ring-offset-1 ring-offset-transparent animate-pulse" : "",
              ].filter(Boolean).join(" ")}
            >
              {isLocked ? (
                <span className="text-[#4a3524] text-base leading-none">×</span>
              ) : (
                <span className="leading-none text-[#4a3524]">{i + 1}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Header({ onBack, title }: { onBack: () => void; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onBack}
        className="flex items-center gap-1 px-3 py-2 bg-[#9fdc9f] active:scale-95 text-[#4a3524] font-bold text-sm rounded-xl transition-all shadow-md border-b-2 border-[#4a3524]"
      >
        ◀ もどる
      </button>
      <div className="flex-1 text-center">
        <div className="relative inline-block">
          <div className="absolute -top-2 left-5 w-2 h-4 bg-[#ffcf4d] rounded-full opacity-80" />
          <div className="absolute -top-2 right-5 w-2 h-4 bg-[#ffcf4d] rounded-full opacity-80" />
          <div className="bg-[#ffcf4d] rounded-xl px-4 py-2 shadow-lg border-2 border-[#4a3524]">
            <p className="text-[#4a3524] font-black text-sm leading-tight drop-shadow-md">{title}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
