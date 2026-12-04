# 数独

https://masatakeya.github.io/sudoku/ で遊べます。

方眼ノートに鉛筆と赤ペンで解く感覚の数独です。React + Vite + Tailwind CSS で作っています。

## 遊び方

- マスを選んで数字を書く（数字キーでも入力できます）
- 間違えると赤ペンで線が引かれます。ミスが3回になると終了です
- メモ（N）で候補を鉛筆書きできます。「候補をすべてメモする」で一括入力もできます
- 戻す（⌘Z / Ctrl+Z）、消す（Delete）、ヒント（H）、矢印キーで移動
- 途中の盤面は自動保存されます。ヒントなしでクリアすると、難しさごとの最速タイムが記録されます

## 開発

```sh
npm install
npm run dev     # 開発サーバー
npm run build   # 本番ビルド
npm run lint
node scripts/check-sudoku.mjs   # 問題生成の検証（解が一つか、速度）
```

main に push すると GitHub Actions がビルドして GitHub Pages に公開します（`.github/workflows/deploy.yml`）。

## 構成

- `src/lib/sudoku.js` — 解く・数える・問題を作る（ビットマスクと MRV）
- `src/game/gameReducer.js` — ゲームの状態遷移（入力・メモ・Undo・ヒント・勝敗）
- `src/game/useGame.js` — 自動保存、タイマー、キーボード操作
- `src/components/` — 盤面、操作パネル、結果表示（花丸）
