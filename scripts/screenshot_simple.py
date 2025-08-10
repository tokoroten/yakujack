#!/usr/bin/env python3
"""
シンプル版：webdriver-managerを使用した自動スクリーンショット
"""

import os
import time
from datetime import datetime

# Seleniumのインポート
try:
    from selenium import webdriver
    from selenium.webdriver.chrome.service import Service
    from selenium.webdriver.chrome.options import Options
    from selenium.webdriver.common.by import By
    from webdriver_manager.chrome import ChromeDriverManager
except ImportError:
    print("必要なパッケージがインストールされていません。")
    print("以下のコマンドを実行してください:")
    print("pip install selenium webdriver-manager")
    exit(1)

def take_screenshot():
    """シンプルなスクリーンショット取得"""
    
    # 保存先ディレクトリ
    project_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    screenshots_dir = os.path.join(project_dir, 'screenshots')
    
    if not os.path.exists(screenshots_dir):
        os.makedirs(screenshots_dir)
    
    # Chrome設定
    options = Options()
    options.add_argument('--window-size=1200,800')
    
    # WebDriverManagerで自動的にChromeDriverをダウンロード
    print("ChromeDriverを準備中...")
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=options)
    
    try:
        # ゲームページを開く
        print("ゲームページを開いています...")
        driver.get("http://localhost:3000")
        
        # ロード待機
        print("ページの読み込みを待機中...")
        time.sleep(3)
        
        # タイムスタンプ
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # 1. 通常のスクリーンショット
        screenshot_path = os.path.join(screenshots_dir, f"game_{timestamp}.png")
        driver.save_screenshot(screenshot_path)
        print(f"[OK] Screenshot saved: {screenshot_path}")
        
        # 2. Canvas要素のスクリーンショット
        try:
            canvas = driver.find_element(By.TAG_NAME, "canvas")
            canvas_path = os.path.join(screenshots_dir, f"canvas_{timestamp}.png")
            canvas.screenshot(canvas_path)
            print(f"[OK] Canvas screenshot saved: {canvas_path}")
        except:
            print("[WARNING] Canvas element not found")
        
        return screenshots_dir
        
    finally:
        driver.quit()
        print("ブラウザを終了しました")

if __name__ == "__main__":
    print("=== Yakujack Screenshot Tool ===\n")
    
    screenshots_dir = take_screenshot()
    
    print(f"\n[SAVED TO] {screenshots_dir}")
    
    # 保存されたファイルを表示
    print("\n[FILES]")
    for file in os.listdir(screenshots_dir):
        if file.endswith('.png'):
            print(f"   - {file}")