# ローカルでの作業手順（Windows + WSL）

e2e は Windows では WSL 上で動かす必要がある。このリポジトリでは、次のように役割を分けている。

| 場所 | 役割 |
|---|---|
| Windows 側のクローン | ファイルの編集・コミット・push（いつもの VS Code） |
| WSL（Ubuntu）側のクローン `~/e2e-portfolio` | テストの実行だけ（エージェントテスト・探索テストを含む） |

WSL 側ではコミットしない。WSL 側は「GitHub から取ってきて動かす場所」と考える。

---

## 初回のセットアップ

### 1. Ubuntu を入れる（PowerShell）

```powershell
wsl --install -d Ubuntu
```

起動するとユーザー名とパスワードを聞かれる。このパスワードは `sudo` で使う。

> `wsl -l -v` で、`*`（既定）が docker-desktop になっていることがある。docker-desktop は Docker 専用でテストには使えないので、Ubuntu は `wsl -d Ubuntu` と名前を指定して起動する。

### 2. Node.js 24 を入れる（Ubuntu）

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
source ~/.bashrc
nvm install 24
node -v      # v24.x.x と出ればOK
```

「globally installed modules」の警告が出ても気にしなくてよい（WSL から Windows 側の npm が見えているだけ）。

### 3. リポジトリを WSL の中にクローンする

```bash
cd ~
git clone https://github.com/Tsukimi-0919/e2e-portfolio.git
cd e2e-portfolio
npm ci
npx e2e-web install chromium --with-deps   # 途中で sudo のパスワードを聞かれる
npx e2e telemetry disable                  # 匿名の利用データ送信をオフにする
npm test                                   # 決定的テストが全部緑になれば準備完了
```

> Windows 側のフォルダ（`/mnt/c/...` や `/mnt/e/...`）ではなく、WSL の中（`~`）にクローンする。Windows 側のフォルダを WSL から使うと、動きがかなり遅くなる。

---

## 毎回の手順

### Ubuntu の起動

- スタートメニューで「Ubuntu」を開く、または PowerShell で `wsl -d Ubuntu`
- PowerShell から入ると Windows 側のフォルダから始まることがあるので、まず `cd ~/e2e-portfolio`

### テストを動かす前に、必ず最新にする

```bash
cd ~/e2e-portfolio
git switch main          # PR のブランチを試すときは、そのブランチ名
git pull
git status -sb           # 1行目が「## main...origin/main」だけならOK
```

- `[behind 2]` などと出たら、GitHub のほうが新しい。`git pull` をやり直す
- `package.json` が変わったときは `npm ci` も実行する

### テストを動かす

```bash
npm test                 # 決定的テスト（AIなし）
npm run report           # HTML レポートを開く
```

### エージェントテスト・探索テスト（AIを使う）

Anthropic の API キーはファイルに書かず、そのターミナルでだけ設定する。

```bash
read -rs ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY   # 貼り付けても表示されない。貼ったら Enter
npm run test:agent                                       # エージェントテスト
npx e2e explore '（ゴール）' --max-steps 3 --reporter list,markdown   # 探索テスト
unset ANTHROPIC_API_KEY                                  # 終わったら消す
```

- `unset` しなくても、ターミナルを閉じればキーは消える
- 探索テストは1回 0.3〜0.9 ドルかかった。`--max-steps` を小さくすると安く済む
- キーはパスワード管理アプリに保存する。Claude Console は前払いで、自動チャージをオフ、月の使用額の上限を設定している

---

## ブランチの状態を見る

- **ターミナルで**：`git status -sb`
- **VS Code で見たいとき**：Ubuntu で `cd ~/e2e-portfolio && code .`（`code` と `.` の間にスペース）
  - 新しいウィンドウの左下に「WSL: Ubuntu」と出れば、WSL 側のフォルダを開けている
  - 「制限モード」の帯が出たら「管理」→「信頼する」にすると、左下にブランチ名が出る
  - Windows の VS Code でターミナルを「wsl」に切り替えただけでは、フォルダは Windows 側のまま

---

## つまずいたことと解決方法

### `npm error Missing script: "test:agent"`

WSL 側のクローンが古い（push する前の状態、または別のブランチ）。

```bash
git status -sb
git log --oneline -1     # GitHub の最新のコミットと同じか確認する
```

### `git switch` で「Already on」と出るのに中身が古い

WSL 側で `git switch -c <ブランチ名>` を実行してしまい、**同じ名前の空のブランチ**が WSL の中だけにできていた。WSL 側には自分の変更がないので、消して取り直す。

```bash
git fetch origin
git switch main
git branch -D <ブランチ名>
git switch <ブランチ名>   # GitHub の同じ名前のブランチを自動で取ってくる
```

### `git pull` が途中で止まる（`untracked working tree files would be overwritten`）

WSL 側にだけある（まだ Git で管理していない）ファイルと、GitHub から来るファイルがぶつかっている。
今回は、WSL 側で作ったエージェントの録画キャッシュ（`.e2e/cache`）を Windows 側にコピーしてコミットしたため、WSL 側の同じファイルとぶつかった。中身は同じだったので、WSL 側のものを消してから pull した。

```bash
git status               # Untracked files に何があるか確認する
rm -rf .e2e/cache        # GitHub と同じ中身だと確認できたものだけ消す
git pull
```

### AI SDK の警告「thinking cannot be disabled for claude-sonnet-5-5」

想定どおりの警告。`e2e.config.ts` で思考（thinking）をオフにしようとしているが、Sonnet 5.5 はオフにできず、いちばん軽い設定で動く。理由は `e2e.config.ts` のコメントを参照。
