"""
TEST SUITE 3: Admin - User & Asset Management
- View all users
- Add new user
- View all assets
- Add new asset
- View departments
"""
import time
import pytest
import random
import string
from selenium.webdriver.common.by import By
from helpers import LoginPage, wait_for, wait_clickable, BASE_URL

ADMIN_EMAIL    = "admin@company.com"
ADMIN_PASSWORD = "Password123!"


def random_suffix():
    return ''.join(random.choices(string.digits, k=4))


class TestAdminManagement:

    def test_01_admin_sees_users_page(self, driver):
        """Users management page should load with employee table."""
        page = LoginPage(driver)
        page.login(ADMIN_EMAIL, ADMIN_PASSWORD)
        time.sleep(1)

        driver.get(f"{BASE_URL}/admin/users")
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Manage Users" in body or "Users" in body, "Users page not loaded"

        rows = driver.find_elements(By.CSS_SELECTOR, "table tbody tr")
        assert len(rows) > 0, "No users in table"
        print(f" Users page shows {len(rows)} employees")

    def test_02_add_new_employee(self, driver):
        """Admin should be able to add a new employee."""
        driver.get(f"{BASE_URL}/admin/users")
        time.sleep(1.5)

        suffix = random_suffix()
        new_name  = f"Test User {suffix}"
        new_email = f"testuser{suffix}@company.com"
        new_pass  = "Password123!"

        # Click Add Employee button
        add_btns = driver.find_elements(By.XPATH,
            "//button[contains(text(),'Add') or contains(text(),'Employee') or contains(text(),'Angajat')]")
        assert len(add_btns) > 0, "Add Employee button not found"
        add_btns[0].click()
        time.sleep(1)

        # Fill form
        inputs = driver.find_elements(By.CSS_SELECTOR, "input.form-input")
        filled = 0
        for inp in inputs:
            placeholder = inp.get_attribute("placeholder") or ""
            input_type  = inp.get_attribute("type") or "text"

            if "name" in placeholder.lower() or filled == 0:
                inp.clear(); inp.send_keys(new_name); filled += 1
            elif "email" in placeholder.lower() or "email" in input_type:
                inp.clear(); inp.send_keys(new_email); filled += 1
            elif "password" in placeholder.lower() or "password" in input_type:
                inp.clear(); inp.send_keys(new_pass); filled += 1

        # Select department
        selects = driver.find_elements(By.CSS_SELECTOR, "select.form-input")
        for sel in selects:
            opts = sel.find_elements(By.TAG_NAME, "option")
            if len(opts) > 1:
                opts[1].click()
                break

        time.sleep(0.3)

        # Submit
        submit_btns = driver.find_elements(By.XPATH,
            "//button[contains(text(),'Create') or contains(text(),'Cre') or contains(text(),'✓')]")
        if not submit_btns:
            submit_btns = driver.find_elements(By.CSS_SELECTOR, "button[type='submit']")
        
        assert len(submit_btns) > 0, "Create button not found"
        submit_btns[0].click()
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert new_name in body or new_email in body, \
            f"New employee '{new_name}' not visible after creation"
        print(f"New employee '{new_name}' created successfully")

    def test_03_admin_sees_assets_page(self, driver):
        """Assets management page should load with asset table."""
        driver.get(f"{BASE_URL}/admin/assets")
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Manage Assets" in body or "Assets" in body, "Assets page not loaded"

        rows = driver.find_elements(By.CSS_SELECTOR, "table tbody tr")
        assert len(rows) > 0, "No assets in table"
        print(f"Assets page shows {len(rows)} assets")

    def test_04_add_new_asset(self, driver):
        """Admin should be able to add a new asset."""
        driver.get(f"{BASE_URL}/admin/assets")
        time.sleep(1.5)

        suffix = random_suffix()
        asset_name = f"Test Monitor {suffix}"
        asset_sn   = f"TST-{suffix}-0001"

        # Click Add Asset button
        add_btns = driver.find_elements(By.XPATH,
            "//button[contains(text(),'Add') or contains(text(),'Asset') or contains(text(),'+')]")
        assert len(add_btns) > 0, "Add Asset button not found"
        add_btns[0].click()
        time.sleep(1)

        # Fill form
        inputs = driver.find_elements(By.CSS_SELECTOR, "input.form-input")
        for inp in inputs:
            placeholder = (inp.get_attribute("placeholder") or "").lower()
            if "name" in placeholder or "asset" in placeholder or "denumire" in placeholder:
                inp.clear(); inp.send_keys(asset_name)
            elif "serial" in placeholder or "serie" in placeholder or "sn" in placeholder:
                inp.clear(); inp.send_keys(asset_sn)

        # Select employee
        selects = driver.find_elements(By.CSS_SELECTOR, "select.form-input")
        for sel in selects:
            opts = sel.find_elements(By.TAG_NAME, "option")
            if len(opts) > 1:
                opts[1].click()
                break

        time.sleep(0.3)

        # Submit
        submit_btns = driver.find_elements(By.XPATH,
            "//button[contains(text(),'Create') or contains(text(),'Cre')]")
        if not submit_btns:
            submit_btns = driver.find_elements(By.CSS_SELECTOR, "button[type='submit']")

        assert len(submit_btns) > 0, "Create button not found"
        submit_btns[0].click()
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert asset_name in body or asset_sn in body, \
            f"New asset '{asset_name}' not visible after creation"
        print(f"New asset '{asset_name}' created successfully")

    def test_05_departments_page_loads(self, driver):
        """Departments page should show department cards."""
        driver.get(f"{BASE_URL}/admin/departments")
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Department" in body or "Departament" in body, "Departments page not loaded"
        assert "IT" in body, "IT department not found"
        assert "HR" in body, "HR department not found"
        print("Departments page loads with correct data")

    def test_06_reports_page_loads(self, driver):
        """Reports page should load with report generation options."""
        driver.get(f"{BASE_URL}/admin/reports")
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Report" in body or "Raport" in body, "Reports page not loaded"
        assert "PDF" in body or "Download" in body or "Export" in body, \
            "Download/Export option not found"
        print("Reports page loads with PDF generation options")
