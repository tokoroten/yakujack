import { RelicTrigger, RelicRarity, RelicContext, RelicEffectResult, RelicPriority } from '../types/RelicTypes';

// レリックの基底クラス
export abstract class RelicBase {
  public readonly id: string;
  public readonly name: string;
  public readonly description: string;
  public readonly rarity: RelicRarity;
  public readonly triggers: RelicTrigger[];
  public readonly priority: RelicPriority;
  public readonly icon: string;
  
  // レリックの状態
  protected stackCount: number = 1; // スタック数（同じレリックを複数獲得した場合）
  protected isActive: boolean = true;
  protected useCount: number = 0; // 使用回数
  protected metadata: Map<string, any> = new Map(); // カスタムデータ保存用

  constructor(
    id: string,
    name: string,
    description: string,
    rarity: RelicRarity,
    triggers: RelicTrigger[],
    icon: string = '🎲',
    priority: RelicPriority = RelicPriority.NORMAL
  ) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.rarity = rarity;
    this.triggers = triggers;
    this.icon = icon;
    this.priority = priority;
  }

  // レリックが特定のトリガーに反応するか
  canTrigger(trigger: RelicTrigger): boolean {
    return this.isActive && this.triggers.includes(trigger);
  }

  // レリックの効果を実行（派生クラスで実装）
  abstract execute(context: RelicContext): RelicEffectResult;

  // レリックの効果実行前の条件チェック（オーバーライド可能）
  canExecute(_context: RelicContext): boolean {
    return this.isActive;
  }

  // レリックの効果実行のラッパー
  trigger(context: RelicContext): RelicEffectResult | null {
    if (!this.canTrigger(context.trigger)) {
      return null;
    }

    if (!this.canExecute(context)) {
      return null;
    }

    const result = this.execute(context);
    this.useCount++;
    
    // ログ出力用のメッセージ生成
    if (result && !result.message) {
      result.message = `${this.name}が発動しました`;
    }

    return result;
  }

  // スタック数を増やす（同じレリックを獲得した場合）
  addStack(count: number = 1): void {
    this.stackCount += count;
  }

  // レリックを有効/無効にする
  setActive(active: boolean): void {
    this.isActive = active;
  }

  // レリックの説明文を取得（スタック数を反映）
  getDescription(): string {
    if (this.stackCount > 1) {
      return `${this.description} (x${this.stackCount})`;
    }
    return this.description;
  }

  // レリックの状態をリセット
  reset(): void {
    this.useCount = 0;
    this.metadata.clear();
  }

  // メタデータの操作
  setMetadata(key: string, value: any): void {
    this.metadata.set(key, value);
  }

  getMetadata(key: string): any {
    return this.metadata.get(key);
  }

  // レリック情報の取得
  getInfo(): {
    id: string;
    name: string;
    description: string;
    rarity: RelicRarity;
    icon: string;
    stackCount: number;
    useCount: number;
    isActive: boolean;
  } {
    return {
      id: this.id,
      name: this.name,
      description: this.getDescription(),
      rarity: this.rarity,
      icon: this.icon,
      stackCount: this.stackCount,
      useCount: this.useCount,
      isActive: this.isActive
    };
  }

  // 比較用（ソート時に優先度順）
  compareTo(other: RelicBase): number {
    return this.priority - other.priority;
  }
}