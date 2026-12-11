# e2e-portfolio

[e2e](https://e2e.com/)（AIエージェント対応のE2Eテストランナー）を使った自動テストの学習ポートフォリオです。
[playwright-portfolio](https://github.com/Tsukimi-0919/playwright-portfolio) と**同じテスト対象・同じテスト観点**を e2e で実装し、従来型の決定的テストとAIエージェント型テストを比較します。

- テスト対象：[HOTEL PLANISPHERE](https://hotel-example-site.takeyaqa.dev/ja/)（テスト自動化練習サイト）
- テストレポート：https://tsukimi-0919.github.io/e2e-portfolio/ （main への push ごとに更新）

## このリポジトリで示したいこと

1. Playwright で書いたテストを e2e へ移植できる（決定的テスト）
2. 同じ観点を自然言語のエージェントステップ（`agent.act` / `agent.assert`）で実装し、違いを説明できる
3. 安定性・実行時間・モデルのコスト・保守のしやすさを比較し、使い分けの判断ができる

## 進め方

| フェーズ | 内容 | AIモデル | 状態 |
|---|---|---|---|
| 1 | Playwright版の観点を決定的テストとして移植 | 不要 | 🚧 進行中 |
| 2 | 同じ観点をエージェントステップで実装、録画キャッシュの効果を記録 | Anthropic API | ⏳ |
| 3 | `e2e explore` による探索テストと観点表の突き合わせ | Anthropic API | ⏳ |
| 4 | 比較レポートのまとめ | - | ⏳ |

## 構成

```
e2e.config.ts               # e2e の設定（対象URL・ブラウザ・レポーター）
tests/hotel/*.e2e.ts        # HOTEL PLANISPHERE のテスト
docs/test-viewpoints.md     # テスト観点表
.github/workflows/e2e.yml   # 決定的テストを CI で実行し、レポートを Pages に公開
```

テストにはタグを付けて分けています。

- `#deterministic`：AIを使わないテスト。CI で毎回実行します
- `#agent`：エージェントステップを使うテスト。モデルを呼ぶため、ローカルでのみ実行します

## 実行方法

Node.js 24.8 以上（または 22.22.3 以上）が必要です。Windows では WSL 上で実行します。

```bash
npm ci
npx e2e-web install chromium
npx e2e telemetry disable    # 匿名の利用データ送信をオフにする（任意）

npm test                     # すべてのテスト
npm run test:ci              # 決定的テストのみ（CI と同じ）
npm run report               # HTML レポートを開く
```

## セキュリティ

公開リポジトリとして、次の対策をしています（詳しくは [SECURITY.md](SECURITY.md)）。

- API キーなどのシークレットはコミットせず、CI にも置かない
- GitHub Actions は権限を最小限にし、外部 action をコミット SHA で固定
- 依存パッケージのインストールスクリプトを無効化し、Dependabot で更新を管理
- エージェントの録画キャッシュ（`.e2e/cache/`）は、中身を確認してからコミットする

## 使用技術

- e2e 0.26.1 / @e2e-dev/web 0.17.2（1.0 前のため、バージョンを固定しています）
- TypeScript
- GitHub Actions / GitHub Pages
