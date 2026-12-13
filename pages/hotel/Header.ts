import { partial, type Hotel, type Locator } from './types.ts';

/** 画面上部のナビゲーション（全画面共通） */
export class Header {
  readonly signupLink: Locator;
  readonly mypageLink: Locator;

  constructor({ browser }: Hotel) {
    const nav = browser.locator('#navbarNav');
    this.signupLink = nav.getByRole('link', '会員登録', partial);
    this.mypageLink = nav.getByRole('link', 'マイページ', partial);
  }
}
