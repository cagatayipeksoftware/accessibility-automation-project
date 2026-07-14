import { expect, type Page } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('https://www.demoblaze.com', { waitUntil: 'domcontentloaded' });
  }

  async assertLoaded(): Promise<void> {
    await expect(this.page).toHaveTitle('STORE');
    await expect(this.page.getByRole('link', { name: 'PRODUCT STORE' })).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Cart' })).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Log in' })).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Sign up' })).toBeVisible();
  }

  async assertProductListVisible(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'Phones' })).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Laptops' })).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Monitors' })).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Samsung galaxy s6' })).toBeVisible();
  }

  async openProduct(productName: string): Promise<void> {
    await this.page.getByRole('link', { name: productName }).click();
  }

  async openCart(): Promise<void> {
    await this.page.getByRole('link', { name: 'Cart', exact: true }).click();
  }

  async openLoginModal(): Promise<void> {
    await this.page.getByRole('link', { name: 'Log in' }).click();
  }

  async openSignUpModal(): Promise<void> {
    await this.page.getByRole('link', { name: 'Sign up' }).click();
  }

  async clickLogout(): Promise<void> {
    await this.page.getByRole('link', { name: 'Log out' }).click();
  }
}
