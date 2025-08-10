# Claude Code Development Guide

## プロジェクト概要
役掛け二十一（Yakujack） - ブラックジャック×ポーカーのローグライクゲーム

## 開発環境
- TypeScript + Phaser.js
- Vite (dev server)
- 画面サイズ: 1100×720px

## 重要コマンド
```bash
# 開発サーバー起動
npm run dev

# TypeScript型チェック
npm run typecheck

# ビルド
npm run build
```

## プロジェクト構造
```
yakujack/
├── src/
│   ├── scenes/      # ゲームシーン
│   ├── models/      # ゲームモデル（Card, Deck等）
│   ├── systems/     # ゲームシステム（BJCalculator, PokerEvaluator等）
│   ├── ui/          # UIコンポーネント
│   └── data/        # ゲームデータ
├── docs/            # 設計ドキュメント
└── scripts/         # ユーティリティスクリプト
```

## 現在の実装状況
✅ 完了:
- 画面レイアウト設計
- HELPシステム
- アウトゲームフロー設計

⏳ 未実装:
- カードクラス
- デッキ管理システム
- BJ計算ロジック
- ポーカー役判定
- ゲームステート管理
- アクション処理

## 開発時の注意点
1. **コミット**: 明示的に要求された時のみ実行
2. **テスト**: 実装後は必ず `npm run typecheck` を実行
3. **スクリーンショット**: `python scripts/screenshot_simple.py` で確認可能
4. **デバッグ**: ブラウザコンソールでエラー確認

## ゲーム仕様の要点
- スコア = BJ合計（≤21） × ポーカー役の倍率
- 3ステージごとにショップ
- ジョブ: Seer, Rigger, Monarch
- ファントムカードやマーク機能などのイカサマ要素あり

## よく使うファイルパス
- メインシーン: `src/scenes/LayoutTestScene.ts`
- ゲーム設計: `docs/bj_poker.md`
- リソース定義: `docs/game_resources.md`
- アウトゲーム: `docs/outgame_flow.md`