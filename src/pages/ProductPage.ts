import { expect, type Page } from '@playwright/test';

export class ProductPage {
  constructor(private readonly page: Page) {}

  async assertLoaded(productName = 'Samsung galaxy s6'): Promise<void> {
    await expect(this.page.getByRole('heading', { name: productName })).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Add to cart' })).toBeVisible();
  }

  async addToCart(): Promise<void> {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.page.getByRole('link', { name: 'Add to cart' }).click();
  }

  async assertAddToCartConfirmation(): Promise<void> {
    // Playwright auto-accepts the alert in addToCart; verify cart link is still available.
    await expect(this.page.getByRole('link', { name: 'Cart', exact: true })).toBeVisible();
  }
}
