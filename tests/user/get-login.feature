@user
Feature: Acknowledge a demo login
  @positive
  Scenario: Log in with my test-owned demo user
    Given a test-owned user exists
    When I log in with my demo user
    Then the login acknowledgement includes expiry and rate limit headers

  @negative @contract-gap
  Scenario: Reject nonexistent login credentials
    When I log in with nonexistent credentials
    Then the invalid login is rejected
