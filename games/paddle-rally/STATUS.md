# 開発状況

## 実装済み
- PR-001〜007（ロジック src/engine.mjs、描画・入力 src/ui.mjs）。
- 単体テストとシミュレーション（tests/engine.test.mjs）。

## 未実装
- SPEC.md の未決事項すべて。

## 既知の不具合
- なし。

## 次の作業
- iPhone 実機で試遊し、球速・CPUの強さ・パドル幅を調整する。

## 最終テスト（2026-12-20）
- node tools/check.mjs: 全テスト合格。
- Playwright Chromium の iPhone 13 エミュレーションで開始・ドラッグ操作・失点表示・横はみ出しなし・実行エラーなしを確認。
- 未検証: iPhone 実機、WebKit（GitHub Actions で確認予定）、面白さ。
- 自動プレイでは、角度をつけて打ち返せば全シードでCPUに勝てる。まっすぐ返すだけではCPUがほぼ取り返す。
