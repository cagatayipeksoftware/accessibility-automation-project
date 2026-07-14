# UI Test Scenario Writing Guide
## DemoBlaze Automation Project

Version: 1.0

Author: Senior QA Automation Engineer

Target Framework

- Playwright
- TypeScript
- Cucumber (BDD)
- Page Object Model
- Gherkin

---

# Purpose

The purpose of this document is to ensure that the AI Agent generates UI test scenarios that are:

- High quality
- Maintainable
- Readable
- Reusable
- Representative of real user behavior

The rules defined in this document apply to every Feature file within the project.

---

# Testing Philosophy

UI tests are **NOT button-click tests.**

UI tests should validate **real business workflows** performed by end users.

❌ Incorrect

Click Login Button

This does not represent a business goal.

✅ Correct

User logs into the application successfully

The user's goal is logging into the application, not clicking a button.

---

# Core Principles

Every scenario must be:

- Independent
- Repeatable
- Readable
- Deterministic
- Atomic

A test must never depend on the outcome of another test.

---

# General Rules

## 1. One Business Goal per Scenario

Each scenario must validate only one business objective.

✅ Correct

Scenario:
User purchases a product successfully.

❌ Incorrect

Scenario:
Login
Add Product
Remove Product
Logout

These are multiple workflows and should be separated.

---

## 2. Every Scenario Must Perform Its Own Setup

Each scenario should establish its own initial state.

Examples:

Given the user is on the Home page

Given the user is logged in

Never rely on data or application state left by previous scenarios.

---

## 3. Scenario Names Must Use Business Language

Scenario titles should describe user behavior rather than UI actions.

✅ Correct

User can add a product to the cart

❌ Incorrect

Click Add to Cart Button

---

## 4. Do Not Describe UI Implementation

Feature files should describe behavior, not implementation details.

❌ Incorrect

When the user clicks the green Login button

✅ Correct

When the user logs in

---

## 5. Never Include Locators

Feature files must never contain:

- CSS selectors
- XPath
- IDs
- HTML attributes

All locators belong inside Page Objects.

---

# Scenario Naming Rules

Scenario names should be:

- Short
- Business-oriented
- Easy to understand

Recommended format:

User can...

User cannot...

Guest user can...

Registered user can...

Examples:

User can log in successfully

User cannot log in with an invalid password

Guest user can browse products

User can remove a product from the cart

---

# Given Rules

The Given step defines the initial state.

✅ Correct

Given the user is on the Home page

Given the user has an empty cart

Given the user is logged in

❌ Incorrect

Given the user clicks the Login button

---

# When Rules

The When step represents the user's action.

✅ Correct

When the user logs in

When the user adds a product to the cart

When the user opens the shopping cart

❌ Incorrect

When the user clicks the button

---

# Then Rules

The Then step validates the expected outcome.

✅ Correct

Then the product should appear in the cart

Then the user should be logged in successfully

Then the order should be completed successfully

❌ Incorrect

Then the button should be clicked

---

# One Assertion Principle

A scenario should verify one business outcome.

❌ Incorrect

Then login is successful

And username is displayed

And cart is displayed

And menu is displayed

And logout button is displayed

Instead, validate the primary business outcome.

Additional UI validations should belong to separate scenarios.

---

# Scenario Priority

Scenarios should be written in the following order:

1. Happy Path

2. Negative Scenarios

3. Boundary Scenarios

4. Edge Cases

5. Regression Scenarios

---

# Test Priorities

## P0 (Critical)

- Login
- Purchase
- Checkout
- Shopping Cart
- Logout

## P1

- Product Browsing
- Categories
- Navigation
- Search

## P2

- Images
- Pagination
- Sorting
- Minor UI behavior

---

# Reusable Steps

Common steps should always be reused.

Example:

Given the user is on the Home page

When the user logs in

Then the user should be logged in successfully

These steps should be shared across multiple scenarios.

---

# Avoid Duplicate Steps

❌ Incorrect

Given the user opens the homepage

Given the homepage is opened

Given the user is on the homepage

These represent the same action.

Only one standardized step should exist.

---

# Page Object Responsibilities

Feature File

↓

Step Definitions

↓

Page Objects

↓

Playwright

Feature files should never contain UI implementation details.

---

# Page Object Responsibilities

Page Objects should contain:

- Locators
- Click actions
- Input actions
- Dropdown selections
- Waiting logic

Business assertions should preferably remain outside the Page Object.

---

# Assertions

Assertions should primarily exist inside Then steps.

Examples:

expect(productName).toBeVisible()

expect(cartCount).toHaveText()

expect(dialog).toContainText()

---

# Waiting Strategy

Never use:

waitForTimeout()

Instead, use:

