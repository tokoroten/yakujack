import { RelicBase } from '../systems/RelicBase';
import { RelicContext, RelicEffectResult, RelicPriority } from '../types/RelicTypes';

// 王の王冠：手札にKがあるとスコア2倍
export class KingsCrown extends RelicBase {
  constructor() {
    super(
      'kings_crown',
      '王の王冠',
      '手札にKが含まれている場合、スコアが2倍になる',
      'uncommon',
      ['ON_SCORE_CALC'],
      '👑',
      RelicPriority.NORMAL
    );
  }

  execute(context: RelicContext): RelicEffectResult {
    // 手札にKが含まれているかチェック
    if (!context.hand) {
      return {};
    }

    const hasKing = context.hand.some(card => 
      card.rank === 'K' && !card.isPhantom()
    );

    if (hasKing) {
      // スタック数を考慮（複数持っている場合は効果が累積）
      const multiplier = Math.pow(2, this.stackCount);
      
      return {
        modifiedScore: multiplier,
        message: `${this.name}発動！スコアが${multiplier}倍に！`,
        showEffect: true,
        effectColor: '#FFD700' // ゴールド
      };
    }

    return {};
  }

  canExecute(context: RelicContext): boolean {
    // スコア計算時のみ実行
    return super.canExecute(context) && context.trigger === 'ON_SCORE_CALC';
  }
}