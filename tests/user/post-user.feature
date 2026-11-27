@user
Feature: Create a user
  @positive
  Scenario: Create a unique user with contact details
    Given a unique user payload
    When I create the user
    Then the user write is acknowledged
    And my user details are persisted

  # Consumer validation expectation: Swagger specifies only a default response for creation.
  @negative @contract-gap
  Scenario: Reject an invalid user identifier type on creation
    When I create a user with an invalid identifier type
    Then the invalid user payload is rejected
