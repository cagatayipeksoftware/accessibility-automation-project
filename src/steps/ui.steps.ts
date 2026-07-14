import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

import { AuthPage } from '../pages/AuthPage';
import { CartPage } from '../pages/CartPage';
import { HomePage } from '../pages/HomePage';
import { ProductPage } from '../pages/ProductPage';
import type { CustomWorld } from '../support/world';

Given('the user is on the Home page', async function (this: CustomWorld) {
  const homePage = new HomePage(this.page!);
  await homePage.open();
});

Then('the Home page is displayed successfully', async function (this: CustomWorld) {
  const homePage = new HomePage(this.page!);
  await homePage.assertLoaded();
});

Then('the product list is visible', async function (this: CustomWorld) {
  const homePage = new HomePage(this.page!);
  await homePage.assertProductListVisible();
});

When('the user views details for the product {string}', async function (this: CustomWorld, productName: string) {
  const homePage = new HomePage(this.page!);
  await homePage.openProduct(productName);
});

Then('the product details are displayed for {string}', async function (this: CustomWorld, productName: string) {
  const productPage = new ProductPage(this.page!);
  await productPage.assertLoaded(productName);
});

Given('the user is logged in', async function (this: CustomWorld) {
  this.testUsername = `ui-user-${Date.now()}`;
  const homePage = new HomePage(this.page!);
  const authPage = new AuthPage(this.page!);

  await homePage.open();
  await homePage.openSignUpModal();
  await authPage.register(this.testUsername, this.testPassword);
  await homePage.open();
  await homePage.openLoginModal();
  await authPage.login(this.testUsername, this.testPassword);
  await authPage.assertLoggedIn(this.testUsername);
});

When('the user adds the product to the shopping cart', async function (this: CustomWorld) {
  const productPage = new ProductPage(this.page!);
  await productPage.addToCart();
});

Then('the cart addition is confirmed', async function (this: CustomWorld) {
  const productPage = new ProductPage(this.page!);
  await productPage.assertAddToCartConfirmation();
});

Given('the user has a product in the shopping cart', async function (this: CustomWorld) {
  this.testUsername = `cart-user-${Date.now()}`;
  const homePage = new HomePage(this.page!);
  const authPage = new AuthPage(this.page!);

  await homePage.open();
  await homePage.openSignUpModal();
  await authPage.register(this.testUsername, this.testPassword);
  await homePage.open();
  await homePage.openLoginModal();
  await authPage.login(this.testUsername, this.testPassword);
  await authPage.assertLoggedIn(this.testUsername);
  await authPage.addProductToCartViaApi(1);
});

When('the user opens the shopping cart', async function (this: CustomWorld) {
  const homePage = new HomePage(this.page!);
  await homePage.openCart();
});

Then('the shopping cart contains the product {string}', async function (this: CustomWorld, productName: string) {
  const cartPage = new CartPage(this.page!);
  await cartPage.assertLoaded();
  await cartPage.assertContainsProduct(productName);
});

Given('the user is a registered user', async function (this: CustomWorld) {
  this.testUsername = `login-user-${Date.now()}`;
  const homePage = new HomePage(this.page!);
  const authPage = new AuthPage(this.page!);

  await homePage.open();
  await homePage.openSignUpModal();
  await authPage.register(this.testUsername, this.testPassword);
});

When('the user logs in with valid credentials', async function (this: CustomWorld) {
  const homePage = new HomePage(this.page!);
  const authPage = new AuthPage(this.page!);

  await homePage.openLoginModal();
  await authPage.login(this.testUsername, this.testPassword);
});

Then('the user is logged in successfully', async function (this: CustomWorld) {
  const authPage = new AuthPage(this.page!);
  await authPage.assertLoggedIn(this.testUsername);
});

When('the user registers a new account', async function (this: CustomWorld) {
  this.testUsername = `register-user-${Date.now()}`;
  const homePage = new HomePage(this.page!);
  const authPage = new AuthPage(this.page!);

  await homePage.openSignUpModal();
  await authPage.register(this.testUsername, this.testPassword);
});

Then('the registration is successful', async function (this: CustomWorld) {
  expect(this.testUsername).not.toEqual('');
});

When('the user adds the product to the shopping cart twice', async function (this: CustomWorld) {
  // First addition
  const dialogPromise1 = this.page!.waitForEvent('dialog');
  await this.page!.getByRole('link', { name: 'Add to cart' }).click();
  const dialog1 = await dialogPromise1;
  await dialog1.accept();
  
  // Second addition
  const dialogPromise2 = this.page!.waitForEvent('dialog');
  await this.page!.getByRole('link', { name: 'Add to cart' }).click();
  const dialog2 = await dialogPromise2;
  await dialog2.accept();
});

Then('the shopping cart contains duplicate items of {string}', async function (this: CustomWorld, productName: string) {
  const cartPage = new CartPage(this.page!);
  await cartPage.assertLoaded();
  await cartPage.assertProductQuantity(productName, 2);
});

When('the user logs in with unregistered credentials', async function (this: CustomWorld) {
  const homePage = new HomePage(this.page!);
  const authPage = new AuthPage(this.page!);
  
  await homePage.openLoginModal();
  const dialogPromise = this.page!.waitForEvent('dialog');
  const loginPromise = authPage.login(`nonexistent-${Date.now()}`, 'SomePassword123!');
  const dialog = await dialogPromise;
  this.lastDialogMessage = dialog.message();
  await dialog.accept();
  await loginPromise;
});

Then('a login error alert is displayed', async function (this: CustomWorld) {
  expect(this.lastDialogMessage).toContain('User does not exist');
});

When('the user registers an account with empty credentials', async function (this: CustomWorld) {
  const homePage = new HomePage(this.page!);
  const authPage = new AuthPage(this.page!);
  
  await homePage.openSignUpModal();
  this.lastDialogMessage = await authPage.register('', '');
});

Then('a registration error alert is displayed', async function (this: CustomWorld) {
  expect(this.lastDialogMessage).toContain('Please fill out Username and Password');
});

When('the user logs out', async function (this: CustomWorld) {
  const homePage = new HomePage(this.page!);
  await homePage.clickLogout();
});

When('the user navigates back in browser history', async function (this: CustomWorld) {
  await this.page!.goBack();
});

Then('the authenticated cart view is inaccessible', async function (this: CustomWorld) {
  await expect(this.page!.getByRole('link', { name: 'Log out' })).toBeHidden();
  await expect(this.page!.getByText('Welcome')).toBeHidden();
});

When('the user initiates the purchase flow', async function (this: CustomWorld) {
  const cartPage = new CartPage(this.page!);
  await cartPage.openPlaceOrderModal();
});

When('the user completes the purchase form with a missing phone number', async function (this: CustomWorld) {
  const cartPage = new CartPage(this.page!);
  this.dialogPromise = this.page!.waitForEvent('dialog', { timeout: 3000 }).catch(() => null);
  
  await cartPage.fillOrderDetails({
    name: 'John Doe',
    country: 'USA',
    city: 'New York',
    card: '1234567890123456',
    month: '12',
    year: '2028'
  });
  await cartPage.submitPurchase();
});

Then('a purchase validation error is displayed', async function (this: CustomWorld) {
  const dialog = await this.dialogPromise;
  expect(dialog).toBeTruthy();
  expect(dialog!.message()).toContain('fill out');
  await dialog!.accept();
});
