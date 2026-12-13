# Game Forge

iPhone Safari 向けブラウザゲームの開発拠点。

- [試遊・環境テスト](https://akisumann.github.io/game-forge/)
- [ブラウザ診断](https://akisumann.github.io/game-forge/tools/diagnostics.html)
- [AI開発ルール](AGENTS.md)
- [開発手順](docs/DEVELOPMENT.md)
- [ゲーム仕様書テンプレート](docs/GAME_TEMPLATE.md)
- [自動テスト結果](https://github.com/akisumann/game-forge/actions)

Node.js 22 で `node tools/check.mjs` を実行すると、共通コードと個別ゲームの構文チェック・自動テストを実行する。追加パッケージ不要。

ゲームは games/<game-id>/ に個別に配置する。現時点でゲーム本体は未制作。公開リポジトリのため秘密情報を保存しない。

## 追加の開発ツール
- `node tools/benchmark.mjs` : 合成シナリオの1000回試行・統計・性能測定
- GitHub Actions: 基本テスト、性能測定、Playwright WebKit によるスマホ相当の自動操作
- ゲーム本体と基本テストは外部パッケージ不要。ブラウザ自動操作だけ Playwright を使用する。
- 仕様ごとの自動プレイやバランス指標はゲーム制作時に追加する。
