# 開発状況

## 実装済み
- SD-001〜006（ロジック src/engine.mjs、描画・入力 src/ui.mjs）。
- 単体テストとシミュレーション（tests/engine.test.mjs）。

## 未実装
- SPEC.md の未決事項すべて。

## 既知の不具合
- なし。

## 次の作業
- iPhone 実機で試遊し、隕石の数・速さ、CPUのミス率を調整する。

## 最終テスト（2026-12-20）
- node tools/check.mjs: 全テスト合格。
- Playwright Chromium の iPhone 13 エミュレーションで開始・長押し上昇・得点・横はみ出しなし・実行エラーなしを確認。
- 未検証: iPhone 実機、WebKit（GitHub Actions で確認予定）、面白さ。
- 自動プレイ（CPUと同じ判断をミスなしで行う）では30シード中ほとんどで勝利、CPUは1試合あたり約5〜11点。
