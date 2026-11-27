@user
Feature: Delete a user
  @positive
  Scenario: Delete my user and verify it is gone
    Given a test-owned user exists
    When I delete my user
    Then the user deletion is acknowledged
    And my deleted user is no longer retrievable

  @negative
  Scenario: Deleting a nonexistent user returns not found
    When I delete a nonexistent user
    Then the missing user deletion returns not found
