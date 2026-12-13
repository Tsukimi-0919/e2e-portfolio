import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { LoginPage } from '../../pages/hotel/LoginPage.ts';
import { PlansPage } from '../../pages/hotel/PlansPage.ts';
import { Header } from '../../pages/hotel/Header.ts';
import type { Hotel } from '../../pages/hotel/types.ts';
import { hotelUsers, type HotelUser } from '../../test-data/hotel-users.ts';
import { visiblePlans, planId } from '../../test-data/plan-visibility.ts';

/**
 * 会員ランクによるプランの見え方（docs/test-viewpoints.md の C-1〜C-7）
 */

async function loginAs(hotel: Hotel, user: HotelUser) {
  const loginPage = new LoginPage(hotel);
  await loginPage.goto();
  await loginPage.login(user.email, user.password);
  await expect(hotel.browser).toHaveURL(/mypage\.html/);
}

/** 表示順は問わず、見えるプランの集合が期待どおりかを確かめる */
async function expectVisiblePlans(hotel: Hotel, expected: string[]) {
  const plansPage = new PlansPage(hotel);
  await plansPage.goto();
  await expect(plansPage.planNames).toHaveCount(expected.length);
  expect((await plansPage.visiblePlanNames()).sort()).toEqual([...expected].sort());
}

const generalUser = hotelUsers.find((u) => u.rank === '一般会員')!;

describe('C. 会員ランクによるプランの見え方', { tags: ['deterministic'] }, () => {
  describe('プラン一覧', () => {
    test(`C-1 未ログインでは${visiblePlans.未ログイン.length}プランが表示される`, async ({ app, screen, browser }) => {
      await expectVisiblePlans({ app, screen, browser }, visiblePlans.未ログイン);
    });

    for (const user of hotelUsers) {
      const expected = visiblePlans[user.rank];
      const id = user.rank === '一般会員' ? 'C-2' : 'C-3';
      test(`${id} ${user.rank}（${user.email}）では${expected.length}プランが表示される`, async ({ app, screen, browser }) => {
        const hotel = { app, screen, browser };
        await loginAs(hotel, user);
        await expectVisiblePlans(hotel, expected);
      });
    }
  });

  describe('URLを直接開いたとき', () => {
    test('C-4 未ログインでディナー付きプランの予約画面を開くとトップページに戻される', async ({ browser }) => {
      await browser.goto(`reserve.html?plan-id=${planId.ディナー付きプラン}`);

      await expect(browser).toHaveURL(/\/index\.html$/);
    });

    test('C-5 一般会員でプレミアムプランの予約画面を開くとトップページに戻される', async ({ app, screen, browser }) => {
      await loginAs({ app, screen, browser }, generalUser);

      await browser.goto(`reserve.html?plan-id=${planId.プレミアムプラン}`);

      await expect(browser).toHaveURL(/\/index\.html$/);
    });

    test('C-6 ログイン中に会員登録画面を開くとトップページに戻される', async ({ app, screen, browser }) => {
      await loginAs({ app, screen, browser }, generalUser);

      await browser.goto('signup.html');

      await expect(browser).toHaveURL(/\/index\.html$/);
    });
  });

  test('C-7 ログイン中はナビゲーションの「会員登録」が「マイページ」に変わる', async ({ app, screen, browser }) => {
    const hotel = { app, screen, browser };
    const header = new Header(hotel);

    // ログイン前
    await browser.goto('index.html');
    await expect(header.signupLink).toBeVisible();
    await expect(header.mypageLink).toBeHidden();

    // ログイン後
    await loginAs(hotel, generalUser);
    await browser.goto('index.html');
    await expect(header.signupLink).toBeHidden();
    await expect(header.mypageLink).toBeVisible();
  });
});
