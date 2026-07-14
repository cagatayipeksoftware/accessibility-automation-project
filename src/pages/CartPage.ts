import { expect, type Page } from '@playwright/test';

export class CartPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('https://www.demoblaze.com/cart.html', { waitUntil: 'domcontentloaded' });
  }

  async assertLoaded(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Products' })).toBeVisible();
    await expect(this.page.getByRole('heading', { name: 'Total' })).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'Place Order' })).toBeVisible();
  }

  async assertContainsProduct(productName: string): Promise<void> {
    await expect(this.page.getByRole('cell', { name: productName })).toBeVisible();
  }

  async assertEmpty(): Promise<void> {
    await expect(this.page.locator('#tbodyid tr')).toHaveCount(0);
  }

  async openPlaceOrderModal(): Promise<void> {
    await this.page.getByRole('button', { name: 'Place Order' }).click();
    await expect(this.page.getByRole('dialog', { name: 'Place order' })).toBeVisible();
  }

  async fillOrderDetails(details: {
    name?: string;
    country?: string;
    city?: string;
    card?: string;
    month?: string;
    year?: string;
  }): Promise<void> {
    const modal = this.page.getByRole('dialog', { name: 'Place order' });
    if (details.name !== undefined) await modal.locator('#name').fill(details.name);
    if (details.country !== undefined) await modal.locator('#country').fill(details.country);
    if (details.city !== undefined) await modal.locator('#city').fill(details.city);
    if (details.card !== undefined) await modal.locator('#card').fill(details.card);
    if (details.month !== undefined) await modal.locator('#month').fill(details.month);
    if (details.year !== undefined) await modal.locator('#year').fill(details.year);
  }

  async submitPurchase(): Promise<void> {
    const modal = this.page.getByRole('dialog', { name: 'Place order' });
    await modal.getByRole('button', { name: 'Purchase' }).click();
  }

  async assertPurchaseConfirmationVisible(): Promise<void> {
    await expect(this.page.getByText('Thank you for your purchase!')).toBeVisible();
    await this.page.getByRole('button', { name: 'OK' }).click();
  }

  async assertProductQuantity(productName: string, expectedCount: number): Promise<void> {
    const rows = this.page.locator('#tbodyid tr');
    await expect(rows.getByRole('cell', { name: productName })).toHaveCount(expectedCount);
  }
}
