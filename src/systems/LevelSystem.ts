import { JobType } from '../types';

// レベルアップ報酬の種類
export type LevelUpRewardType = 'stat' | 'passive' | 'active';

// ステータス強化
export interface StatUpgrade {
  id: string;
  name: string;
  description: string;
  type: 'stat';
  effect: {
    maxAP?: number;
    maxMana?: number;
    startingCards?: number;
    drawCostReduction?: number;
  };
}

// パッシブスキル
export interface PassiveSkill {
  id: string;
  name: string;
  description: string;
  type: 'passive';
  minLevel: number;
  maxLevel?: number;
  effect: () => void;
  jobRestriction?: JobType[];
}

// アクティブスキル
export interface ActiveSkill {
  id: string;
  name: string;
  description: string;
  type: 'active';
  manaCost: number;
  apCost?: number;
  cooldown?: number;
  effect: () => void;
}

export type LevelUpReward = StatUpgrade | PassiveSkill | ActiveSkill;

// レベルシステム管理クラス
export class LevelSystem {
  private level: number;
  private currentXP: number;
  private totalXP: number;
  private selectedRewards: string[]; // 選択済み報酬のID
  private activeSkills: ActiveSkill[];
  private passiveSkills: PassiveSkill[];
  private appliedStats: StatUpgrade[];

  constructor() {
    this.level = 1;
    this.currentXP = 0;
    this.totalXP = 0;
    this.selectedRewards = [];
    this.activeSkills = [];
    this.passiveSkills = [];
    this.appliedStats = [];
  }

  // 必要XPを計算
  getRequiredXP(level: number = this.level): number {
    return 50 + (level * 50);
  }

  // XPを獲得
  gainXP(amount: number, bonuses: XPBonus[] = []): number {
    let totalAmount = amount;
    
    // ボーナス適用
    for (const bonus of bonuses) {
      totalAmount += Math.floor(amount * bonus.multiplier);
    }
    
    this.currentXP += totalAmount;
    this.totalXP += totalAmount;
    
    // レベルアップチェック
    const levelUps: number[] = [];
    while (this.currentXP >= this.getRequiredXP()) {
      this.currentXP -= this.getRequiredXP();
      this.level++;
      levelUps.push(this.level);
    }
    
    return totalAmount;
  }

  // レベルアップ可能な報酬を取得
  getAvailableRewards(job: JobType, alreadySelected: string[] = []): LevelUpReward[] {
    const rewards: LevelUpReward[] = [];
    
    // ステータス強化
    rewards.push(...this.getStatUpgrades().filter(r => !alreadySelected.includes(r.id)));
    
    // パッシブスキル
    rewards.push(...this.getPassiveSkills(this.level, job).filter(r => !alreadySelected.includes(r.id)));
    
    // アクティブスキル
    rewards.push(...this.getActiveSkills().filter(r => !alreadySelected.includes(r.id)));
    
    // ランダムに3つ選択
    return this.selectRandomRewards(rewards, 3);
  }

  // ステータス強化リスト
  private getStatUpgrades(): StatUpgrade[] {
    return [
      {
        id: 'ap_increase',
        name: 'AP増加',
        description: '最大AP+1',
        type: 'stat',
        effect: { maxAP: 1 }
      },
      {
        id: 'mana_increase',
        name: 'マナ増加',
        description: '最大マナ+1',
        type: 'stat',
        effect: { maxMana: 1 }
      },
      {
        id: 'starting_hand',
        name: '初期手札',
        description: 'バトル開始時の手札+1枚',
        type: 'stat',
        effect: { startingCards: 1 }
      },
      {
        id: 'draw_reduction',
        name: 'ドロー削減',
        description: 'DrawのAPコスト-1（最小1）',
        type: 'stat',
        effect: { drawCostReduction: 1 }
      }
    ];
  }

