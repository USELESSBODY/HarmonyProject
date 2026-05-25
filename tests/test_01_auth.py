"""
TEST SUITE 1: Authentication
- Login as admin
- Login as user
- Invalid credentials rejected
- Logout works
"""
import time
import pytest
from selenium.webdriver.common.by import By
from helpers import LoginPage, wait_for, wait_url_contains, BASE_URL

ADMIN_EMAIL    = "admin@company.com"
ADMIN_PASSWORD = "Password123!"
USER_EMAIL     = "maria.ionescu@company.com"
USER_PASSWORD  = "Password123!"


class TestAuthentication:

    def test_01_login_page_loads(self, driver):
        """Login page should render with email and password fields."""
        driver.get(f"{BASE_URL}/login")
        time.sleep(1)

        email_input = wait_for(driver, By.CSS_SELECTOR, "input[type='email']")
        pw_input    = wait_for(driver, By.CSS_SELECTOR, "input[type='password']")
        submit_btn  = wait_for(driver, By.CSS_SELECTOR, "button[type='submit']")

        assert email_input.is_displayed(), "Email field not visible"
        assert pw_input.is_displayed(),    "Password field not visible"
        assert submit_btn.is_displayed(),  "Submit button not visible"
        print("Login page renders correctly")

    def test_02_invalid_credentials_rejected(self, driver):
        """Wrong password should show error message."""
        page = LoginPage(driver)
        page.open()
        time.sleep(0.5)

        driver.find_element(By.CSS_SELECTOR, "input[type='email']").send_keys("admin@company.com")
        driver.find_element(By.CSS_SELECTOR, "input[type='password']").send_keys("WrongPassword!")
        driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()
        time.sleep(2)

        # Should still be on login page
        assert "/login" in driver.current_url or "/admin" not in driver.current_url
        print("Invalid credentials correctly rejected")

    def test_03_admin_login_success(self, driver):
        """Admin should be redirected to /admin dashboard."""
        page = LoginPage(driver)
        page.login(ADMIN_EMAIL, ADMIN_PASSWORD)

        wait_url_contains(driver, "/admin")
        assert "/admin" in driver.current_url, f"Expected /admin, got {driver.current_url}"

        # Admin name visible in navbar
        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Popescu Alexandru" in body or "ADMIN" in body, "Admin name not in navbar"
        print(" Admin login and redirect successful")

    def test_04_admin_dashboard_elements(self, driver):
        """Admin dashboard should show stats cards and navigation."""
        driver.get(f"{BASE_URL}/admin")
        time.sleep(1.5)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Admin Dashboard" in body,     "Dashboard title missing"
        assert "Total Complaints" in body,    "Stats card missing"
        assert "All Complaints" in body,      "Nav link missing"
        assert "Reports" in body,             "Reports nav missing"
        print(" Admin dashboard elements present")

    def test_05_admin_logout(self, driver):
        """Logout should return to login page."""
        page = LoginPage(driver)
        page.logout()
        time.sleep(1)

        driver.get(f"{BASE_URL}/login")
        time.sleep(0.5)
        assert "login" in driver.current_url.lower() or driver.find_elements(By.CSS_SELECTOR, "input[type='email']")
        print(" Logout successful")

    def test_06_user_login_success(self, driver):
        """Regular user should be redirected to employee dashboard."""
        page = LoginPage(driver)
        page.login(USER_EMAIL, USER_PASSWORD)
        time.sleep(1.5)

        # User should NOT be on admin page
        assert "/admin" not in driver.current_url or driver.current_url == f"{BASE_URL}/"
        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Maria" in body or "Dashboard" in body or "Welcome" in body
        print(" User login successful")

    def test_07_user_cannot_access_admin(self, driver):
        """Regular user trying to access /admin should be redirected."""
        driver.get(f"{BASE_URL}/admin/users")
        time.sleep(1.5)

        # Should be redirected away from admin
        assert "/admin/users" not in driver.current_url or "Users" not in driver.find_element(By.TAG_NAME, "body").text
        print(" User cannot access admin pages")
