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
