@store
Feature: Retrieve store inventory
  @positive
  Scenario: Inventory lists quantities by status
    When I retrieve the store inventory
    Then the inventory contains integer quantities by status

  # Negative authentication input: the public demo does not enforce its optional API key.
  # This asserts the demo limitation, not a production authorization guarantee.
  @negative
  Scenario: Inventory remains public when the API key is absent
    When I retrieve the inventory without an API key
    Then the inventory contains integer quantities by status
