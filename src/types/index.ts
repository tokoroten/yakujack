// カード関連の型定義
export type CardRank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
export type CardSuit = '♠' | '♥' | '♦' | '♣';
export type CardBackDesign = 'standard' | 'red' | 'blue' | 'green' | 'gold';
export type CardMarkType = 'bent' | 'scratch' | 'ink' | 'glow';

// ポーカー役の型定義
export type PokerHand = 
  | 'high_card'
  | 'pair'
  | 'two_pair'
  | 'three_of_a_kind'
  | 'straight'
  | 'flush'
  | 'full_house'
  | 'four_of_a_kind'
  | 'straight_flush'
  | 'royal_flush';

// ジョブの型定義
export type JobType = 'seer' | 'rigger' | 'monarch';

// ステージタイプの型定義
export type StageType = 'BATTLE' | 'ELITE' | 'BOSS' | 'SHOP' | 'EVENT';

// アクションタイプの型定義
export type ActionType = 'DRAW' | 'STAND' | 'PHANTOM' | 'DUAL_SUIT' | 'FACE_A' | 'COPY';

// ゲームステートの型定義
export type GamePhase = 'SETUP' | 'PLAYER_TURN' | 'EVALUATION' | 'RESULT' | 'GAME_OVER';

// スキルの型定義
export interface Skill {
  id: string;
  name: string;
  description: string;
  manaCost: number;
  apCost: number;
  effect: () => void;
}

// レリックの型定義
export interface Relic {
  id: string;
  name: string;
  description: string;
  icon: string;
  passive?: boolean;
  trigger?: 'ON_DRAW' | 'ON_STAND' | 'ON_BUST' | 'ON_WIN' | 'ON_LOSE' | 'ROUND_START' | 'ROUND_END';
  effect: () => void;
}

// プレイヤーステータスの型定義
export interface PlayerStats {
  level: number;
  xp: number;
  xpToNext: number;
  coins: number;
  maxAP: number;
  currentAP: number;
  maxMana: number;
  currentMana: number;
}

// バトル結果の型定義
export interface BattleResult {
  finalScore: number;
  targetScore: number;
  cleared: boolean;
  earnedCoins: number;
  earnedXP: number;
  perfectBonus: number;
  speedBonus: number;
  comboBonus: number;
}