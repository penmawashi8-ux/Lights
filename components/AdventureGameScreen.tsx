"use client";

import { useState, useEffect, useCallback } from "react";
import Board from "./Board";
import Confetti from "./Confetti";
import RulesSheet, { RulesButtonRow } from "./RulesSheet";
import {
  PATTERN_DISPLAY, generateLevelBoard, type PatternKey,
} from "@/lib/levels";
import { loadProgress, saveProgress, markCleared } from "@/lib/progress";
import { getAffectedCells, isSolved } from "@/lib/gameLogic";
import type { BoardSize } from "@/lib/gameLogic";
import { tellResult } from "@/lib/tellResult";
import NextGames from "./NextGames";

interface Props {
  pattern: PatternKey;
  size: BoardSize;
  levelIndex: number; // 0-based (0-99)
  onComplete: (pattern: PatternKey, size: BoardSize, completedIndex: number) => void;
  onBack: () => void;
}

export default function AdventureGameScreen({ pattern, size, levelIndex, onComplete, onBack }: Props) {
  const [board, setBoard]           = useState<boolean[][]>(() => generateLevelBoard(pattern, size, levelIndex));
  const [moves, setMoves]           = useState(0);
  const [showRules, setShowRules] = useState(false);
  const [solved, setSolved]         = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // Reset when key changes (handled by parent via key prop)
  useEffect(() => {
    setBoard(generateLevelBoard(pattern, size, levelIndex));
    setMoves(0); setSolved(false); setCelebrating(false); setShowConfetti(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pattern, size, levelIndex]);

  const handleCellClick = useCallback((r: number, c: number) => {
    if (solved) return;
    setBoard(prev => {
      const next = prev.map(row => [...row]);
      for (const [ar, ac] of getAffectedCells(r, c, size, pattern)) next[ar][ac] = !next[ar][ac];
      return next;
    });
    setMoves(m => m + 1);
  }, [solved, size, pattern]);

  // 「あなたの記録」に数えてもらう
  useEffect(() => { if (solved) tellResult("", "w", ""); }, [solved]);

  useEffect(() => {
    if (!solved && isSolved(board)) {
      setSolved(true); setCelebrating(true); setShowConfetti(true);
      const data = loadProgress();
      saveProgress(markCleared(data, pattern, size, levelIndex));
      const t = setTimeout(() => setCelebrating(false), 600);
      return () => clearTimeout(t);
    }
  }, [board, solved, pattern, size, levelIndex]);

  const isLast = levelIndex >= 99;

  return (
    <div className="w-full max-w-sm mx-auto space-y-3 fade-in-up">
      {showConfetti && <Confetti />}

      {/* Top nav */}
      <div className="flex items-center justify-between px-1">
        <button onClick={onBack}
          className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform">
          <div className="w-12 h-12 bg-[#9fdc9f] rounded-full flex items-center justify-center shadow-md border-2 border-[#4a3524]">
            <span className="text-[#4a3524] text-xl font-black">◀</span>
          </div>
          <span className="text-[#4a3524] text-xs font-bold">もどる</span>
        </button>

        <div className="flex-1 mx-3 text-center">
          <div className="relative inline-block">
            <div className="absolute -top-2.5 left-5 w-2 h-5 bg-[#ffcf4d] rounded-full opacity-80" />
            <div className="absolute -top-2.5 right-5 w-2 h-5 bg-[#ffcf4d] rounded-full opacity-80" />
            <div className="bg-[#ffcf4d] rounded-2xl px-5 py-2.5 shadow-xl border-2 border-[#4a3524]">
              <p className="text-[#4a3524] font-black text-base leading-tight drop-shadow-md">
                冒険モード
              </p>
            </div>
          </div>
        </div>
        <div className="w-12" />
      </div>

      {/* 遊んでいる最中でもルールを読めるように */}
      <RulesButtonRow onClick={() => setShowRules(true)} />
      <RulesSheet open={showRules} onClose={() => setShowRules(false)} />

      {/* Level info */}
      <div className="bg-[#9fdc9f] rounded-2xl px-4 py-3 border-2 border-[#4a3524] shadow text-center">
        <p className="text-[#4a3524] font-black text-2xl leading-tight">
          ステージ {levelIndex + 1} / 100
        </p>
        <p className="text-[#4a3524] text-xs mt-0.5">
          {PATTERN_DISPLAY[pattern].label}
          <span className="mx-1.5 text-[#4a3524]">|</span>
          {size}×{size}
        </p>
      </div>

      {/* Move counter */}
      <div className="bg-[#ffd277] rounded-2xl px-4 py-2.5 flex items-center gap-2 shadow-md border-2 border-[#4a3524]">
        <div className="flex-1">
          <p className="text-[#4a3524] text-xs font-semibold">パターン</p>
          <p className="text-[#4a3524] font-bold text-sm truncate">{PATTERN_DISPLAY[pattern].label}</p>
        </div>
        <div className="w-px h-8 bg-[#9fdc9f]" />
        <div className="text-center w-14">
          <p className="text-[#4a3524] text-xs font-semibold">手数</p>
          <p className="text-[#4a3524] font-black text-2xl tabular-nums leading-tight">{moves}</p>
        </div>
      </div>

      {/* Clear popup overlay */}
      {solved && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto px-6 py-4">
          <div className="fixed inset-0 bg-[#fffaf0] backdrop-blur-sm" />
          <div className="relative pop-in bg-[#ffcf4d] rounded-3xl p-6 m-auto text-center shadow-2xl border-4 border-[#4a3524] w-full max-w-xs">
            <p className="text-3xl font-black text-[#4a3524] drop-shadow-md">ステージクリア！</p>
            <p className="text-[#4a3524] font-bold text-sm mt-1">{moves} 手でクリア！</p>
            <div className="flex gap-3 mt-5 justify-center">
              <button
                onClick={() => onComplete(pattern, size, levelIndex)}
                disabled={isLast}
                className="flex-1 py-3 bg-[#9fdc9f] disabled:opacity-40 active:scale-95 text-[#4a3524] font-black text-sm rounded-2xl transition-all shadow-md border-b-2 border-[#4a3524]"
              >
                次のステージ ▶
              </button>
              <button
                onClick={onBack}
                className="flex-1 py-3 bg-[#ffcf4d] active:scale-95 text-[#4a3524] font-black text-sm rounded-2xl transition-all shadow-md border-b-2 border-[#4a3524]"
              >
                ステージ選択へ
              </button>
            </div>
            {isLast && <NextGames />}
          </div>
        </div>
      )}

      {/* Board */}
      <div className="relative flex items-center justify-center py-1">
        <div className="absolute -left-3 top-1/2 -translate-y-1/2 select-none pointer-events-none float-anim">
          <img src="/chars/rabbit.png" alt="" className="w-16 h-16 object-contain" draggable={false} />
        </div>
        <Board board={board} size={size} onCellClick={handleCellClick} celebrating={celebrating} />
        <div className="absolute -right-3 top-1/2 -translate-y-1/2 select-none pointer-events-none float-anim" style={{ animationDelay: "0.8s" }}>
          <img src="/chars/raccoon.png" alt="" className="w-16 h-16 object-contain" draggable={false} />
        </div>
      </div>

      <div className="flex justify-center">
        <span className="bg-[#ffcf4d] text-[#4a3524] text-xs font-bold px-3 py-1 rounded-full shadow-md border-2 border-[#4a3524]">
          {size}×{size} ボード
        </span>
      </div>

      {/* Bottom row */}
      <div className="flex items-end gap-2">
        <div className="flex-shrink-0 float-anim" style={{ animationDelay: "0.4s" }}>
          <img src="/chars/hedgehog.png" alt="" className="w-14 h-14 object-contain" draggable={false} />
        </div>
        <button
          onClick={() => { setBoard(generateLevelBoard(pattern, size, levelIndex)); setMoves(0); setSolved(false); setCelebrating(false); setShowConfetti(false); }}
          disabled={solved}
          className="flex-1 py-3.5 bg-[#9fdc9f] disabled:opacity-50 active:scale-95 text-[#4a3524] font-black text-base rounded-2xl transition-all shadow-lg border-b-4 border-[#4a3524] flex items-center justify-center gap-2"
        >
          リセット
        </button>
        <div className="flex-shrink-0 float-anim" style={{ animationDelay: "1.2s" }}>
          <img src="/chars/campfire.png" alt="" className="w-14 h-14 object-contain" draggable={false} />
        </div>
      </div>
    </div>
  );
}
