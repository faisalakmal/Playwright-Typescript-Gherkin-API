@pet
Feature: Create a pet
  @positive
  Scenario Outline: Create a unique pet with status <status>
    Given a unique pet with status "<status>"
    When I create the pet
    Then the pet response matches my submitted details
    And my pet details are persisted

    Examples:
      | status    |
      | available |
      | pending   |
      | sold      |

  @negative @contract-gap
  Scenario: Reject a pet with an invalid identifier type
    When I submit a pet with an invalid identifier type
    Then the invalid pet creation is rejected
