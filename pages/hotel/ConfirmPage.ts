import type { Hotel, Locator } from './types.ts';

export class ConfirmPage {
  /** 例：「合計 39,500円（税込み）」 */
  readonly totalBill: Locator;

  constructor({ browser }: Hotel) {
    this.totalBill = browser.locator('#total-bill');
  }
}
