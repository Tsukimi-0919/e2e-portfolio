import type { TestFixtures } from 'e2e';
import type { WebFixtures } from '@e2e-dev/web';

export type App = TestFixtures['app'];
export type Screen = TestFixtures['screen'];
export type Browser = WebFixtures['browser'];
export type Locator = ReturnType<Screen['getByRole']>;

/**
 * ページオブジェクトに渡す fixture。
 * Playwright の `page` の代わりに、e2e では役割ごとに分かれた fixture を使う。
 * - app：アプリを開く（app.open）
 * - screen：画面の要素を探す（getByRole / getByLabel など）
 * - browser：ブラウザ固有の操作（CSSセレクタ、タブ、URL、ページ内のJS実行）
 */
export interface Hotel {
  app: App;
  screen: Screen;
  browser: Browser;
}

/**
 * Playwright の getByLabel / getByRole の name は「部分一致」が既定だが、
 * e2e は「完全一致」が既定。Playwright版と同じ探し方にしたい箇所で使う。
 */
export const partial = { exact: false } as const;
