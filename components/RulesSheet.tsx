"use client";

import { useEffect } from "react";

/**
 * あそびかた。
 *
 * これまでルールの説明がどこにも無く、「押すと周りも一緒に変わる」という
 * このゲームのいちばん大事なところを、遊びながら気づいてもらう作りだった。
 * モード選択からも、遊んでいる最中からも読めるようにする。
 *
 * パターンの説明は lib/gameLogic.ts の getAffectedCells と揃えること。
 */

type Section = { title: string; lines: string[] };

const SECTIONS: Section[] = [
  {
    title: "ひとことで言うと",
    lines: [
      "マスを押して、全部のマスを光らせたらクリアです。",
      "ただし押したマスだけでなく、その周りのマスも一緒に切り替わります。ここがこのゲームの肝です。",
    ],
  },
  {
    title: "押すとどうなるか",
    lines: [
      "消えているマスは光り、光っているマスは消えます。押すたびに入れ替わります。",
      "どのマスが一緒に変わるかは、選んだパターンで決まります。",
    ],
  },
  {
    title: "パターン",
    lines: [
      "プラス型（＋）… 押したマスと、上下左右の4マス。",
      "X型（×）… 押したマスと、ななめ4方向のマス。",
      "四角型（■）… 押したマスと、まわりを囲む8マス。",
      "同行同列 … 押したマスと同じ行・同じ列のマス全部。",
    ],
  },
  {
    title: "知っておくと一気に楽になること",
    lines: [
      "同じマスを2回押すと、元どおりになります。つまり、どのマスも「押す」か「押さない」かのどちらかしかありません。",
      "そして押す順番は結果に関係ありません。順番を考える必要はなく、「どのマスを押すか」の組み合わせだけを探せばよいことになります。",
      "だから手詰まりはありません。行き止まったと思っても、押し直せば必ず戻れます。",
    ],
  },
  {
    title: "解きかたの手順（プラス型）",
    lines: [
      "1. いちばん上の行はいったん放っておき、2行目から順に「すぐ上のマスが消えていたら、そのマスを押す」を繰り返します。",
      "2. いちばん下の行まで来ると、消えているのは下の行だけになります。",
      "3. 下の行の消え方を見て、いちばん上の行の押し方を決め、もう一度1からやり直すと消えます。",
      "この手順は「追いかけ法」と呼ばれます。慣れると3×3や4×4はほぼ手が止まりません。",
    ],
  },
  {
    title: "3つのモード",
    lines: [
      "フリーモード … パターンと大きさを自分で選んで、好きなだけ遊べます。手数制限はありません。",
      "チャレンジモード … 決められた手数以内にそろえます。",
      "冒険モード … ステージを順番に進んでいきます。",
    ],
  },
];

export default function RulesSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4a3524]/65 px-4 py-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="あそびかた"
        className="w-full max-w-sm max-h-[86vh] overflow-y-auto rounded-3xl bg-[#fffaf0]
          border-2 border-[#4a3524] p-5 shadow-2xl text-[#4a3524]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-black text-xl">あそびかた</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="あそびかたを閉じる"
            className="px-3 py-1.5 rounded-xl bg-[#ffd277] border-2 border-[#4a3524]
              text-sm font-bold active:scale-95 transition-transform"
          >
            閉じる
          </button>
        </div>

        <div className="space-y-4">
          {SECTIONS.map(sec => (
            <div key={sec.title}>
              <p className="font-black text-sm mb-1 border-l-[6px] border-[#4a3524] pl-2">
                {sec.title}
              </p>
              {sec.lines.map((line, i) => (
                <p key={i} className="text-sm leading-relaxed font-medium mb-1">
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** どの画面にも同じ見た目で置ける「あそびかた」ボタン。右寄せの細い行に置く。 */
export function RulesButtonRow({ onClick }: { onClick: () => void }) {
  return (
    <div className="flex justify-end px-1">
      <button
        type="button"
        onClick={onClick}
        className="px-3.5 py-1.5 rounded-full bg-[#ffd277] border-2 border-[#4a3524]
          text-[#4a3524] text-xs font-bold shadow-md active:scale-95 transition-transform"
      >
        ？ あそびかた
      </button>
    </div>
  );
}
