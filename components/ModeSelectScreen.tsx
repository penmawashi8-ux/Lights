"use client";

import { useState } from "react";
import RulesSheet from "./RulesSheet";

export default function ModeSelectScreen({
  onFreeMode,
  onChallenge,
  onAdventure,
}: {
  onFreeMode: () => void;
  onChallenge: () => void;
  onAdventure: () => void;
}) {
  const [showRules, setShowRules] = useState(false);
  return (
    <div className="w-full max-w-sm mx-auto space-y-6 fade-in-up">
      {/* 木の看板タイトル */}
      <div className="text-center space-y-2" data-embed-hide>
        <div className="relative inline-block">
          <div className="absolute -top-3 left-8 w-2.5 h-6 bg-[#ffcf4d] rounded-full opacity-80" />
          <div className="absolute -top-3 right-8 w-2.5 h-6 bg-[#ffcf4d] rounded-full opacity-80" />
          <div className="bg-[#ffcf4d] rounded-3xl px-8 py-3.5 shadow-2xl border-2 border-[#4a3524]">
            <h1 className="text-[#4a3524] font-black text-2xl tracking-wide drop-shadow-lg">
              ポコっとライト
            </h1>
          </div>
        </div>
        <p className="text-[#4a3524] text-sm font-medium">全部のマスを光らせよう！</p>
      </div>

      {/* キャラクター列 */}
      <div className="flex items-end justify-around px-2">
        {[
          { src: "/chars/owl.png",    label: "フクロウ", delay: "0s" },
          { src: "/chars/rabbit.png", label: "ウサギ",   delay: "0.5s" },
          { src: "/chars/bear.png",   label: "クマ",     delay: "1s" },
          { src: "/chars/fox.png",    label: "キツネ",   delay: "1.5s" },
        ].map(({ src, label, delay }) => (
          <div key={label} className="flex flex-col items-center gap-1 float-anim" style={{ animationDelay: delay }}>
            <img src={src} alt={label} className="w-14 h-14 object-contain" draggable={false} />
          </div>
        ))}
      </div>

      {/* モード選択カード */}
      <div className="space-y-3 px-1">
        {/* フリーモード */}
        <button
          onClick={onFreeMode}
          className="w-full bg-[#9fdc9f] border-2 border-[#4a3524] rounded-2xl p-5 flex items-center gap-4 active:scale-95 transition-all duration-150 shadow-xl"
        >
          <div className="text-left">
            <p className="text-[#4a3524] font-black text-xl">フリーモード</p>
            <p className="text-[#4a3524] text-sm mt-0.5">パターン・サイズを自分で選んで<br />自由にあそぶ</p>
          </div>
          <span className="ml-auto text-[#4a3524] text-xl font-black">▶</span>
        </button>

        {/* チャレンジモード */}
        <button
          onClick={onChallenge}
          className="w-full bg-[#fffaf0] border-2 border-[#4a3524] rounded-2xl p-5 flex items-center gap-4 active:scale-95 transition-all duration-150 shadow-xl"
        >
          <div className="text-left">
            <p className="text-[#4a3524] font-black text-xl">チャレンジモード</p>
            <p className="text-[#4a3524] text-sm mt-0.5">手数制限あり！<br />限られた手数でクリアできるか？</p>
          </div>
          <span className="ml-auto text-[#4a3524] text-xl font-black">▶</span>
        </button>

        {/* 冒険モード */}
        <button
          onClick={onAdventure}
          className="w-full bg-[#ffcf4d] border-2 border-[#4a3524] rounded-2xl p-5 flex items-center gap-4 active:scale-95 transition-all duration-150 shadow-xl"
        >
          <div className="text-left">
            <p className="text-[#4a3524] font-black text-xl">冒険モード</p>
            <p className="text-[#4a3524] text-sm mt-0.5">全1600ステージに挑戦！<br />パターン×サイズ×100問</p>
          </div>
          <span className="ml-auto text-[#4a3524] text-xl font-black">▶</span>
        </button>
      </div>

      {/* 下部キャラクター */}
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

      {/* あそびかた */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setShowRules(true)}
          className="px-5 py-2.5 rounded-2xl bg-[#ffd277] border-2 border-[#4a3524] text-[#4a3524] text-sm font-black active:scale-95 transition-all duration-150"
        >
          ？ あそびかた
        </button>
      </div>
      <RulesSheet open={showRules} onClose={() => setShowRules(false)} />

      {/* トップへ戻るボタン */}
      <div className="flex justify-center pt-1">
        <a
          href="https://boardgamecat.com"
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#ffcf4d] border-2 border-[#4a3524] text-[#4a3524] text-sm font-black active:scale-95 transition-all duration-150"
        >
          ◀ トップへ戻る
        </a>
      </div>
    </div>
  );
}
