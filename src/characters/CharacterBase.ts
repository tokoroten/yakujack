import { Card } from '../models/Card';
import { JobType } from '../types';
import { RelicBase } from '../systems/RelicBase';

// キャラクタースキルの定義
export interface CharacterSkill {
  id: string;
  name: string;
  description: string;
  manaCost: number;
  apCost?: number;
  execute: (context: any) => SkillResult;
  canUse?: (context: any) => boolean;
}

// スキル実行結果
export interface SkillResult {
  success: boolean;
  message: string;
  effectApplied?: any;
}

// キャラクター情報
export interface CharacterInfo {
  id: JobType;
  name: string;
  title: string;
  description: string;
  difficulty: 1 | 2 | 3; // 難易度（星の数）
  difficultyLabel: string;
  color: string; // テーマカラー
  icon: string; // アイコン絵文字
}

// キャラクターの基底クラス
export abstract class CharacterBase {
  public readonly info: CharacterInfo;
  public readonly skills: CharacterSkill[];
  
  protected starterDeck: Card[];
  protected starterRelic: RelicBase | null = null;
  protected startingCoins: number = 0;
  protected startingMaxAP: number = 5;
  protected startingMaxMana: number = 3;

  constructor(info: CharacterInfo) {
    this.info = info;
    this.skills = this.initializeSkills();
    this.starterDeck = this.createStarterDeck();
    this.starterRelic = this.createStarterRelic();
  }

  // 各キャラクターで実装する必要があるメソッド
  protected abstract initializeSkills(): CharacterSkill[];
  protected abstract createStarterDeck(): Card[];
  protected abstract createStarterRelic(): RelicBase | null;

  // スターターデッキを取得
  getStarterDeck(): Card[] {
    return this.starterDeck.map(card => card.clone());
  }

  // スターターレリックを取得
  getStarterRelic(): RelicBase | null {
    return this.starterRelic;
  }

  // 初期ステータスを取得
  getStartingStats() {
    return {
      maxAP: this.startingMaxAP,
      maxMana: this.startingMaxMana,
      coins: this.startingCoins
    };
  }

  // スキルをIDで取得
  getSkill(skillId: string): CharacterSkill | undefined {
    return this.skills.find(skill => skill.id === skillId);
  }

  // 使用可能なスキルを取得
  getAvailableSkills(context: any): CharacterSkill[] {
    return this.skills.filter(skill => {
      // マナコストチェック
      if (context.currentMana < skill.manaCost) {
        return false;
      }
      
      // APコストチェック
      if (skill.apCost && context.currentAP < skill.apCost) {
        return false;
      }
      
      // カスタム条件チェック
      if (skill.canUse && !skill.canUse(context)) {
        return false;
      }
      
      return true;
    });
  }

  // キャラクター情報を取得
  getInfo(): CharacterInfo {
    return this.info;
  }

  // 難易度の星表示を取得
  getDifficultyStars(): string {
    return '★'.repeat(this.info.difficulty) + '☆'.repeat(3 - this.info.difficulty);
  }

  // キャラクターの詳細説明を取得
  getDetailedDescription(): string {
    const skills = this.skills.map(skill => 
      `・${skill.name} (${skill.manaCost}マナ): ${skill.description}`
    ).join('\n');
    
    return `${this.info.description}\n\n【固有スキル】\n${skills}\n\n【難易度】${this.getDifficultyStars()} ${this.info.difficultyLabel}`;
  }
}