  // パッシブスキルリスト
  private getPassiveSkills(level: number, job: JobType): PassiveSkill[] {
    const skills: PassiveSkill[] = [
      // レベル2-3
      {
        id: 'lucky_start',
        name: 'Lucky Start',
        description: '各バトル開始時、25%の確率でAP+2',
        type: 'passive',
        minLevel: 2,
        maxLevel: 3,
        effect: () => {}
      },
      {
        id: 'card_counter',
        name: 'Card Counter',
        description: '山札の残り枚数を常に表示',
        type: 'passive',
        minLevel: 2,
        maxLevel: 3,
        effect: () => {}
      },
      {
        id: 'quick_draw',
        name: 'Quick Draw',
        description: '最初のDrawアクションはAPコスト-1',
        type: 'passive',
        minLevel: 2,
        maxLevel: 3,
        effect: () => {}
      },
      // レベル4-6
      {
        id: 'double_tap',
        name: 'Double Tap',
        description: 'ペア成立時、AP+1',
        type: 'passive',
        minLevel: 4,
        maxLevel: 6,
        effect: () => {}
      },
      {
        id: 'suit_master',
        name: 'Suit Master',
        description: '同一スーツ3枚以上で追加スコア×1.2',
        type: 'passive',
        minLevel: 4,
        maxLevel: 6,
        effect: () => {}
      },
      // レベル7-9
      {
        id: 'kings_favor',
        name: "King's Favor",
        description: 'K1枚につきスコア+10%',
        type: 'passive',
        minLevel: 7,
        maxLevel: 9,
        effect: () => {}
      },
      {
        id: 'perfect_21',
        name: 'Perfect 21',
        description: 'ちょうど21の時、スコア×1.5',
        type: 'passive',
        minLevel: 7,
        maxLevel: 9,
        effect: () => {}
      },
      // レベル10（マスタースキル）
      {
        id: 'infinite_draw',
        name: 'Infinite Draw',
        description: '1バトルに1回、AP消費なしでDraw',
        type: 'passive',
        minLevel: 10,
        effect: () => {}
      },
      {
        id: 'destiny_control',
        name: 'Destiny Control',
        description: '山札の並びを完全に把握',
        type: 'passive',
        minLevel: 10,
        jobRestriction: ['seer'],
        effect: () => {}
      },
      {
        id: 'royal_blood',
        name: 'Royal Blood',
        description: '全ての絵札をKとして扱える',
        type: 'passive',
        minLevel: 10,
        jobRestriction: ['monarch'],
        effect: () => {}
      }
    ];
    
    // レベルとジョブに応じてフィルタリング
    return skills.filter(skill => {
      if (skill.minLevel > level) return false;
      if (skill.maxLevel && skill.maxLevel < level) return false;
      if (skill.jobRestriction && !skill.jobRestriction.includes(job)) return false;
      if (this.selectedRewards.includes(skill.id)) return false;
      return true;
    });
  }

  // アクティブスキルリスト
  private getActiveSkills(): ActiveSkill[] {
    return [
      {
        id: 'mulligan',
        name: 'Mulligan',
        description: '手札を全て捨てて同数引き直す',
        type: 'active',
        manaCost: 2,
        effect: () => {}
      },
      {
        id: 'scry',
        name: 'Scry',
        description: '山札の上から1枚を捨て札に送る',
        type: 'active',
        manaCost: 1,
        effect: () => {}
      },
      {
        id: 'transmute',
        name: 'Transmute',
        description: '手札のカード1枚を別のランダムカードに変換',
        type: 'active',
        manaCost: 3,
        effect: () => {}
      },
      {
        id: 'card_surge',
        name: 'Card Surge',
        description: '次のDrawで3枚引く',
        type: 'active',
        manaCost: 2,
        effect: () => {}
      },
      {
        id: 'mana_burn',
        name: 'Mana Burn',
        description: '全マナを消費し、消費数×10スコア追加',
        type: 'active',
        manaCost: 0,
        effect: () => {}
      }
    ];
  }

  // ランダムに報酬を選択
  private selectRandomRewards(rewards: LevelUpReward[], count: number): LevelUpReward[] {
    const shuffled = [...rewards].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  // 報酬を選択して適用
  selectReward(rewardId: string): boolean {
    // 重複チェック
    if (this.selectedRewards.includes(rewardId)) {
      return false;
    }
    
    this.selectedRewards.push(rewardId);
    
    // TODO: 実際の効果適用処理
    
    return true;
  }

  // 現在のステータスを取得
  getCurrentStats() {
    return {
      level: this.level,
      currentXP: this.currentXP,
      requiredXP: this.getRequiredXP(),
      totalXP: this.totalXP,
      progress: this.currentXP / this.getRequiredXP()
    };
  }

  // 適用済みの強化を取得
  getAppliedUpgrades() {
    return {
      stats: this.appliedStats,
      passives: this.passiveSkills,
      actives: this.activeSkills
    };
  }

  // レベルをリセット（プレステージ用）
  reset(keepProgress: boolean = false) {
    this.level = 1;
    this.currentXP = 0;
    
    if (!keepProgress) {
      this.totalXP = 0;
      this.selectedRewards = [];
      this.activeSkills = [];
      this.passiveSkills = [];
      this.appliedStats = [];
    }
  }
}

// XPボーナス
export interface XPBonus {
  type: 'perfect' | 'speed' | 'highscore' | 'nophantom' | 'poker_hand';
  multiplier: number;
  description: string;
}

// XPボーナス計算
export function calculateXPBonuses(context: any): XPBonus[] {
  const bonuses: XPBonus[] = [];
  
  if (context.perfectClear) {
    bonuses.push({
      type: 'perfect',
      multiplier: 0.5,
      description: 'パーフェクトクリア'
    });
  }
  
  if (context.rounds <= 5) {
    bonuses.push({
      type: 'speed',
      multiplier: 0.3,
      description: 'スピードボーナス'
    });
  }
  
  if (context.score >= context.targetScore * 2) {
    bonuses.push({
      type: 'highscore',
      multiplier: 0.2,
      description: 'ハイスコア'
    });
  }
  
  return bonuses;
}