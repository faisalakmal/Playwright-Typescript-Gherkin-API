@user
Feature: Retrieve a user
  @positive
  Scenario: Retrieve my user contact details and status
    Given a test-owned user exists
    When I retrieve my user
    Then the user response matches my submitted public details

  @negative
  Scenario: A nonexistent user is not found
    When I retrieve a nonexistent user
    Then the user is not found
