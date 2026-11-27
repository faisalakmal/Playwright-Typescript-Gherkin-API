@user
Feature: Acknowledge demo logout
  @positive
  Scenario: Log out after a demo login
    Given my demo login is acknowledged
    When I log out
    Then logout is acknowledged

  # Negative session precondition: this demo acknowledges logout without a login.
  # It does not provide a session-enforcement guarantee.
  @negative
  Scenario: Logout without a prior login remains an acknowledgement
    When I log out
    Then logout is acknowledged
