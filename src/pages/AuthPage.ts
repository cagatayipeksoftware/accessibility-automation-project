import { expect, type Page } from '@playwright/test';

export class AuthPage {
  constructor(private readonly page: Page) {}

  async assertLoginModal(): Promise<void> {
    const modal = this.page.getByRole('dialog', { name: 'Log in' });
    await expect(modal).toBeVisible();
    await expect(this.page.locator('#loginusername')).toBeVisible();
    await expect(this.page.locator('#loginpassword')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Log in' })).toBeVisible();
  }

  async assertSignUpModal(): Promise<void> {
    const modal = this.page.getByRole('dialog', { name: 'Sign up' });
    await expect(modal).toBeVisible();
    await expect(this.page.locator('#sign-username')).toBeVisible();
    await expect(this.page.locator('#sign-password')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Sign up' })).toBeVisible();
  }

  async register(username: string, password: string): Promise<string> {
    await this.page.locator('#sign-username').fill(username);
    await this.page.locator('#sign-password').fill(password);
    const dialogPromise = this.page.waitForEvent('dialog');
    const clickPromise = this.page.getByRole('dialog', { name: 'Sign up' }).getByRole('button', { name: 'Sign up' }).click();
    const dialog = await dialogPromise;
    const msg = dialog.message();
    await dialog.accept();
    await clickPromise;
    return msg;
  }

  async login(username: string, password: string): Promise<void> {
    await this.page.locator('#loginusername').fill(username);
    await this.page.locator('#loginpassword').fill(password);
    await this.page.getByRole('dialog', { name: 'Log in' }).getByRole('button', { name: 'Log in' }).click();
  }

  async assertLoggedIn(username: string): Promise<void> {
    await expect(this.page.getByText(`Welcome ${username}`)).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Log out' })).toBeVisible();
  }

  async addProductToCartViaApi(prodId = 1): Promise<void> {
    const cookies = await this.page.context().cookies(['https://www.demoblaze.com', 'https://api.demoblaze.com']);
    const tokenCookie = cookies.find((cookie) => cookie.name === 'tokenp_');
    if (!tokenCookie?.value) {
      throw new Error('Auth token cookie not found. User must be logged in before adding to cart via API.');
    }

    await this.page.evaluate(async ({ token, productId }) => {
      await fetch('https://api.demoblaze.com/addtocart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: `cart-${Date.now()}`,
          cookie: token,
          prod_id: productId,
          flag: true,
        }),
      });
    }, { token: tokenCookie.value, productId: prodId });
  }
}
