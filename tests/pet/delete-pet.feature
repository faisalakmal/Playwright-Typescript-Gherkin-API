@pet
Feature: Delete a pet
  @positive
  Scenario: Delete my pet and verify it is gone
    Given a test-owned pet exists
    When I delete my pet
    Then the pet deletion is acknowledged
    And my deleted pet is no longer retrievable

  @negative
  Scenario: Deleting a nonexistent pet returns not found
    When I delete a nonexistent pet
    Then the missing pet deletion returns not found
