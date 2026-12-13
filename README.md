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
| 1 | Playwright版の観点を決定的テストとして移植（77本） | 不要 | ✅ 完了 |
| 2 | 一部の観点（A-11・A-12・B-1-6）をエージェントでも実装し、決定的テストと比較 | Anthropic API | 🚧 進行中 |
| 3 | `e2e explore` による探索テストと観点表の突き合わせ | Anthropic API | ⏳ |
| 4 | 比較レポートのまとめ | - | ⏳ |

## 構成

```
e2e.config.ts               # e2e の設定（対象URL・ブラウザ・レポーター）
tests/hotel/*.e2e.ts        # HOTEL PLANISPHERE のテスト
tests/hotel/agent-compare.e2e.ts  # フェーズ2：エージェントとの比較（#agent）
pages/hotel/*.ts            # ページオブジェクト
test-data/*.ts              # テストデータ（料金表・境界値・ユーザーなど）
docs/test-viewpoints.md     # テスト観点表
.github/workflows/e2e.yml   # 決定的テストを CI で実行し、レポートを Pages に公開
```

テストにはタグを付けて分けています。

- `#deterministic`：AIを使わないテスト。CI で毎回実行します
- `#agent`：エージェントステップを使うテスト。モデルを呼ぶため、ローカルでのみ実行します

## Playwright からの移植で気づいた違い

[playwright-portfolio](https://github.com/Tsukimi-0919/playwright-portfolio) のテスト77本を e2e に移植した際に、つまずいた点・書き方が変わった点です。

| 項目 | Playwright | e2e | 対応 |
|---|---|---|---|
| ラベル・名前での要素の探し方 | `getByLabel` や `getByRole` の name は**部分一致**が既定 | **完全一致**が既定 | Playwright版と同じ探し方にしたい箇所は `{ exact: false }` を指定 |
| プルダウンの選択 `selectOption('no')` | 文字列を **value または表示名** として探す | 文字列は**表示名だけ**として探す（value の `no` が見つからずタイムアウトした） | `selectOption({ value: 'no' })` と value を明示 |
| `/` で始まるパス | `page.goto('/')` は baseURL（`/ja/`）からではなくドメイン直下 | `app.open('/')` も同じくドメイン直下（`/ja/` が外れた） | 引数なしの `app.open()` か、`/` で始めない相対パス（`plans.html`）を使う |
| 新しいタブで開く画面 | `waitForEvent('popup')` で新しい `Page` を受け取り、ページオブジェクトを作り直す | `browser.waitForPopup()` で開いたタブがそのまま操作対象になる | 予約画面の切り替えが短く書けるようになった |
| JS プロパティの検証 | `toHaveJSProperty('validity.valid', false)` | 対応するマッチャーがない | `browser.evaluate` でページ内の値を読み、`expect.poll` で待つ |
| `page` の扱い | `page` 1つで画面の操作・URL・CSSセレクタまで扱う | `app`（開く）・`screen`（要素を探す）・`browser`（タブ・URL・CSS）に役割が分かれている | ページオブジェクトに3つまとめて渡す |

### テスト設計の学び

最初のスモークテスト「トップページが表示される」は、`app.open('/')` で**間違ったページ（ドメイン直下）を開いていたのに成功していた**。
ドメイン直下のページのタイトルにも「HOTEL PLANISPHERE」が含まれていたためで、2本目のテスト（日本語のナビゲーションを探すテスト）が失敗して初めて気づいた。
「タイトルに含まれる」のようなゆるい確認だけでは、違う画面にいても通ってしまう。**正しい画面にいることを、その画面にしかない要素で確かめる**ことが大事だとわかった。

## 実行方法

Node.js 24.8 以上（または 22.22.3 以上）が必要です。Windows では WSL 上で実行します。

```bash
npm ci
npx e2e-web install chromium
npx e2e telemetry disable    # 匿名の利用データ送信をオフにする（任意）

npm test                     # 決定的テストのみ（AIモデル不要）
npm run test:ci              # 決定的テストのみ（CI と同じ）
npm run report               # HTML レポートを開く
```

### エージェントテスト（フェーズ2）

Anthropic の API キーが必要です。キーはファイルに書かず、実行するターミナルでだけ設定します。

```bash
read -rs ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY   # 入力した文字は画面に表示されない
npm run test:agent           # エージェントテストのみ
unset ANTHROPIC_API_KEY      # 終わったら消す
```

キーが設定されていないときは、エージェントテストはスキップされます。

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
