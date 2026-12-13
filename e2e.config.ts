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
  ? { default: { model: anthropic('claude-sonnet-5-5') } }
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
