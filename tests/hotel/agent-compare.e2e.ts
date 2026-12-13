import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect, unique } from 'e2e';
import { PlansPage } from '../../pages/hotel/PlansPage.ts';
import { nextWeekday, formatForInput } from '../../test-data/dates.ts';
import { pricingPlan, pricingCases, yen } from '../../test-data/hotel-pricing.ts';

/**
 * フェーズ2：決定的テストとエージェントテストの比較
 *
 * docs/test-viewpoints.md で「両方」にした観点を、エージェント（AI）でも実装する。
 * 決定的テスト版：
 *   - A-11・A-12 → tests/hotel/reserve-pricing.e2e.ts
 *   - B-1-6     → tests/hotel/reserve-validation.e2e.ts
 *
 * 比べやすくするため、予約画面を開くところまでは決定的テストと同じ手順にして、
 * 「入力する操作」と「結果の判定」だけをエージェントに任せている。
 *
 * モデルを呼ぶため CI では実行しない（#agent タグ）。ローカルで npm run test:agent を使う。
 */

describe('フェーズ2 エージェント比較', { tags: ['agent'] }, () => {
  beforeEach(() => {
    test.skip(!process.env.ANTHROPIC_API_KEY, 'ANTHROPIC_API_KEY が設定されていない');
  });

  test('A-11・A-12 すべての組み合わせの合計金額（エージェントで入力）', async ({ app, screen, browser, agent }) => {
    const c = pricingCases.find((x) => x.id === 'A-11')!;
    const total = yen(c.expected); // 39,500円
    const date = formatForInput(nextWeekday(c.weekday));

    const plansPage = new PlansPage({ app, screen, browser });
    await plansPage.goto();
    const reservePage = await plansPage.reserve(pricingPlan);

    // A-11：条件の入力をエージェントに任せる
    // 宿泊日は実行日によって変わるので unique() で渡す（キャッシュ再生のときに新しい日付に差し替わる）
    // 1回目の実行では、宿泊日のカレンダーが開いたまま追加プランのチェックボックスを覆い、
    // AIがチェックできずに止まった。決定的テストで Tab を押してカレンダーを閉じていたのと同じ知識を、
    // 指示として渡し、カレンダーを閉じたところで1つ目の目標を区切る。
    await agent.act('宿泊日に {date} を入力し、Tab キーを押してカレンダーを閉じる', {
      params: { date: unique(date) },
    });
    await agent.act(
      '宿泊数を2泊、人数を2名にして、追加プランの「朝食バイキング」「昼からチェックインプラン」「お得な観光プラン」をすべてチェックする',
    );

    // 判定は2通りで行い、結果を比べる
    await expect(reservePage.totalBill).toHaveText(total); // 決定的
    await agent.assert('合計金額が {total} と表示されている', { params: { total } }); // エージェント

    // A-12：確認画面へ進む操作もエージェントに任せる
    await agent.act(
      '氏名に「テスト太郎」と入力し、確認のご連絡は「希望しない」を選んで「予約内容を確認する」を押し、予約内容の確認画面が表示されたら完了',
    );

    await expect(reservePage.totalBill).toHaveText(`合計 ${total}（税込み）`); // 決定的（確認画面も同じ id）
    await agent.assert('予約内容の確認画面で、合計金額が {total}（税込み）と表示されている', { params: { total } });
  });

  test('B-1-6 確認のご連絡が未選択だと入力エラーになる（エージェントで判定）', async ({ app, screen, browser, agent }) => {
    const plansPage = new PlansPage({ app, screen, browser });
    await plansPage.goto();
    const reservePage = await plansPage.reserve(pricingPlan);

    await agent.act('氏名に「テスト太郎」と入力し、確認のご連絡は選ばないまま「予約内容を確認する」を押す');

    // 決定的テストでは「フォームのクラス」と「入力欄の validity」を読んで判定した。
    // ここでは画面の見た目（赤い枠）で判定させるため、スクリーンショットも渡す（vision）。
    await agent.assert(
      '「確認のご連絡」の入力欄がエラーを示す赤い枠で表示されていて、予約内容の確認画面には進んでいない',
      { vision: true },
    );

    // 決定的な確認も残しておく（エージェントの判定と食い違わないかを見るため）
    await expect(browser).toHaveURL(/reserve\.html/);
    await expect.poll(() => reservePage.isContactValid()).toBe(false);
  });
});
