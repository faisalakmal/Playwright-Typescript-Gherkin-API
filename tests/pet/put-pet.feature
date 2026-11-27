@pet
Feature: Update a pet
  @positive
  Scenario: Update my pet name and availability
    Given a test-owned pet exists
    When I update my pet name and mark it sold
    Then the pet response matches my submitted details
    And my pet details are persisted

  @negative @contract-gap
  Scenario: Reject an invalid identifier type on pet update
    When I update a pet with an invalid identifier type
    Then the invalid pet update is rejected
