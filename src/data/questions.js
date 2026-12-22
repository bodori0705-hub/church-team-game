import { QUESTIONS_PART_1 } from './questionsPart1.js';
import { QUESTIONS_PART_2 } from './questionsPart2.js';
import { QUESTIONS_PART_3 } from './questionsPart3.js';
import { QUESTIONS_PART_4 } from './questionsPart4.js';
import { QUESTIONS_PART_5 } from './questionsPart5.js';

/**
 * 총 55종 게임 중 문제형/주제형 35종 × 각 10문항 = 350문항 통합 데이터
 * - 일반 청소년 게임(#41~#45) 5종 × 10문항 + 유초등학생(#46, #47, #49) 3종 × 10문항 포함
 */
export const GAME_DATA = {
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
  ...QUESTIONS_PART_3,
  ...QUESTIONS_PART_4,
  ...QUESTIONS_PART_5,
};

/**
 * 게임 ID와 현재 라운드 인덱스로 문항 데이터를 가져옵니다.
 */
export function getQuestionItem(gameId, itemIndex = 0) {
  const list = GAME_DATA[gameId];
  if (!Array.isArray(list) || list.length === 0) return null;
  return list[itemIndex % list.length];
}
