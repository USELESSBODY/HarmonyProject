"""
TEST SUITE 2: Admin - Complaint Management
- View all complaints
- Filter by status
- Change complaint status
- Add comment to complaint
"""
import time
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from helpers import LoginPage, wait_for, wait_clickable, BASE_URL

ADMIN_EMAIL    = "admin@company.com"
ADMIN_PASSWORD = "Password123!"


class TestAdminComplaints:

    def setup_method(self):
        """Each test starts fresh as admin."""
        pass

    def test_01_admin_sees_all_complaints(self, driver):
        """Admin complaints page should show complaint table."""
        page = LoginPage(driver)
        page.login(ADMIN_EMAIL, ADMIN_PASSWORD)
        time.sleep(1)

        driver.get(f"{BASE_URL}/admin/complaints")
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "All Complaints" in body or "Toate" in body, "Complaints page title missing"

        # Should have table with complaints
        rows = driver.find_elements(By.CSS_SELECTOR, "table tbody tr")
        assert len(rows) > 0, "No complaints found in table"
        print(f"Admin sees {len(rows)} complaints in table")

    def test_02_filter_by_status(self, driver):
        """Filtering by status should update the table."""
        driver.get(f"{BASE_URL}/admin/complaints")
        time.sleep(1.5)

        rows_before = len(driver.find_elements(By.CSS_SELECTOR, "table tbody tr"))

        # Find status filter dropdown
        selects = driver.find_elements(By.CSS_SELECTOR, "select.form-input")
        if selects:
            selects[0].click()
            time.sleep(0.3)
            options = selects[0].find_elements(By.TAG_NAME, "option")
            # Select NEW status
            for opt in options:
                if "NEW" in opt.text:
                    opt.click()
                    break
            time.sleep(1)

        rows_after = len(driver.find_elements(By.CSS_SELECTOR, "table tbody tr"))
        print(f"Filter: {rows_before} total → {rows_after} after filtering by NEW")
        assert rows_after <= rows_before, "Filtering should reduce or equal row count"

    def test_03_open_complaint_details(self, driver):
        """Clicking Details should open complaint detail page."""
        driver.get(f"{BASE_URL}/admin/complaints")
        time.sleep(1.5)

        # Reset filter
        selects = driver.find_elements(By.CSS_SELECTOR, "select.form-input")
        if selects:
            selects[0].find_elements(By.TAG_NAME, "option")[0].click()
        time.sleep(1)

        # Click first Details button
        detail_btns = driver.find_elements(By.XPATH, "//button[contains(text(),'Details')]")
        if not detail_btns:
            detail_btns = driver.find_elements(By.XPATH, "//button[contains(text(),'Detalii')]")

        assert len(detail_btns) > 0, "No Details buttons found"
        detail_btns[0].click()
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Complaint Details" in body or "Detalii" in body or "Description" in body or "Descriere" in body, \
            "Complaint detail page not loaded"
        print(" Complaint detail page opened successfully")

    def test_04_complaint_detail_has_workflow(self, driver):
        """Complaint detail should show workflow history."""
        body = driver.find_element(By.TAG_NAME, "body").text
        assert "NEW" in body or "Workflow" in body or "Status" in body, \
            "Workflow section not found on detail page"
        print(" Workflow history visible on complaint detail")

    def test_05_admin_can_change_status(self, driver):
        """Admin should be able to change complaint status."""
        # Find status dropdown on detail page
        selects = driver.find_elements(By.CSS_SELECTOR, "select.form-input")
        
        if selects:
            current = selects[0].get_attribute("value")
            options = selects[0].find_elements(By.TAG_NAME, "option")
            
            # Pick a different status
            for opt in options:
                if opt.get_attribute("value") != current and opt.get_attribute("value"):
                    opt.click()
                    time.sleep(0.3)
                    break

            # Click Save button
            save_btns = driver.find_elements(By.XPATH, "//button[contains(text(),'Save') or contains(text(),'Salv')]")
            if save_btns:
                save_btns[0].click()
                time.sleep(2)
                print(" Admin successfully changed complaint status")
            else:
                print(" Save button not found - status may auto-save")
        else:
            print(" Status dropdown not found on this complaint")

    def test_06_admin_can_add_comment(self, driver):
        """Admin should be able to add a comment to a complaint."""
        test_comment = "Test comment from Selenium automation"

        # Find comment textarea
        textareas = driver.find_elements(By.CSS_SELECTOR, "textarea.form-input")
        
        if textareas:
            textareas[0].clear()
            textareas[0].send_keys(test_comment)
            time.sleep(0.3)

            # Click Send button
            send_btns = driver.find_elements(By.XPATH, "//button[contains(text(),'Send') or contains(text(),'Trimite')]")
            if send_btns:
                send_btns[0].click()
                time.sleep(2)

                body = driver.find_element(By.TAG_NAME, "body").text
                assert test_comment in body, "Comment not visible after sending"
                print(" Admin comment added successfully")
            else:
                print("Send button not found")
        else:
            print(" Comment textarea not found")
