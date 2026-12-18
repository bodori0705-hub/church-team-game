import { QUESTIONS_PART_1 } from './questionsPart1.js';
import { QUESTIONS_PART_2 } from './questionsPart2.js';
import { QUESTIONS_PART_3 } from './questionsPart3.js';
import { QUESTIONS_PART_4 } from './questionsPart4.js';

/**
 * 총 40종 게임 중 문제형/주제형 27종 × 각 10문항 = 270문항 통합 데이터
 * - 성경·일반 넌센스(#37·#38) 및 숨은그림찾기(#40) 각 10문항 포함
 * - 가위바위보 배틀(#39)은 5라운드 실시간 대결로 진행
 */
export const GAME_DATA = {
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
  ...QUESTIONS_PART_3,
  ...QUESTIONS_PART_4,
};

/**
 * 게임 ID와 현재 라운드 인덱스로 문항 데이터를 가져옵니다.
 */
export function getQuestionItem(gameId, itemIndex = 0) {
  const list = GAME_DATA[gameId];
  if (!Array.isArray(list) || list.length === 0) return null;
  return list[itemIndex % list.length];
}
