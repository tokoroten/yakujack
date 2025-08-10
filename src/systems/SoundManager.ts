import * as Phaser from 'phaser';
import { ProceduralBGM } from './ProceduralBGM';

/**
 * サウンドエフェクトとBGMを管理するシングルトンクラス
 */
export class SoundManager {
  private static instance: SoundManager;
  private scene: Phaser.Scene | null = null;
  private proceduralBGM: ProceduralBGM;
  
  // ボリューム設定
  private masterVolume: number = 1.0;
  private bgmVolume: number = 0.5;
  private sfxVolume: number = 0.7;
  
  // ミュート設定
  private isMuted: boolean = false;
  
  private constructor() {
    // Load settings from localStorage
    this.loadSettings();
    // プロシージャルBGMシステムを初期化
    this.proceduralBGM = ProceduralBGM.getInstance();
  }
  
  public static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }
  
  /**
   * シーンを初期化（各シーンのcreateで呼ぶ）
   */
  public init(scene: Phaser.Scene): void {
    this.scene = scene;
    
    // Web Audio APIを使用しているので、簡易的なサウンドを作成
    // 実際のサウンドファイルがない場合は、プログラムで生成
    this.createProgrammaticSounds();
  }
  
  /**
   * プログラムでサウンドエフェクトを生成（実際のサウンドファイルの代替）
   */
  private createProgrammaticSounds(): void {
    if (!this.scene) return;
    
    // サウンドエフェクトをプログラムで生成
    // これは実際のサウンドファイルがない場合の代替案
    
    // クリック音の生成例
    this.createClickSound();
    
    // カード音の生成例
    this.createCardSound();
    
    // 勝利音の生成例
    this.createWinSound();
  }
  
  private createClickSound(): void {
    // 簡単なクリック音をWeb Audio APIで生成
    // 実際にはサウンドファイルを使用することを推奨
  }
  
  private createCardSound(): void {
    // カード音の生成
  }
  
  private createWinSound(): void {
    // 勝利音の生成
  }
  
  /**
   * UIクリック音を再生
   */
  public playClick(): void {
    this.playSound('ui_click', 0.5);
  }
  
  /**
   * UIホバー音を再生
   */
  public playHover(): void {
    this.playSound('ui_hover', 0.3);
  }
  
  /**
   * カードを引く音を再生
   */
  public playCardDraw(): void {
    this.playSound('card_draw', 0.6);
  }
  
  /**
   * カードをめくる音を再生
   */
  public playCardFlip(): void {
    this.playSound('card_flip', 0.5);
  }
  
  /**
   * カード選択音を再生
   */
  public playCardSelect(): void {
    this.playSound('card_select', 0.6);
  }
  
  /**
   * シャッフル音を再生
   */
  public playShuffle(): void {
    this.playSound('card_shuffle', 0.7);
  }
  
  /**
   * 勝利音を再生
   */
  public playWin(): void {
    this.playSound('game_win', 0.8);
  }
  
  /**
   * 敗北音を再生
   */
  public playLose(): void {
    this.playSound('game_lose', 0.6);
  }
  
  /**
   * パーフェクト音を再生
   */
  public playPerfect(): void {
    this.playSound('game_perfect', 1.0);
  }
  
  /**
   * バスト音を再生
   */
  public playBust(): void {
    this.playSound('game_bust', 0.7);
  }
  
  /**
   * ファントムスキル音を再生
   */
  public playPhantom(): void {
    this.playSound('skill_phantom', 0.6);
  }
  
  /**
   * デュアルスーツスキル音を再生
   */
  public playDualSuit(): void {
    this.playSound('skill_dual', 0.6);
  }
  
  /**
   * 覗き見スキル音を再生
   */
  public playPeek(): void {
    this.playSound('skill_peek', 0.5);
  }
  
  /**
   * BGMを再生（内部用）
   */
  private async playBGM(style: 'title' | 'game' | 'shop' | 'boss'): Promise<void> {
    if (this.isMuted) return;
    
    // プロシージャルBGMを初期化
    await this.proceduralBGM.init();
    
    // スタイルに応じたBGMを再生
    switch (style) {
      case 'title':
        await this.proceduralBGM.playTitleBGM();
        break;
      case 'game':
        await this.proceduralBGM.playGameBGM();
        break;
      case 'shop':
        await this.proceduralBGM.playShopBGM();
        break;
      case 'boss':
        await this.proceduralBGM.playBossBGM();
        break;
    }
    
    // ボリューム設定を適用
    this.updateBGMVolume();
  }
  
  /**
   * タイトルBGMを再生
   */
  public async playTitleBGM(): Promise<void> {
    await this.playBGM('title');
  }
  
  /**
   * ゲームBGMを再生
   */
  public async playGameBGM(): Promise<void> {
    await this.playBGM('game');
  }
  
  /**
   * ショップBGMを再生
   */
  public async playShopBGM(): Promise<void> {
    await this.playBGM('shop');
  }
  
  /**
   * ボスBGMを再生
   */
  public async playBossBGM(): Promise<void> {
    await this.playBGM('boss');
  }
  
  /**
   * BGMを停止
   */
  public stopBGM(): void {
    this.proceduralBGM.stop();
  }
  
  /**
   * サウンドエフェクトを再生
   */
  private playSound(_key: string, volume: number = 1.0): void {
    if (this.isMuted || !this.scene) return;
    
    const finalVolume = volume * this.sfxVolume * this.masterVolume;
    
    // 簡易的なサウンド再生（実際のサウンドファイルがない場合）
    // Web Audio APIを使用した簡単な音の生成
    this.playSimpleBeep(finalVolume);
  }
  
  /**
   * 簡単なビープ音を生成（デモ用）
   */
  private playSimpleBeep(volume: number): void {
    if (!window.AudioContext) return;
    
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 440; // A4音
      gainNode.gain.value = volume * 0.1; // 音量を下げる
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1); // 0.1秒間再生
      
      // メモリリーク防止
      oscillator.onended = () => {
        oscillator.disconnect();
        gainNode.disconnect();
      };
    } catch (error) {
      // オーディオコンテキストが作成できない場合は無視
    }
  }
  
  /**
   * マスターボリュームを設定
   */
  public setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    this.saveSettings();
  }
  
  /**
   * BGMボリュームを設定
   */
  public setBGMVolume(volume: number): void {
    this.bgmVolume = Math.max(0, Math.min(1, volume));
    this.updateBGMVolume();
    this.saveSettings();
  }
  
  /**
   * BGMボリュームを更新
   */
  private updateBGMVolume(): void {
    // デシベルに変換（0-1の範囲を-60dB～0dBに変換）
    const db = this.bgmVolume * this.masterVolume === 0 
      ? -60 
      : 20 * Math.log10(this.bgmVolume * this.masterVolume);
    this.proceduralBGM.setVolume(db);
  }
  
  /**
   * SEボリュームを設定
   */
  public setSFXVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    this.saveSettings();
  }
  
  /**
   * ミュート切り替え
   */
  public toggleMute(): void {
    this.isMuted = !this.isMuted;
    
    if (this.isMuted) {
      this.proceduralBGM.mute();
    } else {
      this.proceduralBGM.unmute();
    }
    
    this.saveSettings();
  }
  
  /**
   * ミュート状態を取得
   */
  public getIsMuted(): boolean {
    return this.isMuted;
  }
  
  /**
   * 設定を保存
   */
  private saveSettings(): void {
    const settings = {
      masterVolume: this.masterVolume,
      bgmVolume: this.bgmVolume,
      sfxVolume: this.sfxVolume,
      isMuted: this.isMuted
    };
    
    localStorage.setItem('yakujack_sound_settings', JSON.stringify(settings));
  }
  
  /**
   * 設定を読み込み
   */
  private loadSettings(): void {
    const settingsJson = localStorage.getItem('yakujack_sound_settings');
    
    if (settingsJson) {
      try {
        const settings = JSON.parse(settingsJson);
        this.masterVolume = settings.masterVolume ?? 1.0;
        this.bgmVolume = settings.bgmVolume ?? 0.5;
        this.sfxVolume = settings.sfxVolume ?? 0.7;
        this.isMuted = settings.isMuted ?? false;
      } catch (_error) {
        // 設定の読み込みに失敗した場合はデフォルト値を使用
      }
    }
  }
  
  /**
   * ゲーム状況に応じてBGMの強度を調整
   */
  public setBGMIntensity(intensity: number): void {
    this.proceduralBGM.setIntensity(intensity);
  }
  
  /**
   * BGMのテンポを調整
   */
  public setBGMTempo(bpm: number): void {
    this.proceduralBGM.setTempo(bpm);
  }
}