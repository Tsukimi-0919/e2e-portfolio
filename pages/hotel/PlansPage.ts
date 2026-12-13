import { expect } from 'e2e';
import { partial, type Hotel, type Locator } from './types.ts';
import { ReservePage } from './ReservePage.ts';

export class PlansPage {
  /** プランカードの見出し（プラン名） */
  readonly planNames: Locator;
  /** プラン読み込み中のスピナー */
  readonly loading: Locator;

  constructor(private readonly hotel: Hotel) {
    const { browser, screen } = hotel;
    this.planNames = browser.locator('.card').getByRole('heading', { level: 5 });
    this.loading = screen.getByRole('status');
  }

  async goto() {
    await this.hotel.app.open('plans.html');
    // おすすめ以外のプランは後から非同期で読み込まれるため、読み込みが終わるまで待つ
    await expect(this.loading).toBeHidden();
  }

  /** 表示されているプラン名の一覧 */
  async visiblePlanNames(): Promise<string[]> {
    return (await this.planNames.allTextContents()).map((name) => name.trim());
  }

  /**
   * プランカードの「このプランで予約」を押す。
   * 予約画面は新しいタブで開く。
   * Playwright では popup の Page を受け取ってページオブジェクトを作り直したが、
   * e2e では waitForPopup で新しいタブが「操作対象のタブ」になり、
   * screen / browser がそのままそのタブを指すようになる。
   */
  async reserve(planName: string): Promise<ReservePage> {
    const { browser, screen } = this.hotel;
    const card = browser.locator('.card').filter({ has: screen.getByRole('heading', planName) });

    await browser.waitForPopup(() => card.getByRole('link', 'このプランで予約', partial).tap());

    const reservePage = new ReservePage(this.hotel);
    // プラン情報は非同期で読み込まれ、読み込み後に宿泊数・人数の初期値と上限・下限が設定される。
    // 読み込み完了の合図として「予約内容を確認する」ボタンが押せるようになるまで待つ。
    await expect(reservePage.submit).toBeEnabled();
    return reservePage;
  }
}
