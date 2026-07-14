@ui
Feature: User Interactions and E2E Flows
  As a customer of the store
  I want to browse products, manage my cart, and authenticate
  So that I can complete my shopping journeys

  Background:
    Given the user is on the Home page

  Scenario: Guest user can view the homepage
    Then the Home page is displayed successfully

  Scenario: Guest user can view the product list
    Then the product list is visible

  Scenario: Guest user can view product details
    When the user views details for the product "Samsung galaxy s6"
    Then the product details are displayed for "Samsung galaxy s6"

  Scenario: Guest user can register a new account successfully
    When the user registers a new account
    Then the registration is successful

  Scenario: Registered user can log in with valid credentials
    Given the user is a registered user
    When the user logs in with valid credentials
    Then the user is logged in successfully

  Scenario: Registered user can add a product to the cart
    Given the user is logged in
    And the user views details for the product "Samsung galaxy s6"
    When the user adds the product to the shopping cart
    Then the cart addition is confirmed

  Scenario: Registered user can verify products in the shopping cart
    Given the user is logged in
    And the user has a product in the shopping cart
    When the user opens the shopping cart
    Then the shopping cart contains the product "Samsung galaxy s6"

  Scenario: Registered user can add duplicate products to the cart
    Given the user is logged in
    And the user views details for the product "Samsung galaxy s6"
    When the user adds the product to the shopping cart twice
    And the user opens the shopping cart
    Then the shopping cart contains duplicate items of "Samsung galaxy s6"

  Scenario: Guest user cannot log in with unregistered credentials
    Given the user is on the Home page
    When the user logs in with unregistered credentials
    Then a login error alert is displayed

  Scenario: Guest user cannot register an account with empty credentials
    Given the user is on the Home page
    When the user registers an account with empty credentials
    Then a registration error alert is displayed

  Scenario: User cannot access the authenticated cart view after logging out
    Given the user is logged in
    And the user opens the shopping cart
    When the user logs out
    And the user navigates back in browser history
    Then the authenticated cart view is inaccessible

  Scenario: User cannot complete a purchase with a missing phone number
    Given the user has a product in the shopping cart
    And the user opens the shopping cart
    And the user initiates the purchase flow
    When the user completes the purchase form with a missing phone number
    Then a purchase validation error is displayed
