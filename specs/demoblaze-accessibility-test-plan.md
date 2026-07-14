# Demoblaze Accessibility Test Plan

## Application Overview

This plan defines Cucumber-based accessibility test scenarios for https://demoblaze.com using Playwright and axe-core. It covers homepage, product detail, cart, and login/register modal flows. Each scenario must classify axe-core findings by severity (critical, serious, moderate, minor), attach the findings list to the Cucumber report, and include prioritized remediation recommendations for at least three critical/serious issues when they exist.

## Test Scenarios

### 1. Demoblaze Accessibility Scanning

**Seed:** `seed.spec.ts`

#### 1.1. homepage should scan accessibility and report severity groups

**File:** `tests/accessibility/homepage-accessibility.spec.ts`

**Steps:**
  1. Open the Demoblaze homepage in a fresh browser context.
    - expect: The homepage loads successfully with the STORE title visible.
    - expect: The primary navigation, carousel controls, category links, and product listing are available for accessibility scanning.
  2. Run an axe-core scan on the homepage without filtering rules.
    - expect: Violations are classified into critical, serious, moderate, and minor groups.
    - expect: The report clearly states whether critical violations exist.
  3. Attach the grouped axe-core violations to the Cucumber report.
    - expect: The Cucumber report contains an attached violation list for the homepage scan.
    - expect: Each violation entry includes the title, severity, affected element or region, and recommended fix.
  4. Review homepage findings for prioritization.
    - expect: If critical or serious findings are present, at least three prioritized remediation recommendations are included in the output.
    - expect: The output distinguishes between blocking issues and lower-priority issues.

#### 1.2. product detail page should scan accessibility after navigating from homepage

**File:** `tests/accessibility/product-detail-accessibility.spec.ts`

**Steps:**
  1. Open the homepage and navigate to a product detail page by selecting a visible product card or product link.
    - expect: The product detail page opens successfully.
    - expect: The product title, price, description area, and Add to cart action are present.
  2. Run an axe-core scan on the product detail page.
    - expect: Violations are grouped by severity: critical, serious, moderate, minor.
    - expect: Any empty or unlabeled interactive area on the detail page is captured in the findings list.
  3. Attach the product detail findings to the Cucumber report.
    - expect: The report contains the product detail violation list as an attachment.
    - expect: The attachment includes enough detail to identify the affected control or content region.
  4. Summarize remediation priorities for the product detail page.
    - expect: If critical or serious issues exist, the report includes prioritized fixes with at least three actionable recommendations overall when applicable.
    - expect: The scan result is traceable back to the specific product detail page.

#### 1.3. cart page should scan accessibility in empty and populated states

**File:** `tests/accessibility/cart-accessibility.spec.ts`

**Steps:**
  1. Open the cart page in a fresh state and confirm the empty-cart layout.
    - expect: The cart page loads successfully with Products, Total, and Place Order visible.
    - expect: The empty state is captured as part of the scan context.
  2. Run an axe-core scan on the empty cart page.
    - expect: Violations are classified into critical, serious, moderate, and minor.
    - expect: The scan output identifies any issues in the table, totals area, or Place Order control.
  3. Attach the cart-page findings to the Cucumber report.
    - expect: The Cucumber report includes the cart violation list as an attachment.
    - expect: Each finding includes severity and a short fix suggestion.
  4. If product data is added to the cart during setup, rerun the scan on the populated cart state.
    - expect: The populated cart state is scanned independently from the empty state.
    - expect: State-specific issues are reported separately so the results are not mixed.

#### 1.4. login and sign up modal should scan accessibility and validation states

**File:** `tests/accessibility/auth-modal-accessibility.spec.ts`

**Steps:**
  1. Open the login and sign up modals from the Demoblaze navigation in a fresh context.
    - expect: The login modal and sign up modal can be displayed independently.
    - expect: Username and password fields are visible in both modals.
  2. Run an axe-core scan while the auth modal is open.
    - expect: Violations are grouped by critical, serious, moderate, and minor severity.
    - expect: Modal-specific concerns such as focus handling, labels, and close controls are included when present.
  3. Trigger basic validation states by attempting to submit empty credentials in login and sign up forms.
    - expect: Validation feedback areas are exposed to the scan context.
    - expect: Any error messaging or missing association is reflected in the findings list.
  4. Attach the authentication modal findings to the Cucumber report.
    - expect: The report contains a separate attachment for auth modal violations.
    - expect: If critical or serious findings exist, prioritized fixes are listed alongside the attachment.

#### 1.5. cross-page reporting should preserve severity classification and attachments

**File:** `tests/accessibility/reporting-accessibility.spec.ts`

**Steps:**
  1. Run the accessibility scenarios for homepage, product detail, cart, and auth modal as independent scans.
    - expect: Each page produces its own result set and does not reuse findings from another page.
    - expect: Severity classification is consistent across all scans.
  2. Verify the generated Cucumber report artifacts.
    - expect: Every page scan includes an attached axe-core violation list.
    - expect: The report can be filtered or read to identify critical, serious, moderate, and minor issues separately.
  3. Review the aggregated output for remediation quality.
    - expect: At least three critical or serious findings, when present, have prioritized fix recommendations.
    - expect: The report distinguishes between scan results and remediation guidance.
