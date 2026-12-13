import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { htmlReporter } from '@e2e-dev/html-reporter';
import { anthropic } from '@ai-sdk/anthropic';

/**
 * e2e-portfolio の設定
 *
 * - 決定的テスト（#deterministic）：AIモデルなし。CI でもローカルでも動く。
 * - エージェントテスト（#agent）：Anthropic のモデルを使う。
 *   環境変数 ANTHROPIC_API_KEY があるときだけモデルを設定する。
 *   キーはファイルに書かず、ローカルのターミナルでだけ設定する（CI には置かない）。
 */

const agents = process.env.ANTHROPIC_API_KEY
  ? {
      default: {
        model: anthropic('claude-sonnet-5-5'),
        // Sonnet 5.5 の思考ブロック（thinking）は、作られたときの会話・ツール一覧に結びついている。
        // e2e 0.26.1 では、ステップの途中でツール一覧が変わると、過去の思考ブロックを送り直して
        // 「Invalid `signature` in `thinking` block」で失敗することがあった。
        // Sonnet 5.5 は思考を完全にはオフにできず、この指定でいちばん軽い 'between_tools' になる
        // （AI SDK が警告を出す）。この設定にしてからは、上のエラーは出ていない。
        providerOptions: { anthropic: { thinking: { type: 'disabled' } } },
      },
    }
  : undefined;

const app = {
  // HOTEL PLANISPHERE（テスト自動化練習サイト）
  // 注意：app.open('/plans.html') のように / で始めるとドメイン直下になる。
  //       日本語版のページは app.open('/ja/plans.html') のように /ja/ から書く。
  url: process.env.APP_URL ?? 'https://hotel-example-site.takeyaqa.dev/ja/',
};

export default {
  ...(agents ? { agents } : {}),

  tests: ['tests/**/*.e2e.ts'],
  targets: [
    {
      name: 'chromium',
      engine: web({ locale: 'ja-JP', timezoneId: 'Asia/Tokyo' }),
      app,
    },
  ],
  timeout: 60_000,
  workers: 2,
  reporters: ['list', 'junit', htmlReporter({ media: 'embed', outputFile: 'e2e-report/index.html' })],
  video: 'retain-on-failure',
} satisfies E2EConfig;
