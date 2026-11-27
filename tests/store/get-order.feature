@store
Feature: Retrieve an order
  @positive
  Scenario: Retrieve my purchase order
    Given a test-owned order exists
    When I retrieve my order
    Then the order response matches my submitted details

  @negative
  Scenario: A nonexistent order is not found
    When I retrieve a nonexistent order
    Then the order is not found

  @negative @contract-gap
  Scenario: Reject a malformed order identifier
    When I retrieve an order with a malformed identifier
    Then the malformed order identifier is rejected
