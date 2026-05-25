import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

BASE_URL = "http://localhost:5173"
ADMIN_EMAIL = "admin@company.com"
ADMIN_PASSWORD = "Password123!"
USER_EMAIL = "maria.ionescu@company.com"
USER_PASSWORD = "Password123!"


@pytest.fixture
def driver():
    """Fresh Chrome driver for each test."""
    options = Options()
    options.add_argument("--start-maximized")
    options.add_argument("--disable-notifications")

    driver = webdriver.Chrome(options=options)
    driver.implicitly_wait(8)

    yield driver

    driver.quit()


@pytest.fixture
def base_url():
    return BASE_URL