expect(locator).toBeVisible()

locator.waitFor()

waitForURL()

waitForLoadState()

---

# Stable Locator Strategy

Preferred locator order:

1. data-testid

2. getByRole()

3. getByLabel()

4. Accessible Name

5. Placeholder

6. Visible Text

7. CSS Locator

8. XPath (Last Resort)

---

# Selector Priority

Preferred Playwright selectors:

getByRole()

↓

getByLabel()

↓

getByPlaceholder()

↓

getByText()

↓

locator()

↓

XPath (Avoid whenever possible)

---

# Test Data

Hardcoded data should be minimized.

Use centralized test data whenever possible.

Example:

Username: test

Password: test

---

# Test Independence

Every scenario should:

- Run independently
- Run in any order
- Support parallel execution

---

# Retry Policy

Retries should never hide defects.

Retries should only handle:

- Temporary network failures
- Infrastructure issues
- CI instability

---

# Tags

Use meaningful tags.

Examples:

@smoke

@regression

@critical

@login

@cart

@checkout

@product

---

# Background Usage

Background should only include steps shared by every scenario.

✅ Good

Background

Given the user is on the Home page

❌ Bad

Background

Login

Add Product

Checkout

---

# Negative Testing

Every important feature should include negative scenarios.

Examples:

- Invalid username
- Invalid password
- Empty username
- Empty password
- SQL Injection input
- Extremely long input
- Special characters
- Whitespace-only input

---

# Boundary Testing

Boundary values should always be tested.

Examples:

- Zero characters
- One character
- Maximum allowed length
- Maximum length + 1
- Special characters
- Unicode characters
- Whitespace

---

# UI Validation Checklist

Verify:

- Visible
- Hidden
- Enabled
- Disabled
- Focused
- Selected
- Checked
- Unchecked
- Clickable
- Not Clickable

---

# Navigation Validation

Verify:

- Correct URL
- Correct Page
- Correct Browser Title
- Browser Back
- Browser Forward
- Refresh behavior

---

# Shopping Cart Validation

Verify:

- Product Name
- Quantity
- Price
- Total Price
- Duplicate Products
- Remove Product
- Empty Cart

---

# Purchase Validation

Verify:

- Successful Purchase
- Confirmation Message
- Order ID
- Purchased Product
- Amount

---

# Error Handling

Validate:

- Alert
- Toast
- Modal
- Validation Messages
- Network Errors
- System Error Messages

---

# Accessibility-Friendly Testing

Whenever possible, locators should rely on:

- Roles
- Labels
- Accessible Names

instead of CSS selectors.

---

# Performance Guidelines

UI tests should avoid unnecessary:

- Clicks
- Reloads
- Navigations
- Waiting

Keep scenarios as efficient as possible.

---

# Anti-Patterns

Avoid the following:

❌ waitForTimeout()

❌ XPath (unless unavoidable)

❌ Long scenarios

❌ UI implementation details in Feature files

❌ Locators inside Gherkin

❌ CSS selectors in scenarios

❌ Test dependencies

❌ Hardcoded waits

❌ Multiple business flows in one scenario

❌ Excessive assertions

---

# DemoBlaze Test Coverage

The AI Agent should generate scenarios for the following pages.

## Home

- Navigation
- Categories
- Product Listing
- Product Selection
- Carousel

---

## Login

- Successful Login
- Invalid Login
- Empty Fields
- Cancel
- Logout

---

## Register

- Successful Registration
- Existing User
- Empty Fields
- Cancel

---

## Product Details

- Open Product
- Product Image
- Description
- Price
- Add to Cart

---

## Shopping Cart

- Open Cart
- Product Display
- Remove Product
- Multiple Products
- Total Price
- Empty Cart

---

## Place Order

- Fill Form
- Required Fields
- Purchase
- Confirmation
- Cancel

---

# Scenario Quality Checklist

Before generating a scenario, ensure all answers are YES.

- Does it provide business value?
- Does it represent real user behavior?
- Does it validate only one business objective?
- Can it run independently?
- Can it run in parallel?
- Is it free of UI implementation details?
- Does it avoid locators?
- Is it readable?
- Is it reusable?
- Is it maintainable?

---

# Expected Gherkin Style

```gherkin
@smoke
@login

Feature: Login

  Scenario: User can log in successfully

    Given the user is on the Home page
    When the user logs in with valid credentials
    Then the user should be logged in successfully
```

---

# Final Principle

The AI Agent should always prioritize:

- Readability
- Maintainability
- Reusability
- Business-oriented behavior
- Stable automation

Feature files should be understandable by:

- QA Engineers
- Developers
- Product Owners
- Business Analysts

BDD exists to create a shared business language—not to describe implementation details.