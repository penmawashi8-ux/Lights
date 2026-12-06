"use client";

import {
  Pattern, BoardSize,
  PATTERN_LABELS,
} from "@/lib/gameLogic";

interface SettingsPanelProps {
  pattern: Pattern;
  boardSize: BoardSize;
  title?: string;
  onPatternChange: (p: Pattern) => void;
  onBoardSizeChange: (s: BoardSize) => void;
  onStart: () => void;
  onBack: () => void;
}

function SelectGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: [T, string][];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold text-[#4a3524] tracking-wide">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, lbl]) => (
          <button
            key={v}
            onClick={() => onChange(v)}
            className={[ "px-3 py-2 rounded-xl text-sm font-bold transition-all duration-150 active:scale-95",
              value === v
                ? "bg-[#ffcf4d] text-[#4a3524] shadow-lg  border-2 border-[#4a3524]"
                : "bg-[#d7eed0] text-[#4a3524] hover:bg-[#d7eed0] border-2 border-[#4a3524]",
            ].join(" ")}
          >
            {lbl}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function SettingsPanel({
  pattern, boardSize,
  title = "フリーモード",
  onPatternChange, onBoardSizeChange, onStart, onBack,
}: SettingsPanelProps) {
  return (
    <div className="w-full max-w-sm mx-auto space-y-5 fade-in-up">
      {/* ヘッダー（もどるボタン＋タイトル） */}
      <div className="flex items-center gap-3">
        <button onClick={onBack}
          className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform">
          <div className="w-12 h-12 bg-[#9fdc9f] rounded-full flex items-center justify-center shadow-md border-2 border-[#4a3524]">
            <span className="text-[#4a3524] text-xl font-black">◀</span>
          </div>
          <span className="text-[#4a3524] text-xs font-bold">もどる</span>
        </button>

        <div className="flex-1 text-center">
          <div className="relative inline-block">
            <div className="absolute -top-2.5 left-6 w-2 h-5 bg-[#ffcf4d] rounded-full opacity-80" />
            <div className="absolute -top-2.5 right-6 w-2 h-5 bg-[#ffcf4d] rounded-full opacity-80" />
            <div className="bg-[#ffcf4d] rounded-2xl px-6 py-2.5 shadow-xl border-2 border-[#4a3524]">
              <p className="text-[#4a3524] font-black text-base drop-shadow-md">{title}</p>
            </div>
          </div>
        </div>
        <div className="w-12" />
      </div>

      {/* Character row */}
      <div className="flex items-end justify-around px-2">
        {[
          { src: "/chars/owl.png", label: "フクロウ", delay: "0s" },
          { src: "/chars/rabbit.png", label: "ウサギ", delay: "0.5s" },
          { src: "/chars/bear.png", label: "クマ", delay: "1s" },
          { src: "/chars/fox.png", label: "キツネ", delay: "1.5s" },
        ].map(({ src, label, delay }) => (
          <div key={label} className="flex flex-col items-center gap-1 float-anim" style={{ animationDelay: delay }}>
            <img src={src} alt={label} className="w-14 h-14 object-contain" draggable={false} />
          </div>
        ))}
      </div>

      {/* Settings card */}
      <div className="bg-[#9fdc9f] backdrop-blur-sm rounded-3xl p-5 space-y-5 border-2 border-[#4a3524] shadow-xl">
        <SelectGroup<Pattern>
          label="めくりパターン"
          options={Object.entries(PATTERN_LABELS) as [Pattern, string][]}
          value={pattern}
          onChange={onPatternChange}
        />
        <div className="border-t border-[#4a3524]" />
        <SelectGroup<BoardSize>
          label="ボードサイズ"
          options={([3, 4, 5, 6] as BoardSize[]).map((s) => [s, `${s}×${s}`])}
          value={boardSize}
          onChange={onBoardSizeChange}
        />
      </div>

      {/* Start button */}
      <button
        onClick={onStart}
        className="w-full py-4 bg-[#9fdc9f] active:scale-95 text-[#4a3524] font-black text-lg rounded-2xl transition-all duration-150 shadow-xl border-b-4 border-[#4a3524] flex items-center justify-center gap-2"
      >
        ゲームスタート
      </button>

      {/* Bottom characters */}
      <div className="flex items-end justify-around px-4">
        {[
          { src: "/chars/hedgehog.png", delay: "0.3s" },
          { src: "/chars/campfire.png", delay: "0.8s" },
          { src: "/chars/raccoon.png",  delay: "1.3s" },
        ].map(({ src, delay }) => (
          <div key={src} className="float-anim" style={{ animationDelay: delay }}>
            <img src={src} alt="" className="w-14 h-14 object-contain" draggable={false} />
          </div>
        ))}
      </div>
    </div>
  );
}
