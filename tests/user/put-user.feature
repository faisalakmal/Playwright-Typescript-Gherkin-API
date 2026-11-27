@user
Feature: Update a user
  @positive
  Scenario: Update my user contact details and status
    Given a test-owned user exists
    When I update my user contact details and status
    Then the user write is acknowledged
    And my user details are persisted

  @negative @contract-gap
  Scenario: Reject an invalid identifier type on user update
    When I update a user with an invalid identifier type
    Then the invalid user payload is rejected
