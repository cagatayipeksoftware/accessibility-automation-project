# Test Design Guide

Version: 1.0

---

# Purpose

This guide defines how the AI Agent should design UI test scenarios.

The objective is not to maximize the number of tests, but to maximize business value while minimizing maintenance.

---

# Test Pyramid

UI Tests

⬆ Few

API Tests

⬆ More

Unit Tests

⬆ Most

UI automation should focus only on critical user journeys.

---

# Risk-Based Testing

Prioritize tests based on business risk.

P0

- Login
- Purchase
- Checkout
- Cart

P1

- Search
- Categories
- Navigation

P2

- Images
- UI cosmetics
- Sorting

---

# Happy Path

Always create the Happy Path first.

Example

User logs in successfully.

User purchases a product successfully.

---

# Negative Testing

Every feature should have negative scenarios.

Examples

Invalid password

Existing username

Required fields

Empty fields

Invalid email

Special characters

Whitespace

---

# Boundary Value Analysis

Always consider input limits.

Test

Minimum value

Maximum value

Minimum - 1

Maximum + 1

Empty

Whitespace

Unicode

---

# Equivalence Partitioning

Instead of testing every possible value, divide inputs into valid and invalid groups.

Example

Password

Valid

Invalid

Too Short

Too Long

Empty

---

# State Transition Testing

Test state changes.

Example

Guest

↓

Logged In

↓

Product Added

↓

Checkout

↓

Order Completed

Every transition should be validated.

---

# Decision Table Testing

Whenever multiple conditions exist, create combinations.

Example

Username

Password

Expected Result

Valid

Valid

Success

Valid

Invalid

Error

Invalid

Valid

Error

Invalid

Invalid

Error

---

# Exploratory Thinking

Before writing a scenario ask:

What could go wrong?

What would a real user do?

What would a malicious user try?

---

# UI Validation

Verify

Visibility

Enabled state

Disabled state

Selection

Focus

Error message

Loading state

Empty state

---

# Navigation Validation

Verify

URL

Browser history

Refresh

Back

Forward

Deep links

---

# Shopping Cart Validation

Verify

Quantity

Duplicate products

Price

Total

Delete

Empty cart

Persistence

---

# Error Validation

Verify

Toast

Alert

Validation messages

Modal

Network errors

---

# Data Validation

Never rely on existing data.

Every test should prepare its own data whenever possible.

---

# Atomic Tests

Each scenario validates exactly one business objective.

Avoid combining unrelated workflows.

---

# Independent Tests

Every scenario should run:

- Individually
- In parallel
- In random order

---

# Maintainability

Favor reusable steps.

Avoid duplicated scenarios.

Keep scenarios short.

---

# Scenario Length

Recommended

5–8 steps

Maximum

10 steps

Long scenarios indicate multiple business flows.

---

# AI Agent Checklist

Before generating any scenario, verify:

✓ Business value

✓ Single business goal

✓ Happy Path considered

✓ Negative cases considered

✓ Boundary cases considered

✓ Independent

✓ Parallel-safe

✓ Readable

✓ Reusable

✓ Maintainable

✓ No implementation details

✓ No locators

✓ No Playwright code

✓ Uses business language

---

# Final Principle

Good UI automation is not measured by the number of tests.

It is measured by:

- Stability
- Maintainability
- Business coverage
- Fast feedback
- Low maintenance cost