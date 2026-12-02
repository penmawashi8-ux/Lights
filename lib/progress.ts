// Adventure mode progress: tracks cleared levels per (pattern, size)
import type { PatternKey } from "@/lib/levels";
import type { BoardSize } from "@/lib/gameLogic";

const STORAGE_KEY = "pokotto_progress_v2";

// ボドゲ広場（boardgamecat.com）のゲームページに iframe で埋め込まれている。
// 埋め込みは別オリジンになるため、ブラウザによっては保存領域が
// 親サイトごとに切り分けられ、iframe で貯めた進行が
// 「別タブで大きく開く」を押した先のタブからは見えない。
// そこで親ページ経由で URL に載せて渡してもらい、ここで取り込む。
// 載るのは「どのパターンの何面をクリアしたか」だけ。
const HANDOFF_PARAM = "hs";
/** URL に載せられる長さの上限。これを超えるものは壊れている扱いにする。 */
const HANDOFF_MAX = 4000;

let adopted = false;

/** 受け取った内容が進行データの形をしているか。 */
function isProgressShape(value: unknown): value is ProgressData {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  for (const list of Object.values(value as Record<string, unknown>)) {
    if (!Array.isArray(list)) return false;
    if (list.some((n) => typeof n !== "number" || !Number.isInteger(n) || n < 0 || n > 999)) return false;
  }
  return true;
}

/**
 * URL に載って来た進行を、このタブの進行に混ぜる。
 *
 * 混ぜる（和を取る）ことにしているのは、直接開いて遊んだぶんを
 * 消さないため。クリア済みは増えるだけなので和で困らない。
 *
 * loadProgress から一度だけ呼ぶ。アプリが読むより先に取り込む必要があり、
 * 画面側の useEffect に任せると読み込み順で取りこぼすため。
 */
function adoptFromUrl(): void {
  if (adopted) return;
  adopted = true;
  try {
    const raw = new URLSearchParams(window.location.search).get(HANDOFF_PARAM);
    if (!raw || raw.length > HANDOFF_MAX) return;
    const incoming: unknown = JSON.parse(raw);
    if (!isProgressShape(incoming)) return;
    const current = readStored();
    const merged: ProgressData = { ...current };
    for (const [key, list] of Object.entries(incoming)) {
      merged[key] = Array.from(new Set([...(current[key] ?? []), ...list]));
    }
    saveProgress(merged);
  } catch {
    // 読めない内容なら無視する。このタブの進行はそのまま。
  }
}

function readStored(): ProgressData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return isProgressShape(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/** 親ページへ渡すための進行。何も無ければ空文字。 */
export function exportProgressState(): string {
  if (typeof window === "undefined") return "";
  const data = readStored();
  if (Object.keys(data).length === 0) return "";
  const body = JSON.stringify(data);
  return body.length > HANDOFF_MAX ? "" : body;
}

export type ProgressKey = `${PatternKey}_${BoardSize}`;
export type ProgressData = Record<string, number[]>;

export function makeProgressKey(pattern: PatternKey, size: BoardSize): string {
  return `${pattern}_${size}`;
}

export function loadProgress(): ProgressData {
  if (typeof window === "undefined") return {};
  adoptFromUrl();
  return readStored();
}

export function saveProgress(data: ProgressData): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch { /* quota / private browsing */ }
}

export function getClearedSet(data: ProgressData, pattern: PatternKey, size: BoardSize): Set<number> {
  const key = makeProgressKey(pattern, size);
  return new Set(data[key] ?? []);
}

export function markCleared(
  data: ProgressData,
  pattern: PatternKey,
  size: BoardSize,
  levelIndex: number,
): ProgressData {
  const key = makeProgressKey(pattern, size);
  const existing = new Set(data[key] ?? []);
  existing.add(levelIndex);
  return { ...data, [key]: Array.from(existing) };
}

export function getUnlockedUpTo(cleared: Set<number>): number {
  if (cleared.size === 0) return 0;
  return Math.min(99, Math.max(...Array.from(cleared)) + 1);
}

export function getTotalCleared(data: ProgressData): number {
  return Object.values(data).reduce((sum, arr) => sum + (arr?.length ?? 0), 0);
}
