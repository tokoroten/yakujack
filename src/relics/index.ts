import { RelicBase } from '../systems/RelicBase';
import { RelicContext, RelicEffectResult, RelicPriority } from '../types/RelicTypes';

// レリックのインポート
import { KingsCrown } from './KingsCrown';

// その他の基本レリック例

// ラッキーコイン：ラウンド開始時に追加AP
export class LuckyCoin extends RelicBase {
  constructor() {
    super(
      'lucky_coin',
      'ラッキーコイン',
      'ラウンド開始時にAP+1',
      'common',
      ['ROUND_START'],
      '🪙',
      RelicPriority.HIGH
    );
  }

  execute(_context: RelicContext): RelicEffectResult {
    return {
      addAP: this.stackCount,
      message: `${this.name}：AP+${this.stackCount}`,
      showEffect: true
    };
  }
}

// 水晶玉：山札の上3枚を常に確認可能（Seer専用）
export class CrystalBall extends RelicBase {
  constructor() {
    super(
      'crystal_ball',
      '水晶玉',
      '山札の上3枚を常に確認できる',
      'starter',
      ['PASSIVE'],
      '🔮',
      RelicPriority.NORMAL
    );
  }

  execute(_context: RelicContext): RelicEffectResult {
    // パッシブ効果なので実行時の効果はなし
    return {};
  }
}

// マークドデッキ：ゲーム開始時にカード3枚にマーク（Rigger専用）
export class MarkedDeck extends RelicBase {
  constructor() {
    super(
      'marked_deck',
      'マークドデッキ',
      'バトル開始時、デッキのカード3枚にマークをつける',
      'starter',
      ['BATTLE_START'],
      '🎴',
      RelicPriority.HIGH
    );
  }

  execute(_context: RelicContext): RelicEffectResult {
    // GameStateを通じてデッキにアクセスし、ランダムに3枚マーク
    return {
      message: `${this.name}：カード3枚にマークをつけた`,
      showEffect: true
    };
  }
}

// フラッシュマスター：フラッシュ成立時に追加スコア
export class FlushMaster extends RelicBase {
  constructor() {
    super(
      'flush_master',
      'フラッシュマスター',
      'フラッシュ成立時、スコア+50%',
      'rare',
      ['ON_FLUSH'],
      '♠️',
      RelicPriority.NORMAL
    );
  }

  execute(_context: RelicContext): RelicEffectResult {
    return {
      modifiedScore: 1.5 * this.stackCount,
      message: `${this.name}：フラッシュボーナス！`,
      showEffect: true,
      effectColor: '#FF1493'
    };
  }
}

// 不死鳥の羽：バスト時に1度だけ復活
export class PhoenixFeather extends RelicBase {
  constructor() {
    super(
      'phoenix_feather',
      '不死鳥の羽',
      'バスト時に1度だけ手札をリセットして継続（バトルごとに1回）',
      'legendary',
      ['ON_BUST'],
      '🪶',
      RelicPriority.HIGHEST
    );
  }

  execute(_context: RelicContext): RelicEffectResult {
    // バトルごとに1回のみ発動
    const usedThisBattle = this.getMetadata('usedThisBattle') || false;
    
    if (!usedThisBattle) {
      this.setMetadata('usedThisBattle', true);
      return {
        preventAction: true, // バストをキャンセル
        message: `${this.name}発動！バストを回避した！`,
        showEffect: true,
        effectColor: '#FF6347'
      };
    }
    
    return {};
  }

  canExecute(context: RelicContext): boolean {
    const usedThisBattle = this.getMetadata('usedThisBattle') || false;
    return super.canExecute(context) && !usedThisBattle;
  }
}

// ペアリング：ペア成立時にカードを1枚引く
export class PairRing extends RelicBase {
  constructor() {
    super(
      'pair_ring',
      'ペアリング',
      'ペアが成立した時、カードを1枚引く',
      'common',
      ['ON_PAIR'],
      '💍',
      RelicPriority.NORMAL
    );
  }

  execute(_context: RelicContext): RelicEffectResult {
    return {
      drawCards: this.stackCount,
      message: `${this.name}：カードを${this.stackCount}枚引く`,
      showEffect: true
    };
  }
}

// ギャンブラーダイス：ラウンド開始時、50%の確率でAP+3
export class GamblersDice extends RelicBase {
  constructor() {
    super(
      'gamblers_dice',
      'ギャンブラーダイス',
      'ラウンド開始時、50%の確率でAP+3',
      'uncommon',
      ['ROUND_START'],
      '🎲',
      RelicPriority.NORMAL
    );
  }

  execute(_context: RelicContext): RelicEffectResult {
    if (Math.random() < 0.5) {
      return {
        addAP: 3 * this.stackCount,
        message: `${this.name}成功！AP+${3 * this.stackCount}`,
        showEffect: true,
        effectColor: '#32CD32'
      };
    } else {
      return {
        message: `${this.name}失敗...`,
        showEffect: true,
        effectColor: '#DC143C'
      };
    }
  }
}

// エコノミスト：AP消費時、10%の確率で消費を無効化
export class Economist extends RelicBase {
  constructor() {
    super(
      'economist',
      'エコノミスト',
      'AP消費時、10%の確率で消費を無効化',
      'rare',
      ['ON_AP_SPENT'],
      '💰',
      RelicPriority.HIGH
    );
  }

  execute(_context: RelicContext): RelicEffectResult {
    const chance = 0.1 * this.stackCount;
    if (Math.random() < chance) {
      return {
        modifiedAPCost: 0,
        message: `${this.name}発動！AP消費無効化！`,
        showEffect: true,
        effectColor: '#FFD700'
      };
    }
    return {};
  }
}

// レリックファクトリー：IDからレリックインスタンスを生成
export function createRelic(relicId: string): RelicBase | null {
  switch (relicId) {
    case 'kings_crown':
      return new KingsCrown();
    case 'lucky_coin':
      return new LuckyCoin();
    case 'crystal_ball':
      return new CrystalBall();
    case 'marked_deck':
      return new MarkedDeck();
    case 'flush_master':
      return new FlushMaster();
    case 'phoenix_feather':
      return new PhoenixFeather();
    case 'pair_ring':
      return new PairRing();
    case 'gamblers_dice':
      return new GamblersDice();
    case 'economist':
      return new Economist();
    default:
      return null;
  }
}

// 全レリックのリストを取得
export function getAllRelicIds(): string[] {
  return [
    'kings_crown',
    'lucky_coin',
    'crystal_ball',
    'marked_deck',
    'flush_master',
    'phoenix_feather',
    'pair_ring',
    'gamblers_dice',
    'economist'
  ];
}

// レアリティ別にレリックIDを取得
export function getRelicIdsByRarity(rarity: string): string[] {
  const relicsByRarity: Record<string, string[]> = {
    common: ['lucky_coin', 'pair_ring'],
    uncommon: ['kings_crown', 'gamblers_dice'],
    rare: ['flush_master', 'economist'],
    legendary: ['phoenix_feather'],
    starter: ['crystal_ball', 'marked_deck']
  };
  
  return relicsByRarity[rarity] || [];
}

