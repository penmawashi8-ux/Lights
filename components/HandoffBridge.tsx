'use client';

// ボドゲ広場の「別タブで大きく開く」を押したとき、iframe で遊んでいた続きから
// 始められるようにするための橋渡し。
//
// このゲームは boardgamecat.com のページに iframe で埋め込まれている。
// iframe は poko.boardgamecat.com、親は boardgamecat.com で、
// 同じドメインの下だが別オリジンである。ブラウザによっては埋め込みの
// 保存領域を親サイトごとに切り分けるため、iframe で貯めたクリア状況が
// 同じURLを直接開いたタブからは見えない。
//
// そこで保存領域の共有に頼らず、親ページ経由でURLに載せて渡す。
//   親 → こちら : { type: 'bodoge:whoami' }
//   こちら → 親 : { type: 'bodoge:session', state: '<進行>' }
// 受け取りは lib/progress.ts 側（アプリが読むより先に取り込む必要があるため）。
//
// 渡すのは「どのパターンの何面をクリアしたか」だけで、個人を示すものは含まない。

import { useEffect } from 'react';
import { exportProgressState } from '@/lib/progress';

/** 親ページへ知らせるときの合図。ボドゲ広場側と揃えること。 */
const TELL = 'bodoge:session';
/** 親ページから「今だれ？」と聞かれるときの合図。 */
const ASK = 'bodoge:whoami';

function inIframe(): boolean {
  try {
    return window.parent !== window;
  } catch {
    return true;
  }
}

export default function HandoffBridge() {
  useEffect(() => {
    if (!inIframe()) return;

    // 同じ内容を送り続けない。親は受け取るたびにリンクを作り直すため。
    let lastSent: string | null = null;

    const tell = (force = false) => {
      const state = exportProgressState();
      if (!force && state === lastSent) return;
      lastSent = state;
      try {
        // 宛先オリジンは絞らない（'*'）。親がどのオリジンかは iframe からは
        // 読めず、ボドゲ広場は www 付きでも開けるため。
        // 親の受け取り側はこちらのオリジンを確認してから使う。
        window.parent.postMessage({ type: TELL, state }, '*');
      } catch {
        // 親に届かなくても遊ぶぶんには支障がない
      }
    };

    tell(true);

    // 面をクリアするたびに知らせたい。クリアは画面側の状態変化なので
    // ここからは見えず、保存領域を定期的に見にいくのがいちばん確実。
    // 内容が変わったときしか送らないので負担にならない。
    const timer = setInterval(() => tell(), 1500);

    // 親から聞かれたときにも答える。iframe の読み込みが終わった合図は
    // 親側のほうが確実に取れるため。
    const onMessage = (ev: MessageEvent) => {
      if (ev.data && typeof ev.data === 'object' && (ev.data as { type?: unknown }).type === ASK) {
        tell(true);
      }
    };
    window.addEventListener('message', onMessage);

    return () => {
      clearInterval(timer);
      window.removeEventListener('message', onMessage);
    };
  }, []);

  return null;
}
