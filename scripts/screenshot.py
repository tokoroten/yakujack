#!/usr/bin/env python3
"""
Selenium自動スクリーンショット取得スクリプト
ゲーム画面をキャプチャしてプロジェクトフォルダに保存
"""

import os
import time
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.keys import Keys
import shutil

def setup_driver():
    """ChromeDriverのセットアップ"""
    options = Options()
    options.add_argument('--window-size=1200,800')
    options.add_argument('--disable-gpu')
    options.add_argument('--no-sandbox')
    options.add_argument('--disable-dev-shm-usage')
    # ヘッドレスモードを無効化（画面を見たい場合）
    # options.add_argument('--headless')
    
    # ダウンロードフォルダの設定
    project_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    screenshots_dir = os.path.join(project_dir, 'screenshots')
    
    if not os.path.exists(screenshots_dir):
        os.makedirs(screenshots_dir)
    
    prefs = {
        "download.default_directory": screenshots_dir,
        "download.prompt_for_download": False,
        "download.directory_upgrade": True,
        "safebrowsing.enabled": True
    }
    options.add_experimental_option("prefs", prefs)
    
    try:
        driver = webdriver.Chrome(options=options)
        return driver, screenshots_dir
    except Exception as e:
        print(f"ChromeDriverの起動に失敗しました: {e}")
        print("ChromeDriverがインストールされていない場合は、以下を実行してください:")
        print("pip install selenium webdriver-manager")
        return None, None

def capture_game_screenshot(driver, screenshots_dir):
    """ゲーム画面のスクリーンショットを取得"""
    try:
        # ローカルサーバーにアクセス
        driver.get("http://localhost:3000")
        
        # ゲームが完全に読み込まれるまで待機
        print("ゲームの読み込みを待機中...")
        time.sleep(3)  # Phaserの初期化を待つ
        
        # game-containerが存在することを確認
        WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "game-container"))
        )
        
        # タイムスタンプ付きファイル名
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # 1. フルページスクリーンショット
        full_screenshot_path = os.path.join(screenshots_dir, f"full_page_{timestamp}.png")
        driver.save_screenshot(full_screenshot_path)
        print(f"フルページスクリーンショット保存: {full_screenshot_path}")
        
        # 2. ゲームコンテナのみのスクリーンショット
        try:
            game_container = driver.find_element(By.ID, "game-container")
            canvas = game_container.find_element(By.TAG_NAME, "canvas")
            
            # Canvas要素のスクリーンショット
            canvas_screenshot_path = os.path.join(screenshots_dir, f"game_canvas_{timestamp}.png")
            canvas.screenshot(canvas_screenshot_path)
            print(f"ゲームキャンバススクリーンショット保存: {canvas_screenshot_path}")
            
            # Canvas座標とサイズ情報を取得
            location = canvas.location
            size = canvas.size
            print(f"Canvas位置: x={location['x']}, y={location['y']}")
            print(f"Canvasサイズ: {size['width']}x{size['height']}")
            
        except Exception as e:
            print(f"Canvas要素の取得に失敗: {e}")
        
        # 3. デバッグモードのスクリーンショット（Dキーを押す）
        try:
            print("デバッグモードを有効化...")
            actions = ActionChains(driver)
            actions.send_keys('d').perform()
            time.sleep(1)
            
            debug_screenshot_path = os.path.join(screenshots_dir, f"debug_mode_{timestamp}.png")
            driver.save_screenshot(debug_screenshot_path)
            print(f"デバッグモードスクリーンショット保存: {debug_screenshot_path}")
            
            # デバッグモードを無効化
            actions.send_keys('d').perform()
            
        except Exception as e:
            print(f"デバッグモード切り替えエラー: {e}")
        
        # 4. JavaScriptでゲーム内スクリーンショット（Sキー）
        try:
            print("ゲーム内スクリーンショット機能を実行...")
            actions = ActionChains(driver)
            actions.send_keys('s').perform()
            time.sleep(2)  # ダウンロード完了を待つ
            
        except Exception as e:
            print(f"ゲーム内スクリーンショットエラー: {e}")
        
        return True
        
    except Exception as e:
        print(f"スクリーンショット取得エラー: {e}")
        return False

def analyze_layout(driver):
    """レイアウトの分析（要素の位置とサイズを取得）"""
    try:
        # JavaScriptでPhaserゲームオブジェクトの情報を取得
        game_info = driver.execute_script("""
            if (window.game) {
                const scene = window.game.scene.scenes[0];
                if (scene) {
                    return {
                        width: scene.cameras.main.width,
                        height: scene.cameras.main.height,
                        sceneKey: scene.scene.key
                    };
                }
            }
            return null;
        """)
        
        if game_info:
            print("\n=== ゲーム情報 ===")
            print(f"画面サイズ: {game_info['width']}x{game_info['height']}")
            print(f"アクティブシーン: {game_info['sceneKey']}")
        
        # コンソールログの取得
        logs = driver.get_log('browser')
        if logs:
            print("\n=== コンソールログ ===")
            for log in logs[-10:]:  # 最後の10件のみ
                print(f"[{log['level']}] {log['message']}")
        
    except Exception as e:
        print(f"レイアウト分析エラー: {e}")

def main():
    """メイン処理"""
    print("Seleniumスクリーンショット自動化スクリプト開始")
    
    # ChromeDriverセットアップ
    driver, screenshots_dir = setup_driver()
    if not driver:
        return
    
    try:
        # スクリーンショット取得
        if capture_game_screenshot(driver, screenshots_dir):
            print(f"\n✅ スクリーンショットが正常に保存されました")
            print(f"📁 保存先: {screenshots_dir}")
            
            # レイアウト分析
            analyze_layout(driver)
            
            # ファイルリスト表示
            print("\n=== 保存されたファイル ===")
            for file in os.listdir(screenshots_dir):
                if file.endswith('.png'):
                    file_path = os.path.join(screenshots_dir, file)
                    file_size = os.path.getsize(file_path) / 1024  # KB
                    print(f"  - {file} ({file_size:.1f} KB)")
        
        # ブラウザを開いたままにする（確認用）
        input("\nEnterキーを押すとブラウザを閉じます...")
        
    except Exception as e:
        print(f"エラーが発生しました: {e}")
        
    finally:
        driver.quit()
        print("ブラウザを終了しました")

if __name__ == "__main__":
    main()