import type { AddOn } from '../../test-data/hotel-pricing.ts';
import { partial, type Hotel, type Locator } from './types.ts';
import { ConfirmPage } from './ConfirmPage.ts';

export type ContactMethod = 'no' | 'email' | 'tel';

export class ReservePage {
  readonly form: Locator;
  readonly planName: Locator;
  readonly date: Locator;
  readonly dateError: Locator;
  readonly term: Locator;
  readonly termError: Locator;
  readonly headCount: Locator;
  readonly headCountError: Locator;
  readonly addOns: Record<AddOn, Locator>;
  readonly username: Locator;
  readonly usernameError: Locator;
  readonly contact: Locator;
  readonly email: Locator;
  readonly tel: Locator;
  readonly comment: Locator;
  readonly totalBill: Locator;
  readonly submit: Locator;

  constructor(private readonly hotel: Hotel) {
    const { browser, screen } = hotel;
    this.form = browser.locator('#reserve-form');
    this.planName = browser.locator('#plan-name');
    this.date = screen.getByLabel('宿泊日', partial);
    this.dateError = browser.locator('#date ~ .invalid-feedback');
    this.term = screen.getByLabel('宿泊数', partial);
    this.termError = browser.locator('#term ~ .invalid-feedback');
    this.headCount = screen.getByLabel('人数', partial);
    this.headCountError = browser.locator('#head-count ~ .invalid-feedback');
    this.addOns = {
      朝食: screen.getByLabel('朝食バイキング', partial),
      チェックイン: screen.getByLabel('昼からチェックインプラン', partial),
      観光: screen.getByLabel('お得な観光プラン', partial),
    };
    this.username = screen.getByLabel('氏名', partial);
    this.usernameError = browser.locator('#username ~ .invalid-feedback');
    this.contact = screen.getByLabel('確認のご連絡', partial);
    this.email = screen.getByLabel('メールアドレス', partial);
    this.tel = screen.getByLabel('電話番号', partial);
    this.comment = screen.getByLabel('ご要望・ご連絡事項等ありましたらご記入ください', partial);
    this.totalBill = browser.locator('#total-bill');
    this.submit = screen.getByRole('button', '予約内容を確認する', partial);
  }

  /**
   * 「確認のご連絡」を選ぶ。
   * Playwright の selectOption('no') は value でも表示名でも探すが、
   * e2e は文字列を「表示名」として扱うため、value で選ぶことを明示する。
   */
  async selectContact(method: ContactMethod) {
    await this.contact.selectOption({ value: method });
  }

  /**
   * 入力して Tab でフォーカスを外す。
   * このサイトは入力欄の change イベントでチェックと合計金額の計算を行うため、
   * fill だけではチェックが動かない。
   * 宿泊日の欄はカレンダーが開くが、Tab で閉じられる。
   */
  async setDate(value: string) {
    await this.date.fill(value);
    await this.date.press('Tab');
  }

  /** 入力欄を空にしてフォーカスを外す */
  async clear(field: Locator) {
    await field.fill('');
    await field.press('Tab');
  }

  async setTerm(value: number) {
    await this.term.fill(String(value));
    await this.term.press('Tab');
  }

  async setHeadCount(value: number) {
    await this.headCount.fill(String(value));
    await this.headCount.press('Tab');
  }

  async checkAddOns(addOns: AddOn[]) {
    for (const addOn of addOns) {
      await this.addOns[addOn].check();
    }
  }

  /**
   * 「確認のご連絡」の入力欄が、ブラウザの入力チェックで有効かどうか。
   * Playwright では toHaveJSProperty('validity.valid', …) で確かめたが、
   * e2e にはこのマッチャーがないため、ページ内で直接読む（expect.poll と組み合わせる）。
   * 要素の id に頼らないよう、ラベルからたどる。
   */
  async isContactValid(): Promise<boolean | null> {
    return this.hotel.browser.evaluate(() => {
      const label = [...document.querySelectorAll('label')].find((l) =>
        (l.textContent ?? '').includes('確認のご連絡'),
      );
      const control = label?.control as HTMLSelectElement | null | undefined;
      return control ? control.validity.valid : null;
    });
  }

  /** 必須項目を埋めて確認画面へ進む（氏名と、確認のご連絡は「希望しない」） */
  async goToConfirm(username = 'テスト太郎'): Promise<ConfirmPage> {
    await this.username.fill(username);
    await this.selectContact('no');
    await this.submit.tap();
    return new ConfirmPage(this.hotel);
  }
}
