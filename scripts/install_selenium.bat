@echo off
echo Installing Selenium and dependencies...
pip install -r requirements.txt

echo.
echo Installing ChromeDriver automatically...
python -c "from selenium import webdriver; from selenium.webdriver.chrome.service import Service; from webdriver_manager.chrome import ChromeDriverManager; driver = webdriver.Chrome(service=Service(ChromeDriverManager().install())); driver.quit(); print('ChromeDriver installed successfully!')"

echo.
echo Setup complete! You can now run screenshot.py
pause