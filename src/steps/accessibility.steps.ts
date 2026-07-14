import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

import { AuthPage } from '../pages/AuthPage';
import { CartPage } from '../pages/CartPage';
import { HomePage } from '../pages/HomePage';
import { ProductPage } from '../pages/ProductPage';
import { AccessibilityService } from '../services/AccessibilityService';
import type { CustomWorld } from '../support/world';

const accessibilityService = new AccessibilityService();

Given('the user is on the Home page for accessibility testing', async function (this: CustomWorld) {
  this.currentScanName = 'home-page';
  const homePage = new HomePage(this.page!);
  await homePage.open();
  await homePage.assertLoaded();
});

Given('the user is on the product details page for accessibility testing', async function (this: CustomWorld) {
  this.currentScanName = 'product-detail-page';
  const homePage = new HomePage(this.page!);
  const productPage = new ProductPage(this.page!);

  await homePage.open();
  await homePage.openProduct('Samsung galaxy s6');
  await productPage.assertLoaded('Samsung galaxy s6');
});

Given('the user is on the empty shopping cart for accessibility testing', async function (this: CustomWorld) {
  this.currentScanName = 'shopping-cart-empty';
  const cartPage = new CartPage(this.page!);
  await cartPage.open();
  await cartPage.assertLoaded();
  await cartPage.assertEmpty();
});

Given('the user is on the populated shopping cart for accessibility testing', async function (this: CustomWorld) {
  this.currentScanName = 'shopping-cart-populated';
  this.testUsername = `a11y-cart-${Date.now()}`;

  const homePage = new HomePage(this.page!);
  const authPage = new AuthPage(this.page!);
  const cartPage = new CartPage(this.page!);

  await homePage.open();
  await homePage.openSignUpModal();
  await authPage.register(this.testUsername, this.testPassword);
  await homePage.open();
  await homePage.openLoginModal();
  await authPage.login(this.testUsername, this.testPassword);
  await authPage.assertLoggedIn(this.testUsername);
  await authPage.addProductToCartViaApi(1);
  await homePage.openCart();
  await cartPage.assertLoaded();
  await cartPage.assertContainsProduct('Samsung galaxy s6');
});

Given('the user is on the login view for accessibility testing', async function (this: CustomWorld) {
  this.currentScanName = 'login-modal';
  const homePage = new HomePage(this.page!);
  const authPage = new AuthPage(this.page!);

  await homePage.open();
  await homePage.openLoginModal();
  await authPage.assertLoginModal();
});

Given('the user is on the registration view for accessibility testing', async function (this: CustomWorld) {
  this.currentScanName = 'sign-up-modal';
  const homePage = new HomePage(this.page!);
  const authPage = new AuthPage(this.page!);

  await homePage.open();
  await homePage.openSignUpModal();
  await authPage.assertSignUpModal();
});

When('the accessibility scan is performed', async function (this: CustomWorld) {
  expect(this.page).toBeTruthy();
  expect(this.currentScanName).not.toEqual('');
  this.scanResult = await accessibilityService.scanAndAttach(this, this.page!, this.currentScanName);
});

Then('the violations are classified by severity', async function (this: CustomWorld) {
  expect(this.scanResult).toBeTruthy();
  expect(this.scanResult!.findings).toHaveProperty('critical');
  expect(this.scanResult!.findings).toHaveProperty('serious');
  expect(this.scanResult!.findings).toHaveProperty('moderate');
  expect(this.scanResult!.findings).toHaveProperty('minor');
  expect(this.scanResult!.summary.critical).toBeGreaterThanOrEqual(0);
});

Then('the prioritized remediation recommendations are provided', async function (this: CustomWorld) {
  expect(this.scanResult).toBeTruthy();
  const severeCount = this.scanResult!.summary.critical + this.scanResult!.summary.serious;
  expect(this.scanResult!.recommendations.length).toBeGreaterThanOrEqual(Math.min(3, severeCount));
});
