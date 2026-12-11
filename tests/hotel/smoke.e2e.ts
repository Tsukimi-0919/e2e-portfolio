import { test } from '@e2e-dev/web';
import { describe, expect } from 'e2e';

/**
 * HOTEL PLANISPHERE スモークテスト（決定的テスト・AIなし）
 *
 * e2e の書き方に慣れるための最初の1本。
 * 本格的なテストは docs/test-viewpoints.md の観点表をもとに追加していく。
 */
describe('HOTEL PLANISPHERE スモーク', { tags: ['deterministic', 'smoke'] }, () => {
  test('トップページが表示される', async ({ app, browser }) => {
    // app.url（/ja/）を開く。app.open('/') はドメイン直下（言語選択前のページ）になるので使わない
    await app.open();
    await expect(browser).toHaveTitle(/HOTEL PLANISPHERE/);
  });

  test('ナビゲーションから宿泊予約ページへ移動できる', async ({ app, screen, browser }) => {
    await app.open();
    // e2e はデフォルトで完全一致・大文字小文字区別（Playwright は部分一致）
    await screen.getByRole('link', '宿泊予約').tap();
    await expect(browser).toHaveURL(/plans\.html/);
  });
});
