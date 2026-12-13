import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { PlansPage } from '../../pages/hotel/PlansPage.ts';

describe('宿泊予約', { tags: ['deterministic'] }, () => {
  test('「お得な特典付きプラン」の予約画面が新規ウィンドウで開く', async ({ app, screen, browser }) => {
    const plansPage = new PlansPage({ app, screen, browser });
    await plansPage.goto();
    const reservePage = await plansPage.reserve('お得な特典付きプラン');

    await expect(reservePage.planName).toHaveText('お得な特典付きプラン');
  });

  describe('確認のご連絡の選択で入力欄が切り替わる', () => {
    test('メールを選ぶとメールアドレス欄だけが表示される', async ({ app, screen, browser }) => {
      const plansPage = new PlansPage({ app, screen, browser });
      await plansPage.goto();
      const reservePage = await plansPage.reserve('お得な特典付きプラン');

      await reservePage.selectContact('email');

      await expect(reservePage.email).toBeVisible();
      await expect(reservePage.email).toBeEnabled();
      await expect(reservePage.tel).toBeHidden();
    });

    test('電話を選ぶと電話番号欄だけが表示される', async ({ app, screen, browser }) => {
      const plansPage = new PlansPage({ app, screen, browser });
      await plansPage.goto();
      const reservePage = await plansPage.reserve('お得な特典付きプラン');

      await reservePage.selectContact('tel');

      await expect(reservePage.tel).toBeVisible();
      await expect(reservePage.tel).toBeEnabled();
      await expect(reservePage.email).toBeHidden();
    });
  });
});
