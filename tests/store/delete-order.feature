@store
Feature: Delete an order
  @positive
  Scenario: Delete my order and verify it is gone
    Given a test-owned order exists
    When I delete my order
    Then the order deletion is acknowledged
    And my deleted order is no longer retrievable

  @negative
  Scenario: Deleting a nonexistent order returns not found
    When I delete a nonexistent order
    Then the missing order deletion returns not found
