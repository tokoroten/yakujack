import { Card } from '../models/Card';
import { PokerHand } from './index';

// レリックがトリガーされるタイミング
export type RelicTrigger = 
  | 'ON_DRAW'           // カードを引いた時
  | 'ON_STAND'          // スタンドした時
  | 'ON_BUST'           // バストした時
  | 'ON_WIN'            // ラウンド勝利時
  | 'ON_LOSE'           // ラウンド敗北時
  | 'ON_BLACKJACK'      // 21達成時
  | 'ON_PAIR'           // ペアが成立時
  | 'ON_FLUSH'          // フラッシュ成立時
  | 'ON_STRAIGHT'       // ストレート成立時
  | 'ON_PHANTOM'        // ファントムカード追加時
  | 'ON_DUAL_SUIT'      // デュアルスーツ作成時
  | 'ROUND_START'       // ラウンド開始時
  | 'ROUND_END'         // ラウンド終了時
  | 'BATTLE_START'      // バトル開始時
  | 'BATTLE_END'        // バトル終了時
  | 'PASSIVE'           // 常時発動
  | 'ON_SCORE_CALC'     // スコア計算時
  | 'ON_AP_SPENT'       // AP消費時
  | 'ON_MANA_SPENT'     // マナ消費時
  | 'ON_CARD_MARKED'    // カードマーク時
  | 'ON_DECK_SHUFFLE';  // デッキシャッフル時

// レリックの優先度（小さいほど先に実行）
export enum RelicPriority {
  HIGHEST = 0,
  HIGH = 10,
  NORMAL = 50,
  LOW = 90,
  LOWEST = 100
}

// レリックのレアリティ
export type RelicRarity = 'common' | 'uncommon' | 'rare' | 'legendary' | 'starter';

// レリックのコンテキスト（トリガー時に渡される情報）
export interface RelicContext {
  // 基本情報
  trigger: RelicTrigger;
  gameState?: any; // GameStateインスタンス
  
  // カード関連
  card?: Card;
  cards?: Card[];
  hand?: Card[];
  
  // 数値関連
  damage?: number;
  score?: number;
  multiplier?: number;
  apCost?: number;
  manaCost?: number;
  
  // ポーカー役関連
  pokerHand?: PokerHand;
  
  // その他
  cancelled?: boolean; // 処理をキャンセルするか
}

// レリックの効果結果
export interface RelicEffectResult {
  // 変更された値
  modifiedScore?: number;
  modifiedMultiplier?: number;
  modifiedDamage?: number;
  modifiedAPCost?: number;
  modifiedManaCost?: number;
  
  // 追加アクション
  drawCards?: number;
  addPhantom?: boolean;
  addMana?: number;
  addAP?: number;
  addCoins?: number;
  
  // UI表示用
  message?: string;
  showEffect?: boolean;
  effectColor?: string;
  
  // 処理制御
  preventAction?: boolean; // アクションを阻止
  skipOtherRelics?: boolean; // 他のレリックをスキップ
}