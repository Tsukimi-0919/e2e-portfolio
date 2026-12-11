import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { htmlReporter } from '@e2e-dev/html-reporter';

/**
 * e2e-portfolio の設定
 *
 * - フェーズ1（今）：AIモデルなし。決定的テスト（screen ロケータ + expect）だけを動かす。
 * - フェーズ2：Anthropic API を入れたら、下の agents のコメントを外す。
 */

const app = {
  // HOTEL PLANISPHERE（テスト自動化練習サイト）
  // 注意：app.open('/plans.html') のように / で始めるとドメイン直下になる。
  //       日本語版のページは app.open('/ja/plans.html') のように /ja/ から書く。
  url: process.env.APP_URL ?? 'https://hotel-example-site.takeyaqa.dev/ja/',
};

export default {
  // フェーズ2で有効にする（npm i -D ai @ai-sdk/anthropic と ANTHROPIC_API_KEY が必要）
  // agents: { default: { model: anthropic('claude-haiku-5-5') } },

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
