"use client";

import { useState, useEffect, useCallback } from "react";
import Board from "./Board";
import Confetti from "./Confetti";
import RulesSheet, { RulesButtonRow } from "./RulesSheet";
import { tellResult } from "@/lib/tellResult";
import NextGames from "./NextGames";
import {
  Pattern, BoardSize,
  PATTERN_LABELS,
  generatePuzzle, getAffectedCells, isSolved,
} from "@/lib/gameLogic";

const PATTERN_HINTS: Record<Pattern, string> = {
  plus: "タイルをタップすると、上下左右と自分自身の明かりがON/OFFするよ！",
  x: "タイルをタップすると、斜め4方向と自分自身の明かりがON/OFFするよ！",
  square: "タイルをタップすると、周囲8マスと自分自身の明かりがON/OFFするよ！",
  rowcol: "タイルをタップすると、同じ行・列の全ての明かりがON/OFFするよ！",
  self: "タイルをタップすると、自分自身の明かりだけがON/OFFするよ！",
};

interface GameScreenProps {
  pattern: Pattern;
  boardSize: BoardSize;
  onChangeSettings: () => void;
}

export default function GameScreen({ pattern, boardSize, onChangeSettings }: GameScreenProps) {
  const [board, setBoard] = useState<boolean[][]>(() =>
    generatePuzzle(boardSize, pattern)
  );
  const [showRules, setShowRules] = useState(false);
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const newPuzzle = useCallback(() => {
    setBoard(generatePuzzle(boardSize, pattern));
    setMoves(0);
    setSolved(false);
    setCelebrating(false);
    setShowConfetti(false);
  }, [boardSize, pattern]);

  const handleCellClick = useCallback((row: number, col: number) => {
    if (solved) return;
    setBoard((prev) => {
      const next = prev.map((r) => [...r]);
      const affected = getAffectedCells(row, col, boardSize, pattern);
      for (const [r, c] of affected) next[r][c] = !next[r][c];
      return next;
    });
    setMoves((m) => m + 1);
  }, [solved, boardSize, pattern]);

  // 「あなたの記録」に数えてもらう
  useEffect(() => { if (solved) tellResult("", "w", ""); }, [solved]);

  useEffect(() => {
    if (!solved && isSolved(board)) {
      setSolved(true);
      setCelebrating(true);
      setShowConfetti(true);
      const t = setTimeout(() => setCelebrating(false), 600);
      return () => clearTimeout(t);
    }
  }, [board, solved]);

  return (
    <div className="w-full max-w-sm mx-auto space-y-3 fade-in-up">
      {showConfetti && <Confetti />}

      {/* Top navigation */}
      <div className="flex items-center justify-between px-1">
        <button
          onClick={onChangeSettings}
          className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform"
        >
          <div className="w-12 h-12 bg-[#9fdc9f] rounded-full flex items-center justify-center shadow-md border-2 border-[#4a3524] overflow-hidden">
            <img src="/chars/owl.png" alt="メニュー" className="w-11 h-11 object-contain" draggable={false} />
          </div>
          <span className="text-[#4a3524] text-xs font-bold">メニュー</span>
        </button>

        {/* Wooden title sign */}
        <div className="flex-1 mx-3 text-center">
          <div className="relative inline-block">
            <div className="absolute -top-2.5 left-6 w-2 h-5 bg-[#ffcf4d] rounded-full opacity-80" />
            <div className="absolute -top-2.5 right-6 w-2 h-5 bg-[#ffcf4d] rounded-full opacity-80" />
            <div className="bg-[#ffcf4d] rounded-2xl px-5 py-2.5 shadow-xl border-2 border-[#4a3524]">
              <p className="text-[#4a3524] font-black text-base sm:text-lg leading-tight tracking-wide drop-shadow-md">
                ポコっとライト
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onChangeSettings}
          className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform"
        >
          <div className="w-12 h-12 bg-[#9fdc9f] rounded-full flex items-center justify-center shadow-md border-2 border-[#4a3524] overflow-hidden">
            <img src="/chars/fox.png" alt="設定" className="w-11 h-11 object-contain" draggable={false} />
          </div>
          <span className="text-[#4a3524] text-xs font-bold">設定</span>
        </button>
      </div>

      {/* 遊んでいる最中でもルールを読めるように */}
      <RulesButtonRow onClick={() => setShowRules(true)} />
      <RulesSheet open={showRules} onClose={() => setShowRules(false)} />

      {/* Info bar */}
      <div className="bg-[#ffd277] rounded-2xl px-4 py-2.5 flex items-center gap-2 shadow-md border-2 border-[#4a3524]">
        <div className="flex-1 min-w-0">
          <p className="text-[#4a3524] text-xs font-semibold">パターン</p>
          <p className="text-[#4a3524] font-bold text-sm leading-tight truncate">
            {PATTERN_LABELS[pattern]}
          </p>
        </div>
        <div className="float-anim flex-shrink-0">
          <img src="/chars/bear.png" alt="クマ" className="w-11 h-11 object-contain" draggable={false} />
        </div>
        <div className="w-px h-8 bg-[#9fdc9f]" />
        <div className="text-center w-14 flex-shrink-0">
          <p className="text-[#4a3524] text-xs font-semibold flex items-center justify-center gap-0.5">
            <img src="/icons/acorn.png" alt="" className="w-4 h-4 object-contain inline" />手数
          </p>
          <p className="text-[#4a3524] font-black text-2xl tabular-nums leading-tight">{moves}</p>
        </div>
      </div>

      {/* Clear popup overlay */}
      {solved && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto px-6 py-4">
          <div className="fixed inset-0 bg-[#fffaf0] backdrop-blur-sm" />
          <div className="relative pop-in bg-[#ffcf4d] rounded-3xl p-6 m-auto text-center shadow-2xl border-4 border-[#4a3524] w-full max-w-xs">
            <p className="text-3xl font-black text-[#4a3524] drop-shadow-md">全部ついた！クリア！</p>
            <p className="text-[#4a3524] font-bold text-sm mt-1">{moves} 手でクリアしました！</p>
            <button
              onClick={newPuzzle}
              className="mt-5 w-full py-3 bg-[#9fdc9f] active:scale-95 text-[#4a3524] font-black text-base rounded-2xl transition-all shadow-md border-b-2 border-[#4a3524]"
            >
              新しいパズル
            </button>
            <NextGames />
          </div>
        </div>
      )}

      {/* Board with side characters */}
      <div className="relative flex items-center justify-center py-1">
        <div className="absolute -left-3 top-1/2 -translate-y-1/2 select-none pointer-events-none float-anim">
          <img src="/chars/rabbit.png" alt="" className="w-16 h-16 object-contain" draggable={false} />
        </div>
        <Board board={board} size={boardSize} onCellClick={handleCellClick} celebrating={celebrating} />
        <div className="absolute -right-3 top-1/2 -translate-y-1/2 select-none pointer-events-none float-anim" style={{ animationDelay: "0.8s" }}>
          <img src="/chars/raccoon.png" alt="" className="w-16 h-16 object-contain" draggable={false} />
        </div>
      </div>

      {/* Board size label */}
      <div className="flex justify-center">
        <span className="bg-[#ffcf4d] text-[#4a3524] text-xs font-bold px-3 py-1 rounded-full shadow-md border-2 border-[#4a3524]">
          {boardSize}×{boardSize} ボード
        </span>
      </div>

      {/* Hint text */}
      <div className="bg-[#ffd277] rounded-2xl px-4 py-3 flex items-start gap-2.5 border-2 border-[#4a3524] shadow">
        <p className="text-[#4a3524] text-xs leading-relaxed">{PATTERN_HINTS[pattern]}</p>
      </div>

      {/* Bottom row */}
      <div className="flex items-end gap-2">
        <div className="flex-shrink-0 float-anim" style={{ animationDelay: "0.4s" }}>
          <img src="/chars/hedgehog.png" alt="" className="w-14 h-14 object-contain" draggable={false} />
        </div>
        <button
          onClick={newPuzzle}
          className="flex-1 py-3.5 bg-[#9fdc9f] active:scale-95 text-[#4a3524] font-black text-base rounded-2xl transition-all duration-150 shadow-lg border-b-4 border-[#4a3524] flex items-center justify-center gap-2"
        >
          新しいパズル
        </button>
        <div className="flex-shrink-0 float-anim" style={{ animationDelay: "1.2s" }}>
          <img src="/chars/campfire.png" alt="" className="w-14 h-14 object-contain" draggable={false} />
        </div>
      </div>
    </div>
  );
}
