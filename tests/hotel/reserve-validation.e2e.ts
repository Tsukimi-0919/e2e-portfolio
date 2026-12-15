import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { PlansPage } from '../../pages/hotel/PlansPage.ts';
import type { ReservePage } from '../../pages/hotel/ReservePage.ts';
import { daysFromToday, formatForInput } from '../../test-data/dates.ts';

/**
 * 宿泊予約画面の入力チェック（docs/test-viewpoints.md の B-1-2〜B-1-8）
 */

const REQUIRED = 'このフィールドを入力してください。';

describe('B-1 宿泊予約の入力チェック', { tags: ['deterministic'] }, () => {
  let reservePage: ReservePage;

  beforeEach(async ({ app, screen, browser }) => {
    const plansPage = new PlansPage({ app, screen, browser });
    await plansPage.goto();
    reservePage = await plansPage.reserve('お得な特典付きプラン');
  });

  describe('必須（空欄にしてフォーカスを外す）', () => {
    const fields = [
      { id: 'B-1-2', name: '宿泊日', input: (p: ReservePage) => p.date, error: (p: ReservePage) => p.dateError },
      { id: 'B-1-3', name: '宿泊数', input: (p: ReservePage) => p.term, error: (p: ReservePage) => p.termError },
      { id: 'B-1-4', name: '人数', input: (p: ReservePage) => p.headCount, error: (p: ReservePage) => p.headCountError },
    ];

    for (const f of fields) {
      test(`${f.id} ${f.name}が空欄だと「${REQUIRED}」が表示される`, async () => {
        await reservePage.clear(f.input(reservePage));

        await expect(f.error(reservePage)).toHaveText(REQUIRED);
        await expect(f.error(reservePage)).toBeVisible();
      });
    }
  });

  describe('必須（確認ボタンを押したとき）', () => {
    test(`B-1-5 氏名が空欄だと「${REQUIRED}」が表示され、確認画面に進まない`, async ({ browser }) => {
      await reservePage.selectContact('no');

      await reservePage.submit.tap();

      await expect(reservePage.usernameError).toHaveText(REQUIRED);
      await expect(reservePage.usernameError).toBeVisible();
      await expect(browser).toHaveURL(/reserve\.html/);
    });

    test('B-1-6 確認のご連絡が未選択だと入力エラーになり、確認画面に進まない', async ({ browser }) => {
      await reservePage.username.fill('テスト太郎');

      await reservePage.submit.tap();

      // 画面上は枠が赤くなるだけでメッセージは出ないため、
      // 「フォームがチェック済みの表示になった」ことと「入力欄がエラー状態である」ことを確かめる
      await expect(browser).toHaveClass(reservePage.form, /was-validated/);
      await expect.poll(() => reservePage.isContactValid()).toBe(false);
      await expect(browser).toHaveURL(/reserve\.html/);
    });
  });

  describe('B-1-7 宿泊日の範囲（翌日〜90日後）', () => {
    const cases = [
      { label: '当日', days: 0, error: '翌日以降の日付を入力してください。' },
      { label: '翌日', days: 1, error: null },
      { label: '90日後', days: 90, error: null },
      { label: '91日後', days: 91, error: '3ヶ月以内の日付を入力してください。' },
    ];

    for (const c of cases) {
      const result = c.error ? `「${c.error}」が表示される` : 'エラーにならない';
      test(`${c.label}は${result}`, async () => {
        await reservePage.setDate(formatForInput(daysFromToday(c.days)));

        if (c.error) {
          await expect(reservePage.dateError).toHaveText(c.error);
          await expect(reservePage.dateError).toBeVisible();
          await expect(reservePage.totalBill).toHaveText('-');
        } else {
          await expect(reservePage.dateError).toBeHidden();
          await expect(reservePage.totalBill).not.toHaveText('-');
        }
      });
    }
  });

  test('B-1-9 氏名が空白だけだと入力エラーになり、確認画面に進まない', async ({ browser }) => {
    await reservePage.username.fill('   ');
    await reservePage.selectContact('no');

    // 探索テスト（フェーズ3）で見つかった不具合。今のサイトでは空白だけの氏名が通ってしまうため、
    // ここから先は「失敗することがわかっている」として印を付ける。
    // 入力までの操作で失敗した場合は印の前なので、ふつうの失敗として報告される。
    // サイトが直るとこのテストは成功し、「予想に反して成功した」と CI が知らせてくれるので、そのとき印を外す。
    test.fail('既知の不具合：空白だけの氏名を受け付けて確認画面に進む（探索テストで発見）');

    await reservePage.submit.tap();

    await expect(reservePage.usernameError).toBeVisible();
    await expect(browser).toHaveURL(/reserve\.html/);
  });

  test('B-1-8 ご要望は140文字までしか入力できない', async () => {
    const text141 = 'あ'.repeat(140) + 'い';

    await reservePage.comment.fill(text141);

    await expect(reservePage.comment).toHaveValue('あ'.repeat(140));
  });
});
