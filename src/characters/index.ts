import { CharacterBase } from './CharacterBase';
import { Seer } from './Seer';
import { Rigger } from './Rigger';
import { Monarch } from './Monarch';
import { JobType } from '../types';

// 利用可能なキャラクターリスト
export const AVAILABLE_CHARACTERS: JobType[] = ['seer', 'rigger', 'monarch'];

// キャラクターファクトリー
export function createCharacter(jobType: JobType): CharacterBase | null {
  switch (jobType) {
    case 'seer':
      return new Seer();
    case 'rigger':
      return new Rigger();
    case 'monarch':
      return new Monarch();
    default:
      return null;
  }
}

// 全キャラクター情報を取得
export function getAllCharacterInfo() {
  return AVAILABLE_CHARACTERS.map(jobType => {
    const character = createCharacter(jobType);
    if (!character) return null;
    
    return {
      id: jobType,
      info: character.getInfo(),
      skills: character.skills.map(skill => ({
        name: skill.name,
        description: skill.description,
        manaCost: skill.manaCost,
        apCost: skill.apCost
      })),
      difficulty: character.getDifficultyStars(),
      startingStats: character.getStartingStats()
    };
  }).filter(info => info !== null);
}

// キャラクター選択画面用のデータ
export interface CharacterSelectionData {
  id: JobType;
  name: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  difficulty: string;
  difficultyLevel: 1 | 2 | 3;
  skills: Array<{
    name: string;
    cost: string;
    description: string;
  }>;
  isUnlocked: boolean;
  unlockCondition?: string;
}

// キャラクター選択用データを生成
export function getCharacterSelectionData(unlockedCharacters: JobType[] = AVAILABLE_CHARACTERS): CharacterSelectionData[] {
  const allCharacters: CharacterSelectionData[] = [];
  
  for (const jobType of AVAILABLE_CHARACTERS) {
    const character = createCharacter(jobType);
    if (!character) continue;
    
    const info = character.getInfo();
    const isUnlocked = unlockedCharacters.includes(jobType);
    
    allCharacters.push({
      id: jobType,
      name: info.name,
      title: info.title,
      description: info.description,
      icon: info.icon,
      color: info.color,
      difficulty: character.getDifficultyStars(),
      difficultyLevel: info.difficulty,
      skills: character.skills.map(skill => ({
        name: skill.name,
        cost: `${skill.manaCost}マナ`,
        description: skill.description
      })),
      isUnlocked,
      unlockCondition: getUnlockCondition(jobType)
    });
  }
  
  // 難易度順でソート
  return allCharacters.sort((a, b) => a.difficultyLevel - b.difficultyLevel);
}

// アンロック条件を取得
function getUnlockCondition(jobType: JobType): string | undefined {
  const conditions: Partial<Record<JobType, string>> = {
    // 基本キャラクターは最初から使用可能
    'seer': undefined,
    'rigger': undefined,
    'monarch': undefined,
  };
  
  return conditions[jobType];
}

// 初心者向けキャラクターを取得
export function getBeginnerCharacters(): JobType[] {
  const beginnerFriendly: JobType[] = [];
  
  for (const jobType of AVAILABLE_CHARACTERS) {
    const character = createCharacter(jobType);
    if (character && character.getInfo().difficulty === 1) {
      beginnerFriendly.push(jobType);
    }
  }
  
  return beginnerFriendly;
}

// デフォルトキャラクターを取得
export function getDefaultCharacter(): JobType {
  return 'seer'; // Seerが最も初心者向け
}

// エクスポート
export {
  CharacterBase,
  Seer,
  Rigger,
  Monarch
};

export type { CharacterInfo, CharacterSkill, SkillResult } from './CharacterBase';