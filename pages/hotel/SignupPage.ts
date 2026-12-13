import type { Hotel, Locator } from './types.ts';

export interface SignupInput {
  email: string;
  password: string;
  passwordConfirmation: string;
  username: string;
  tel?: string;
}

export class SignupPage {
  readonly email: Locator;
  readonly emailError: Locator;
  readonly password: Locator;
  readonly passwordError: Locator;
  readonly passwordConfirmation: Locator;
  readonly passwordConfirmationError: Locator;
  readonly username: Locator;
  readonly usernameError: Locator;
  readonly tel: Locator;
  readonly telError: Locator;
  readonly submit: Locator;

  constructor(private readonly hotel: Hotel) {
    const { browser, screen } = hotel;
    // 「パスワード」と「パスワード（確認）」を区別するため、ラベルは完全一致で探す（e2e の既定）
    this.email = screen.getByLabel('メールアドレス 必須');
    this.password = screen.getByLabel('パスワード 必須');
    this.passwordConfirmation = screen.getByLabel('パスワード（確認） 必須');
    this.username = screen.getByLabel('氏名 必須');
    this.tel = screen.getByLabel('電話番号');
    this.submit = screen.getByRole('button', '登録', { exact: false });

    this.emailError = browser.locator('#email ~ .invalid-feedback');
    this.passwordError = browser.locator('#password ~ .invalid-feedback');
    this.passwordConfirmationError = browser.locator('#password-confirmation ~ .invalid-feedback');
    this.usernameError = browser.locator('#username ~ .invalid-feedback');
    this.telError = browser.locator('#tel ~ .invalid-feedback');
  }

  async goto() {
    await this.hotel.app.open('signup.html');
  }

  async fill(input: SignupInput) {
    await this.email.fill(input.email);
    await this.password.fill(input.password);
    await this.passwordConfirmation.fill(input.passwordConfirmation);
    await this.username.fill(input.username);
    if (input.tel !== undefined) {
      await this.tel.fill(input.tel);
    }
  }
}
