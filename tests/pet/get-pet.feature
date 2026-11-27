@pet
Feature: Retrieve a pet
  @positive
  Scenario: Retrieve my persisted pet details
    Given a test-owned pet exists
    When I retrieve my pet
    Then the pet response matches my submitted details

  @negative
  Scenario: A nonexistent pet is not found
    When I retrieve a nonexistent pet
    Then the pet is not found

  @negative @contract-gap
  Scenario: Reject a malformed pet identifier
    When I retrieve a pet with a malformed identifier
    Then the malformed pet identifier is rejected
