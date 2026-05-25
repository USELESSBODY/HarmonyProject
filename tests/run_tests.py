"""
RUN ALL SELENIUM TESTS
======================
Make sure before running:
  1. dotnet run  (backend on port 5000)
  2. python app.py  (chatbot on port 5001)
  3. npm run dev  (frontend on port 5173)

Then run:
  python run_tests.py
"""

import subprocess
import sys
import os


def main():
    print("=" * 60)
    print("  Asset Complaint Hub - Selenium Test Suite")
    print("  DRAXLMAIER IT Day Competition")
    print("=" * 60)
    print()

    print("Make sure all 3 servers are running:")
    print("  - .NET backend      -> http://localhost:5000")
    print("  - Python chatbot    -> http://localhost:5001")
    print("  - React frontend    -> http://localhost:5173")
    print()

    input("Press ENTER to start tests...")
    print()

    # Run pytest with HTML report
    result = subprocess.run([
        sys.executable, "-m", "pytest",
        "test_01_auth.py",
        "test_02_admin_complaints.py",
        "test_03_admin_management.py",
        "test_04_employee_flow.py",
        "-v",
        "--tb=short",
        "--html=test_report.html",
        "--self-contained-html",
        "-s"
    ], cwd=os.path.dirname(os.path.abspath(__file__)))

    print()
    print("=" * 60)

    if result.returncode == 0:
        print("ALL TESTS PASSED!")
    else:
        print("SOME TESTS FAILED - check test_report.html")

    print("HTML Report saved: tests/test_report.html")
    print("=" * 60)


if __name__ == "__main__":
    main()