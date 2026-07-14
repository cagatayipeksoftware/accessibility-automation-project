# Accessibility Testing & UI Automation with Playwright + Cucumber + Axe-Core

## Project Overview

This project performs **UI Automation** and **Accessibility Testing** for **[https://www.demoblaze.com](https://www.demoblaze.com)** using modern test automation tools and standard design patterns like the **Page Object Model (POM)**.

---

# What is WCAG?

**WCAG (Web Content Accessibility Guidelines)** is the international standard for making websites and web applications accessible to everyone, including people with disabilities.

It is published by the **W3C (World Wide Web Consortium)** through the **Web Accessibility Initiative (WAI)**.

WCAG helps developers create applications that can be used by people with:
- Visual impairments
- Hearing impairments
- Motor disabilities
- Cognitive disabilities
- Temporary impairments
- Situational limitations

The current widely adopted versions are **WCAG 2.1** and **WCAG 2.2**. Most accessibility tools, including **axe-core**, evaluate pages against these standards.

---

# The Four Principles of WCAG (POUR)

WCAG is built around four core principles:

### 1. Perceivable
Information and UI components must be presented in ways users can perceive.
* **Examples**:
  - Informative images must have alternative text (`alt`).
  - Videos should include captions.
  - Text must have sufficient color contrast.
  - Content should remain readable when zoomed.

### 2. Operable
Users must be able to operate the interface.
* **Examples**:
  - All functionality should work using only the keyboard.
  - Visible keyboard focus indicators.
  - No keyboard traps.
  - Enough time to complete actions.

### 3. Understandable
Users should be able to understand both the content and interface.
* **Examples**:
  - Clear and descriptive form labels.
  - Meaningful error messages.
  - Predictable navigation paths.
  - Consistent UI behavior.

### 4. Robust
Content must work across different browsers and assistive technologies (like screen readers).
* **Examples**:
  - Valid HTML markup.
  - Proper ARIA attributes and roles.
  - Semantic HTML elements.
  - Compatibility with screen readers.

---

# What is Axe-Core?

**Axe-Core** is one of the most widely used open-source accessibility testing engines. It automatically scans web pages and identifies accessibility violations according to WCAG rules.

### Key Advantages:
- **Fast**: Scans run in milliseconds.
- **Reliable**: Zero false positives philosophy.
- **Open Source**: Supported by a large accessibility community.
- **Industry Standard**: Widely integrated across modern testing frameworks.
- **Easy Playwright Integration**: Direct bindings via `@axe-core/playwright`.

> [!NOTE]
> Axe-Core does **not** replace manual accessibility testing (which checks usability, logical tab order, screen reader flow), but it catches up to 30%–50% of common accessibility issues automatically.

---

# Accessibility Severity Levels

Axe-Core categorizes violations based on their impact.

| Severity | Description | Priority |
| :--- | :--- | :--- |
| **Critical** | Prevents users from accessing or using essential functionality. | Highest |
| **Serious** | Significant accessibility barrier. | High |
| **Moderate** | Usability issue affecting accessibility. | Medium |
| **Minor** | Best practice or low-impact issue. | Low |

---

# Expected Project Architecture

```
src
├── pages
│   ├── HomePage.ts            # Homepage interactions and assertions
│   ├── ProductPage.ts         # Product detail page interactions and assertions
│   ├── CartPage.ts            # Cart interactions and assertions
│   └── AuthPage.ts            # Login/Register and API helpers
│
├── services
│   └── AccessibilityService.ts # Axe-Core scanner interface
│
├── steps
│   ├── ui.steps.ts            # Cucumber functional step definitions
│   └── accessibility.steps.ts # Cucumber accessibility scan definitions
│
├── hooks
│   └── hooks.ts               # Browser setup, teardown, and step timeouts
│
├── support
│   └── world.ts               # Cucumber custom world variables
│
└── utils
    └── ReportBuilder.ts       # Formatting reports and writing JSON/MD/HTML files
```

---

# Setup & Installation

Make sure Node.js is installed. Run the following commands:

```bash
# Install dependencies
npm ci

# Install Playwright browsers (Chromium)
npx playwright install chromium
```

---

# Running Tests

```bash
# Run all tests (UI and Accessibility)
npm test

# Run functional UI tests only
npm run test:ui

# Run accessibility scans only
npm run test:accessibility
```

---

# Test Coverage

## UI Automation Coverage
- **Home page**: Opens successfully.
- **Product list**: Displayed and contains expected items.
- **Product details**: Product detail page opens with correct product information.
- **Cart**: Add product to cart, check alert dialog.
- **Shopping Cart**: Verification of cart content.
- **Login**: Log in with credentials and verify welcome message.
- **Registration**: Register a new user and accept confirmation dialog.

## Accessibility Scan Coverage
Each of the following pages and modals is scanned using **axe-core**:
- **Home Page**
- **Product Detail Page**
- **Shopping Cart** (empty & populated states)
- **Login Modal**
- **Register (Sign Up) Modal**

During scans, the tool evaluates:
- Missing image alternative text (`alt` attributes).
- Empty links or buttons lacking accessible names.
- Form control labels.
- Color contrast ratios.
- Heading hierarchy and structural markers.
- Landmark placements and semantic tags.
- Proper use of ARIA roles and properties.

---

# Reporting

Accessibility findings are captured and attached directly to the Cucumber test report using the Cucumber `attach()` function:

```ts
this.attach(report, "text/plain");
```

Each accessibility finding contains:
- **Rule ID**
- **Impact Level**
- **Description**
- **Help Text / URL**
- **Affected Elements** (CSS Selector & HTML Snippet)

Violations are also automatically grouped into **Critical**, **Serious**, **Moderate**, and **Minor** categories. You can find detailed JSON, Markdown, and interactive HTML reports under the `test-results/accessibility-reports/` directory after running the scans.

---

# Priority Fix Recommendations & Guidance

Below are the three high-priority issues typically identified by axe-core scans, along with instructions and code examples for remediation:

### 1. Missing Alternative Text (Critical)
* **Problem**: Informative images without descriptive `alt` attributes cannot be interpreted by screen readers, rendering them invisible or confusing to visually impaired users.
* **Remediation**: Provide alternative text describing the image content. For purely decorative images, use empty `alt=""`.
* **Example**:
  ```html
  <!-- BAD -->
  <img src="phone.png">

  <!-- GOOD -->
  <img src="phone.png" alt="Samsung Galaxy S24 smartphone in black color">
  ```

### 2. Links Without Accessible Names (Serious)
* **Problem**: Links containing no visible text or descriptive labels cannot be understood by assistive technologies (e.g. icon-only links).
* **Remediation**: Provide meaningful visible link text, or use an `aria-label` attribute if the link is icon-only.
* **Example**:
  ```html
  <!-- BAD -->
  <a href="/cart"><i class="fa fa-shopping-cart"></i></a>

  <!-- GOOD -->
  <a href="/cart" aria-label="Shopping Cart"><i class="fa fa-shopping-cart"></i></a>
  ```

### 3. Form Controls Without Labels (Serious)
* **Problem**: Input fields without associated `<label>` elements make forms extremely difficult or impossible to fill out for screen reader users, who will not receive any cues about what to enter.
* **Remediation**: Associate every input control with a `<label>` element using matching `for` and `id` attributes.
* **Example**:
  ```html
  <!-- BAD -->
  <input id="username">

  <!-- GOOD -->
  <label for="username">Username</label>
  <input id="username">
  ```
