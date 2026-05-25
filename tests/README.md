# Selenium Test Suite - Asset Complaint Hub

## Setup

```bash
cd tests
pip install -r requirements.txt
```

## Run Tests

```bash
# Run all tests with HTML report
python run_tests.py

# Or run manually with pytest
pytest -v --html=test_report.html --self-contained-html -s

# Run only one test file
pytest test_01_auth.py -v -s

# Run specific test
pytest test_02_admin_complaints.py::TestAdminComplaints::test_01_admin_sees_all_complaints -v -s
```

## Test Coverage

| File | Tests | What it tests |
|------|-------|---------------|
| test_01_auth.py | 7 | Login, logout, invalid creds, role access |
| test_02_admin_complaints.py | 6 | View complaints, filter, change status, add comment |
| test_03_admin_management.py | 6 | Add user, add asset, view departments, reports |
| test_04_employee_flow.py | 8 | Dashboard, assets, create complaint, comment, chatbot |
| **Total** | **27** | Full application coverage |

## Requirements
- Chrome browser installed
- All 3 servers running before tests start
- Seed data in database
