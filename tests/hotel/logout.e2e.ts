import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { Header } from '../../pages/hotel/Header.ts';
import { LoginPage } from '../../pages/hotel/LoginPage.ts';
import { hotelUsers } from '../../test-data/hotel-users.ts';

/**
 * E. ログアウト（docs/test-viewpoints.md の E-1）
 *
 * 探索テスト（フェーズ3）の提案から追加した観点。
 * ログアウトが効いていないと、同じ端末を使う別の人に会員情報が見えてしまうため、優先度を高くしている。
 */
describe('E. ログアウト', { tags: ['deterministic'] }, () => {
  test('E-1 ログアウトすると、マイページのURLを直接開いてもトップページに戻される', async ({ app, screen, browser }) => {
    const hotel = { app, screen, browser };
    const user = hotelUsers.find((u) => u.rank === '一般会員')!;

    const loginPage = new LoginPage(hotel);
    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await expect(browser).toHaveURL(/mypage\.html/);

    const header = new Header(hotel);
    await header.logoutButton.tap();

    // ログアウトするとトップページに移り、ナビゲーションも「会員登録」に戻る
    await expect(browser).toHaveURL(/\/index\.html/);
    await expect(header.signupLink).toBeVisible();
    await expect(header.mypageLink).toBeHidden();

    // マイページのURLを直接開いても、トップページに戻される
    await browser.goto('mypage.html');
    await expect(browser).toHaveURL(/\/index\.html$/);
  });
});
