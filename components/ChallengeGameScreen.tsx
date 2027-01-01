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
  plus: "上下左右と自分自身がON/OFFするよ！",
  x: "斜め4方向と自分自身がON/OFFするよ！",
  square: "周囲8マスと自分自身がON/OFFするよ！",
  rowcol: "同じ行・列の全マスがON/OFFするよ！",
  self: "自分自身だけがON/OFFするよ！",
};

interface Props {
  pattern: Pattern;
  boardSize: BoardSize;
  onChangeSettings: () => void;
}

function makePuzzle(boardSize: BoardSize, pattern: Pattern) {
  return generatePuzzle(boardSize, pattern);
}

export default function ChallengeGameScreen({ pattern, boardSize, onChangeSettings }: Props) {
  const moveLimit = boardSize * 4;

  const [board, setBoard]             = useState<boolean[][]>(() => makePuzzle(boardSize, pattern));
  const [showRules, setShowRules] = useState(false);
  const [moves, setMoves]             = useState(0);
  const [solved, setSolved]           = useState(false);
  const [failed, setFailed]           = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const remaining = moveLimit - moves;

  const newPuzzle = useCallback(() => {
    setBoard(makePuzzle(boardSize, pattern));
    setMoves(0);
    setSolved(false);
    setFailed(false);
    setCelebrating(false);
    setShowConfetti(false);
  }, [boardSize, pattern]);

  const handleCellClick = useCallback((row: number, col: number) => {
    if (solved || failed) return;
    setBoard((prev) => {
      const next = prev.map((r) => [...r]);
      for (const [r, c] of getAffectedCells(row, col, boardSize, pattern)) {
        next[r][c] = !next[r][c];
      }
      return next;
    });
    setMoves((m) => m + 1);
  }, [solved, failed, boardSize, pattern]);

  // Check win
  // 「あなたの記録」に数えてもらう
  useEffect(() => { if (solved) tellResult("", "w", ""); }, [solved]);
  useEffect(() => { if (failed) tellResult("", "", ""); }, [failed]);

  useEffect(() => {
    if (!solved && !failed && isSolved(board)) {
      setSolved(true);
      setCelebrating(true);
      setShowConfetti(true);
      const t = setTimeout(() => setCelebrating(false), 600);
      return () => clearTimeout(t);
    }
  }, [board, solved, failed]);

  // Check fail
  useEffect(() => {
    if (!solved && !failed && moves >= moveLimit) {
      setFailed(true);
    }
  }, [moves, moveLimit, solved, failed]);

  const remainingColor =
    remaining <= 3
      ? "text-[#4a3524]"
      : remaining <= Math.ceil(moveLimit * 0.4)
      ? "text-[#4a3524]"
      : "text-[#4a3524]";

  const barPercent = Math.max(0, (remaining / moveLimit) * 100);
  const barColor =
    remaining <= 3
      ? "bg-[#f49ab0]"
      : remaining <= Math.ceil(moveLimit * 0.4)
      ? "bg-[#ffcf4d]"
      : "bg-[#9fdc9f]";

  return (
    <div className="w-full max-w-sm mx-auto space-y-3 fade-in-up">
      {showConfetti && <Confetti />}

      {/* Clear popup */}
      {solved && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto px-6 py-4">
          <div className="fixed inset-0 bg-[#fffaf0] backdrop-blur-sm" />
          <div className="relative pop-in bg-[#ffcf4d] rounded-3xl p-6 m-auto text-center shadow-2xl border-4 border-[#4a3524] w-full max-w-xs">
            <p className="text-3xl font-black text-[#4a3524] drop-shadow-md">クリア！</p>
            <p className="text-[#4a3524] font-bold text-sm mt-1">
              {moves} 手使用・残り {remaining} 手
            </p>
            <button
              onClick={newPuzzle}
              className="mt-5 w-full py-3 bg-[#9fdc9f] active:scale-95 text-[#4a3524] font-black text-base rounded-2xl transition-all shadow-md border-b-2 border-[#4a3524]"
            >
              次のパズル
            </button>
            <NextGames />
          </div>
        </div>
      )}

      {/* Fail popup */}
      {failed && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto px-6 py-4">
          <div className="fixed inset-0 bg-[#fffaf0] backdrop-blur-sm" />
          <div className="relative pop-in bg-[#f49ab0] rounded-3xl p-6 m-auto text-center shadow-2xl border-4 border-[#4a3524] w-full max-w-xs">
            <p className="text-3xl font-black text-[#4a3524] drop-shadow-md">手数切れ！</p>
            <p className="text-[#4a3524] font-bold text-sm mt-1">
              {moveLimit} 手以内にクリアできなかった…
            </p>
            <div className="flex gap-3 mt-5">
              <button
                onClick={newPuzzle}
                className="flex-1 py-3 bg-[#fffaf0] hover:bg-[#fff3d6] active:scale-95 text-[#4a3524] font-black text-sm rounded-2xl transition-all border-2 border-[#4a3524]"
              >
                新しいパズル
              </button>
              <button
                onClick={() => {
                  setBoard(makePuzzle(boardSize, pattern));
                  setMoves(0);
                  setSolved(false);
                  setFailed(false);
                  setCelebrating(false);
                  setShowConfetti(false);
                }}
                className="flex-1 py-3 bg-[#ffcf4d] active:scale-95 text-[#4a3524] font-black text-sm rounded-2xl transition-all shadow-md border-b-2 border-[#4a3524]"
              >
                リトライ
              </button>
            </div>
            <NextGames />
          </div>
        </div>
      )}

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

        <div className="flex-1 mx-3 text-center">
          <div className="relative inline-block">
            <div className="absolute -top-2.5 left-6 w-2 h-5 bg-[#ffcf4d] rounded-full opacity-80" />
            <div className="absolute -top-2.5 right-6 w-2 h-5 bg-[#ffcf4d] rounded-full opacity-80" />
            <div className="bg-[#ffcf4d] rounded-2xl px-5 py-2.5 shadow-xl border-2 border-[#4a3524]">
              <p className="text-[#4a3524] font-black text-base leading-tight tracking-wide drop-shadow-md">
                チャレンジ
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

      {/* Move limit bar */}
      <div className="bg-[#ffd277] rounded-2xl px-4 py-3 shadow-md border-2 border-[#4a3524] space-y-1.5">
        <div className="flex justify-between items-baseline">
          <span className="text-[#4a3524] text-xs font-semibold">残り手数</span>
          <span className={`font-black text-2xl tabular-nums leading-tight ${remainingColor}`}>
            {remaining}
            <span className="text-xs font-bold text-[#4a3524] ml-1">/ {moveLimit}</span>
          </span>
        </div>
        <div className="w-full h-2.5 bg-[#d7eed0] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-200 ${barColor}`}
            style={{ width: `${barPercent}%` }}
          />
        </div>
      </div>

      {/* Info bar */}
      <div className="bg-[#ffd277] rounded-2xl px-4 py-2 flex items-center gap-2 shadow-md border-2 border-[#4a3524]">
        <div className="flex-1 min-w-0">
          <p className="text-[#4a3524] text-xs font-semibold">パターン</p>
          <p className="text-[#4a3524] font-bold text-sm leading-tight truncate">
            {PATTERN_LABELS[pattern]}
          </p>
        </div>
        <div className="w-px h-8 bg-[#9fdc9f]" />
        <div className="flex-1 min-w-0">
          <p className="text-[#4a3524] text-xs font-semibold">ヒント</p>
          <p className="text-[#4a3524] text-[11px] leading-tight">{PATTERN_HINTS[pattern]}</p>
        </div>
      </div>

      {/* Board */}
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

      {/* Bottom row */}
      <div className="flex items-end gap-2">
        <div className="flex-shrink-0 float-anim" style={{ animationDelay: "0.4s" }}>
          <img src="/chars/hedgehog.png" alt="" className="w-14 h-14 object-contain" draggable={false} />
        </div>
        <button
          onClick={newPuzzle}
          className="flex-1 py-3.5 bg-[#9fdc9f] active:scale-95 text-[#4a3524] font-black text-base rounded-2xl transition-all duration-150 shadow-lg border-b-4 border-[#4a3524]"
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
