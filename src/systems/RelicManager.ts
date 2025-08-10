import { RelicBase } from './RelicBase';
import { RelicTrigger, RelicContext, RelicEffectResult } from '../types/RelicTypes';

// レリック管理クラス
export class RelicManager {
  private relics: RelicBase[] = [];
  private relicMap: Map<string, RelicBase> = new Map();

  // レリックを追加
  addRelic(relic: RelicBase): void {
    const existingRelic = this.relicMap.get(relic.id);
    
    if (existingRelic) {
      // 同じレリックがある場合はスタックを増やす
      existingRelic.addStack();
    } else {
      // 新しいレリックを追加
      this.relics.push(relic);
      this.relicMap.set(relic.id, relic);
      this.sortRelicsByPriority();
    }
  }

  // レリックを削除
  removeRelic(relicId: string): boolean {
    const relic = this.relicMap.get(relicId);
    if (!relic) return false;

    const index = this.relics.indexOf(relic);
    if (index !== -1) {
      this.relics.splice(index, 1);
      this.relicMap.delete(relicId);
      return true;
    }
    return false;
  }

  // 特定のトリガーでレリックを実行
  triggerRelics(trigger: RelicTrigger, context: RelicContext): RelicEffectResult[] {
    const results: RelicEffectResult[] = [];
    context.trigger = trigger;

    // 優先度順にレリックを実行
    for (const relic of this.relics) {
      if (!relic.canTrigger(trigger)) {
        continue;
      }

      const result = relic.trigger(context);
      if (result) {
        results.push(result);

        // 他のレリックをスキップするフラグがある場合
        if (result.skipOtherRelics) {
          break;
        }

        // コンテキストを更新（次のレリックに影響を与える）
        this.updateContext(context, result);
      }
    }

    return results;
  }

  // 単一のレリック効果を統合
  mergeRelicEffects(results: RelicEffectResult[]): RelicEffectResult {
    const merged: RelicEffectResult = {};

    for (const result of results) {
      // 数値の加算・乗算
      if (result.modifiedScore !== undefined) {
        merged.modifiedScore = (merged.modifiedScore || 1) * result.modifiedScore;
      }
      if (result.modifiedMultiplier !== undefined) {
        merged.modifiedMultiplier = (merged.modifiedMultiplier || 1) * result.modifiedMultiplier;
      }
      if (result.modifiedDamage !== undefined) {
        merged.modifiedDamage = (merged.modifiedDamage || 0) + result.modifiedDamage;
      }
      if (result.modifiedAPCost !== undefined) {
        merged.modifiedAPCost = Math.min(merged.modifiedAPCost || 999, result.modifiedAPCost);
      }
      if (result.modifiedManaCost !== undefined) {
        merged.modifiedManaCost = Math.min(merged.modifiedManaCost || 999, result.modifiedManaCost);
      }

      // 追加アクションの累積
      if (result.drawCards) {
        merged.drawCards = (merged.drawCards || 0) + result.drawCards;
      }
      if (result.addMana) {
        merged.addMana = (merged.addMana || 0) + result.addMana;
      }
      if (result.addAP) {
        merged.addAP = (merged.addAP || 0) + result.addAP;
      }
      if (result.addCoins) {
        merged.addCoins = (merged.addCoins || 0) + result.addCoins;
      }

      // フラグの論理和
      if (result.addPhantom) {
        merged.addPhantom = true;
      }
      if (result.preventAction) {
        merged.preventAction = true;
      }
      if (result.showEffect) {
        merged.showEffect = true;
      }

      // メッセージの結合
      if (result.message) {
        merged.message = merged.message ? `${merged.message}\n${result.message}` : result.message;
      }
    }

    return merged;
  }

  // コンテキストを効果結果で更新
  private updateContext(context: RelicContext, result: RelicEffectResult): void {
    if (result.modifiedScore !== undefined && context.score !== undefined) {
      context.score *= result.modifiedScore;
    }
    if (result.modifiedMultiplier !== undefined && context.multiplier !== undefined) {
      context.multiplier *= result.modifiedMultiplier;
    }
    if (result.preventAction) {
      context.cancelled = true;
    }
  }

  // レリックを優先度順にソート
  private sortRelicsByPriority(): void {
    this.relics.sort((a, b) => a.compareTo(b));
  }

  // レリックを取得
  getRelic(relicId: string): RelicBase | undefined {
    return this.relicMap.get(relicId);
  }

  // 全レリックを取得
  getAllRelics(): RelicBase[] {
    return [...this.relics];
  }

  // レリック数を取得
  getRelicCount(): number {
    return this.relics.length;
  }

  // 特定のトリガーに反応するレリックがあるか
  hasRelicForTrigger(trigger: RelicTrigger): boolean {
    return this.relics.some(relic => relic.canTrigger(trigger));
  }

  // 全レリックをリセット
  resetAllRelics(): void {
    for (const relic of this.relics) {
      relic.reset();
    }
  }

  // レリック情報を取得
  getRelicsInfo(): Array<{
    id: string;
    name: string;
    description: string;
    rarity: string;
    icon: string;
    stackCount: number;
  }> {
    return this.relics.map(relic => relic.getInfo());
  }

  // 保存用データを生成
  serialize(): any {
    return {
      relics: this.relics.map(relic => ({
        id: relic.id,
        stackCount: relic.getInfo().stackCount,
        useCount: relic.getInfo().useCount,
        isActive: relic.getInfo().isActive
      }))
    };
  }

  // 保存データから復元（レリックファクトリーが必要）
  deserialize(data: any, relicFactory: (id: string) => RelicBase | null): void {
    this.relics = [];
    this.relicMap.clear();

    if (data.relics) {
      for (const relicData of data.relics) {
        const relic = relicFactory(relicData.id);
        if (relic) {
          for (let i = 0; i < relicData.stackCount; i++) {
            this.addRelic(relic);
          }
          relic.setActive(relicData.isActive);
        }
      }
    }
  }
}