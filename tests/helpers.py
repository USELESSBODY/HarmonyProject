"""
Helper utilities and Page Objects for the test suite.
"""
import time
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.keys import Keys

BASE_URL = "http://localhost:5173"
WAIT = 10


def wait_for(driver, by, value, timeout=WAIT):
    return WebDriverWait(driver, timeout).until(
        EC.presence_of_element_located((by, value))
    )

def wait_clickable(driver, by, value, timeout=WAIT):
    return WebDriverWait(driver, timeout).until(
        EC.element_to_be_clickable((by, value))
    )

def wait_text(driver, by, value, text, timeout=WAIT):
    return WebDriverWait(driver, timeout).until(
        EC.text_to_be_present_in_element((by, value), text)
    )

def wait_url_contains(driver, fragment, timeout=WAIT):
    WebDriverWait(driver, timeout).until(EC.url_contains(fragment))

def slow_type(element, text, delay=0.04):
    for ch in text:
        element.send_keys(ch)
        time.sleep(delay)


class LoginPage:
    def __init__(self, driver):
        self.driver = driver

    def open(self):
        self.driver.get(f"{BASE_URL}/login")

    def login(self, email, password):
        self.open()
        time.sleep(0.5)
        email_input = wait_for(self.driver, By.CSS_SELECTOR, "input[type='email']")
        email_input.clear()
        email_input.send_keys(email)

        pw_input = wait_for(self.driver, By.CSS_SELECTOR, "input[type='password']")
        pw_input.clear()
        pw_input.send_keys(password)

        btn = wait_clickable(self.driver, By.CSS_SELECTOR, "button[type='submit']")
        btn.click()
        time.sleep(1.5)

    def logout(self):
        try:
            logout_btn = wait_clickable(self.driver, By.CSS_SELECTOR, "button[title='Logout']")
            logout_btn.click()
            time.sleep(1)
        except Exception:
            self.driver.get(f"{BASE_URL}/login")
            # Clear localStorage
            self.driver.execute_script("localStorage.clear()")
            self.driver.refresh()
            time.sleep(1)
