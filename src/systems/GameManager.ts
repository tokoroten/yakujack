import { JobType, PlayerStats } from '../types';
import { GameState } from './GameState';

/**
 * ゲーム全体のデータを管理するシングルトンクラス
 * シーン間でデータを共有するために使用
 */
export class GameManager {
  private static instance: GameManager;
  
  // ゲーム進行データ
  private selectedJob: JobType | null = null;
  private currentAct: number = 1;
  private currentStage: number = 1;
  private playerStats: PlayerStats = {
    level: 1,
    xp: 0,
    xpToNext: 100,
    coins: 0,
    maxAP: 6,
    currentAP: 6,
    maxMana: 2,
    currentMana: 2
  };
  
  // ゲームステート（バトル中）
  private gameState: GameState | null = null;
  
  // 実績データ
  private totalScore: number = 0;
  private stagesCleared: number = 0;
  private perfectClears: number = 0;
  
  // レリック管理
  private ownedRelics: string[] = [];
  
  // シングルトンパターン
  private constructor() {}
  
  public static getInstance(): GameManager {
    if (!GameManager.instance) {
      GameManager.instance = new GameManager();
    }
    return GameManager.instance;
  }
  
  // ジョブ選択
  public setSelectedJob(job: JobType): void {
    this.selectedJob = job;
    // ジョブによって初期ステータスを調整
    switch (job) {
      case 'seer':
        this.playerStats.maxMana = 3;
        this.playerStats.currentMana = 3;
        break;
      case 'rigger':
        this.playerStats.maxAP = 7;
        this.playerStats.currentAP = 7;
        break;
      case 'monarch':
        this.playerStats.coins = 100;
        break;
    }
  }
  
  public getSelectedJob(): JobType | null {
    return this.selectedJob;
  }
  
  // Act/Stage管理
  public setCurrentAct(act: number): void {
    this.currentAct = act;
  }
  
  public getCurrentAct(): number {
    return this.currentAct;
  }
  
  public setCurrentStage(stage: number): void {
    this.currentStage = stage;
  }
  
  public getCurrentStage(): number {
    return this.currentStage;
  }
  
  public advanceStage(): void {
    this.currentStage++;
    this.stagesCleared++;
    
    // 3ステージごとにショップ
    if (this.currentStage % 3 === 0) {
      // ショップステージ
    }
    
    // 10ステージごとにボス
    if (this.currentStage % 10 === 0) {
      this.currentAct++;
    }
  }
  
  // プレイヤーステータス管理
  public getPlayerStats(): PlayerStats {
    return { ...this.playerStats };
  }
  
  public updatePlayerStats(updates: Partial<PlayerStats>): void {
    this.playerStats = { ...this.playerStats, ...updates };
  }
  
  public addCoins(amount: number): void {
    this.playerStats.coins += amount;
  }
  
  public spendCoins(amount: number): boolean {
    if (this.playerStats.coins >= amount) {
      this.playerStats.coins -= amount;
      return true;
    }
    return false;
  }
  
  public addXP(amount: number): void {
    this.playerStats.xp += amount;
    
    // レベルアップチェック
    while (this.playerStats.xp >= this.playerStats.xpToNext) {
      this.playerStats.xp -= this.playerStats.xpToNext;
      this.playerStats.level++;
      this.playerStats.xpToNext = this.playerStats.level * 100;
      
      // レベルアップボーナス
      this.playerStats.maxAP++;
      this.playerStats.currentAP = this.playerStats.maxAP;
      
      if (this.playerStats.level % 3 === 0) {
        this.playerStats.maxMana++;
        this.playerStats.currentMana = this.playerStats.maxMana;
      }
    }
  }
  
  // ゲームステート管理
  public setGameState(state: GameState): void {
    this.gameState = state;
  }
  
  public getGameState(): GameState | null {
    return this.gameState;
  }
  
  // レリック管理
  public addRelic(relicId: string): void {
    if (!this.ownedRelics.includes(relicId)) {
      this.ownedRelics.push(relicId);
    }
  }
  
  public hasRelic(relicId: string): boolean {
    return this.ownedRelics.includes(relicId);
  }
  
  public getOwnedRelics(): string[] {
    return [...this.ownedRelics];
  }
  
  // スコア管理
  public addScore(score: number): void {
    this.totalScore += score;
  }
  
  public getTotalScore(): number {
    return this.totalScore;
  }
  
  public recordPerfectClear(): void {
    this.perfectClears++;
  }
  
  // ゲームリセット
  public resetGame(): void {
    this.selectedJob = null;
    this.currentAct = 1;
    this.currentStage = 1;
    this.playerStats = {
      level: 1,
      xp: 0,
      xpToNext: 100,
      coins: 0,
      maxAP: 6,
      currentAP: 6,
      maxMana: 2,
      currentMana: 2
    };
    this.gameState = null;
    this.totalScore = 0;
    this.stagesCleared = 0;
    this.perfectClears = 0;
    this.ownedRelics = [];
  }
  
  // セーブ/ロード（LocalStorage使用）
  public saveGame(): void {
    const saveData = {
      selectedJob: this.selectedJob,
      currentAct: this.currentAct,
      currentStage: this.currentStage,
      playerStats: this.playerStats,
      totalScore: this.totalScore,
      stagesCleared: this.stagesCleared,
      perfectClears: this.perfectClears,
      ownedRelics: this.ownedRelics
    };
    
    localStorage.setItem('yakujack_save', JSON.stringify(saveData));
  }
  
  public loadGame(): boolean {
    const saveData = localStorage.getItem('yakujack_save');
    if (!saveData) return false;
    
    try {
      const data = JSON.parse(saveData);
      this.selectedJob = data.selectedJob;
      this.currentAct = data.currentAct;
      this.currentStage = data.currentStage;
      this.playerStats = data.playerStats;
      this.totalScore = data.totalScore;
      this.stagesCleared = data.stagesCleared;
      this.perfectClears = data.perfectClears;
      this.ownedRelics = data.ownedRelics;
      return true;
    } catch (error) {
      return false;
    }
  }
  
  public hasSaveData(): boolean {
    return localStorage.getItem('yakujack_save') !== null;
  }
}