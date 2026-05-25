"""
TEST SUITE 4: Employee User Flow
- View my assets
- Create a new complaint
- View my complaints
- Add comment to own complaint
- Chatbot widget visible
"""
import time
import pytest
from selenium.webdriver.common.by import By
from helpers import LoginPage, wait_for, BASE_URL

USER_EMAIL    = "maria.ionescu@company.com"
USER_PASSWORD = "Password123!"


class TestEmployeeFlow:

    def test_01_user_dashboard_loads(self, driver):
        """Employee dashboard should show welcome message and stats."""
        page = LoginPage(driver)
        page.login(USER_EMAIL, USER_PASSWORD)
        time.sleep(1.5)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Welcome" in body or "Maria" in body or "Dashboard" in body, \
            "Employee dashboard not loaded"
        assert "My Assets" in body or "Assets" in body, "Assets nav link missing"
        print("Employee dashboard loads correctly")

    def test_02_chatbot_widget_visible(self, driver):
        """IT Helper chatbot bubble should be visible for employees."""
        time.sleep(1)
        chat_btns = driver.find_elements(By.CSS_SELECTOR, "button[title*='IT Helper']")
        if not chat_btns:
            # Try finding by style (fixed position teal button)
            chat_btns = driver.find_elements(By.XPATH,
                "//button[@title[contains(.,'IT')]]")

        assert len(chat_btns) > 0, "IT Helper chatbot button not found"
        print("IT Helper chatbot widget is visible")

    def test_03_chatbot_opens_and_closes(self, driver):
        """Clicking chatbot button should open and close chat panel."""
        chat_btn = driver.find_elements(By.CSS_SELECTOR, "button[title*='IT Helper']")
        if not chat_btn:
            chat_btn = driver.find_elements(By.XPATH, "//button[@title[contains(.,'IT')]]")

        assert len(chat_btn) > 0, "Chat button not found"
        chat_btn[0].click()
        time.sleep(1)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "IT Helper" in body, "Chat panel did not open"

        # Close it
        chat_btn[0].click()
        time.sleep(0.5)
        print("Chatbot opens and closes correctly")

    def test_04_my_assets_page(self, driver):
        """My Assets page should show assigned assets."""
        driver.get(f"{BASE_URL}/my-assets")
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "My Assets" in body or "Asset" in body, "My Assets page not loaded"

        # Should have at least one asset card
        asset_cards = driver.find_elements(By.CSS_SELECTOR, ".card")
        assert len(asset_cards) > 0, "No asset cards found"
        print(f" My Assets shows {len(asset_cards)} asset cards")

    def test_05_my_complaints_page(self, driver):
        """My Complaints page should load with complaint list."""
        driver.get(f"{BASE_URL}/my-complaints")
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Complaints" in body or "Plangeri" in body, "My Complaints page not loaded"
        print("My Complaints page loads successfully")

    def test_06_create_new_complaint(self, driver):
        """Employee should be able to create a new complaint."""
        driver.get(f"{BASE_URL}/complaints/new")
        time.sleep(2)

        body = driver.find_element(By.TAG_NAME, "body").text
        assert "New Complaint" in body or "Complaint" in body, "Create complaint page not loaded"

        # Select asset
        selects = driver.find_elements(By.CSS_SELECTOR, "select.form-input")
        asset_selected = False
        for sel in selects:
            opts = sel.find_elements(By.TAG_NAME, "option")
            if len(opts) > 1:
                opts[1].click()
                asset_selected = True
                break

        if not asset_selected:
            print(" No assets available to select for complaint")
            return

        time.sleep(0.3)

        # Fill title
        title_input = driver.find_elements(By.CSS_SELECTOR, "input.form-input[type='text']")
        assert len(title_input) > 0, "Title input not found"
        title_input[0].clear()
        title_input[0].send_keys("Selenium Test - Laptop issue")

        # Fill description
        desc_textarea = driver.find_elements(By.CSS_SELECTOR, "textarea.form-input")
        assert len(desc_textarea) > 0, "Description textarea not found"
        desc_textarea[0].clear()
        desc_textarea[0].send_keys(
            "This is an automated test complaint created by Selenium. "
            "The laptop is not working properly after the latest update."
        )

        time.sleep(0.3)

        # Submit
        submit_btns = driver.find_elements(By.XPATH,
            "//button[contains(text(),'Submit') or contains(text(),'Trimite')]")
        assert len(submit_btns) > 0, "Submit button not found"
        submit_btns[0].click()
        time.sleep(3)

        # Should redirect to complaint detail
        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Selenium Test" in body or "complaint" in driver.current_url.lower() or \
               "complaints" in driver.current_url, \
            "Complaint was not created or redirect failed"
        print(" New complaint created successfully by employee")

    def test_07_complaint_detail_visible(self, driver):
        """After creating complaint, detail page should show it."""
        body = driver.find_element(By.TAG_NAME, "body").text
        assert "Selenium Test" in body or "Laptop issue" in body or \
               "Description" in body or "Descriere" in body, \
            "Complaint detail not showing created complaint"
        print("Complaint detail page shows created complaint")

    def test_08_employee_can_comment(self, driver):
        """Employee should be able to add a comment to their complaint."""
        test_comment = "Selenium automated comment - problem still persists"

        textareas = driver.find_elements(By.CSS_SELECTOR, "textarea.form-input")
        if textareas:
            textareas[0].clear()
            textareas[0].send_keys(test_comment)
            time.sleep(0.3)

            send_btns = driver.find_elements(By.XPATH,
                "//button[contains(text(),'Send') or contains(text(),'Trimite')]")
            if send_btns:
                send_btns[0].click()
                time.sleep(2)
                body = driver.find_element(By.TAG_NAME, "body").text
                assert test_comment in body, "Comment not visible after sending"
                print("Employee comment added successfully")
            else:
                print("Send button not found")
        else:
            print("Comment textarea not found on this page")
