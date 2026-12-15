import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { LoginPage } from '../../pages/hotel/LoginPage.ts';
import { hotelUsers } from '../../test-data/hotel-users.ts';

/**
 * ログイン（docs/test-viewpoints.md の B-3）
 */
describe('B-3 ログイン', { tags: ['deterministic'] }, () => {
  // データ駆動：登録済みユーザー全員でログインできること
  for (const user of hotelUsers) {
    test(`B-3-1 ${user.rank}（${user.email}）でログインするとマイページに遷移する`, async ({ app, screen, browser }) => {
      const loginPage = new LoginPage({ app, screen, browser });
      await loginPage.goto();
      await loginPage.login(user.email, user.password);

      await expect(browser).toHaveURL(/mypage\.html/);
    });
  }

  test('B-3-2 パスワードが誤っていると「メールアドレスまたはパスワードが違います。」が表示され、マイページに遷移しない', async ({ app, screen, browser }) => {
    const loginPage = new LoginPage({ app, screen, browser });
    await loginPage.goto();
    await loginPage.login('ichiro@example.com', 'wrong-password');

    // どちらが違うかを利用者に教えないよう、メールアドレスとパスワードの両方に同じ文言が出る
    for (const error of [loginPage.emailError, loginPage.passwordError]) {
      await expect(error).toHaveText('メールアドレスまたはパスワードが違います。');
      await expect(error).toBeVisible();
    }
    await expect(browser).not.toHaveURL(/mypage\.html/);
  });

  test('B-3-3 何も入力しないと「このフィールドを入力してください。」が表示される', async ({ app, screen, browser }) => {
    const loginPage = new LoginPage({ app, screen, browser });
    await loginPage.goto();
    await loginPage.submit.tap();

    for (const error of [loginPage.emailError, loginPage.passwordError]) {
      await expect(error).toHaveText('このフィールドを入力してください。');
      await expect(error).toBeVisible();
    }
    await expect(browser).not.toHaveURL(/mypage\.html/);
  });

  // 探索テスト（フェーズ3）の提案から追加。
  // 存在しないアドレスでも B-3-2（パスワード違い）と同じ文言になり、
  // 「このアドレスは登録されていない」と利用者に伝わらない（登録済みのアドレスを推測されない）ことを確かめる。
  test('B-3-4 存在しないメールアドレスでも、パスワード違いと同じ「メールアドレスまたはパスワードが違います。」が表示される', async ({ app, screen, browser }) => {
    const loginPage = new LoginPage({ app, screen, browser });
    await loginPage.goto();
    await loginPage.login('not-registered@example.com', 'password1234');

    for (const error of [loginPage.emailError, loginPage.passwordError]) {
      await expect(error).toHaveText('メールアドレスまたはパスワードが違います。');
      await expect(error).toBeVisible();
    }
    await expect(browser).not.toHaveURL(/mypage\.html/);
  });
});
