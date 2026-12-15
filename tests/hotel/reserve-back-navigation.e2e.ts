import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { PlansPage } from '../../pages/hotel/PlansPage.ts';
import { nextWeekday, formatForInput } from '../../test-data/dates.ts';
import { pricingPlan, yen } from '../../test-data/hotel-pricing.ts';

/**
 * D. 画面の行き来（docs/test-viewpoints.md の D-1）
 *
 * 探索テスト（フェーズ3）で見つかった不具合（発見3・4）をもとにした観点。
 * 今のサイトでは、確認画面からブラウザの「戻る」で予約画面に戻ると、
 * 宿泊日・泊数・人数が初期値に戻り、合計金額も再計算されず、電話番号欄も消える。
 * そのため、戻ったあとの確認だけを「失敗することがわかっている」として管理する。
 */
describe('D. 画面の行き来', { tags: ['deterministic'] }, () => {
  test('D-1 確認画面からブラウザの「戻る」で戻ると、入力内容と合計金額が保たれている', async ({ app, screen, browser }) => {
    const date = formatForInput(nextWeekday('水'));
    // 水曜から2泊・3名・追加プランすべて：7,000×2泊×3人 + 朝食 1,000×2泊×3人 + チェックイン・観光 1,000×3人×2
    const total = yen(54000);

    const plansPage = new PlansPage({ app, screen, browser });
    await plansPage.goto();
    const reservePage = await plansPage.reserve(pricingPlan);

    await reservePage.setDate(date);
    await reservePage.setTerm(2);
    await reservePage.setHeadCount(3);
    await reservePage.checkAddOns(['朝食', 'チェックイン', '観光']);
    await reservePage.username.fill('テスト太郎');
    await reservePage.selectContact('tel');
    await reservePage.tel.fill('09012345678');
    await expect(reservePage.totalBill).toHaveText(total);

    await reservePage.submit.tap();
    await expect(browser).toHaveURL(/confirm\.html/);

    await browser.back();

    // ここから先が既知の不具合。入力や確認画面への移動で失敗した場合は、印の前なのでふつうの失敗になる。
    test.fail('既知の不具合：戻ると入力の一部が初期値に戻り、合計金額や電話番号欄が入力と食い違う（探索テストで発見）');

    await expect(browser).toHaveURL(/reserve\.html/);
    await expect(reservePage.date).toHaveValue(date);
    await expect(reservePage.term).toHaveValue('2');
    await expect(reservePage.headCount).toHaveValue('3');
    await expect(reservePage.tel).toBeVisible();
    await expect(reservePage.totalBill).toHaveText(total);
  });
});
