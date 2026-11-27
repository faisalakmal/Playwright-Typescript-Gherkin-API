@store
Feature: Place an order
  @positive
  Scenario Outline: Place an order with quantity <quantity> and completion <complete>
    Given an order for a test-owned pet with quantity <quantity> and completion "<complete>"
    When I place the order
    Then the order response matches my submitted details
    And my order details are persisted

    Examples:
      | quantity | complete |
      | 1        | false    |
      | 2        | true     |

  @negative @contract-gap
  Scenario: Reject an invalid order identifier type
    When I place an order with an invalid identifier type
    Then the invalid order is rejected
