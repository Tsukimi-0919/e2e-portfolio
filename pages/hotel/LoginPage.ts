import { partial, type Hotel, type Locator } from './types.ts';

export class LoginPage {
  readonly form: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly submit: Locator;

  constructor(private readonly hotel: Hotel) {
    const { browser } = hotel;
    // ナビゲーションの「ログイン」リンクも role="button" を持つため、
    // ログインフォームの中に範囲を絞って特定する
    this.form = browser.locator('#login-form');
    this.email = this.form.getByLabel('メールアドレス', partial);
    this.password = this.form.getByLabel('パスワード', partial);
    this.submit = this.form.getByRole('button', 'ログイン', partial);
    this.emailError = browser.locator('#email-message');
    this.passwordError = browser.locator('#password-message');
  }

  async goto() {
    await this.hotel.app.open('login.html');
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.tap();
  }
}
