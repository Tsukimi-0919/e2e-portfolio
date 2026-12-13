import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { PlansPage } from '../../pages/hotel/PlansPage.ts';
import type { ReservePage } from '../../pages/hotel/ReservePage.ts';
import type { Hotel } from '../../pages/hotel/types.ts';
import { nextWeekday, formatForInput } from '../../test-data/dates.ts';
import { pricingPlan, pricingCases, yen, type PricingCase } from '../../test-data/hotel-pricing.ts';

/**
 * 合計金額の計算（docs/test-viewpoints.md の A-1〜A-12）
 */

async function openReservePage(hotel: Hotel): Promise<ReservePage> {
  const plansPage = new PlansPage(hotel);
  await plansPage.goto();
  return plansPage.reserve(pricingPlan);
}

async function fillConditions(reservePage: ReservePage, c: PricingCase) {
  await reservePage.setDate(formatForInput(nextWeekday(c.weekday)));
  await reservePage.setTerm(c.term);
  await reservePage.setHeadCount(c.headCount);
  await reservePage.checkAddOns(c.addOns);
}

function describeCase(c: PricingCase): string {
  const addOns = c.addOns.length ? c.addOns.join('・') : '追加なし';
  return `${c.id} ${c.rule}：${c.weekday}曜から${c.term}泊・${c.headCount}人・${addOns} → ${yen(c.expected)}`;
}

describe('合計金額', { tags: ['deterministic'] }, () => {
  for (const c of pricingCases) {
    test(describeCase(c), async ({ app, screen, browser }) => {
      const reservePage = await openReservePage({ app, screen, browser });

      await fillConditions(reservePage, c);

      await expect(reservePage.totalBill).toHaveText(yen(c.expected));
    });
  }

  test('A-12 確認画面の合計が予約画面と一致する', async ({ app, screen, browser }) => {
    const c = pricingCases.find((x) => x.id === 'A-11')!;
    const reservePage = await openReservePage({ app, screen, browser });
    await fillConditions(reservePage, c);
    await expect(reservePage.totalBill).toHaveText(yen(c.expected));

    const confirmPage = await reservePage.goToConfirm();

    await expect(confirmPage.totalBill).toHaveText(`合計 ${yen(c.expected)}（税込み）`);
  });
});
