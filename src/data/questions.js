import { QUESTIONS_PART_1 } from './questionsPart1.js';
import { QUESTIONS_PART_2 } from './questionsPart2.js';

/**
 * 총 30종 게임 중 문제형 18종 × 각 10문제 = 180문제 통합 데이터
 * - 모든 문제형 게임은 난이도 하(5개) · 중(4개) · 상(1개) 비율로 구성됨
 * - 이모티콘 성경 인물 퀴즈(#16)와 이모티콘 CCM 제목 맞추기(#17)는 완전히 분리됨
 */
export const GAME_DATA = {
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
};

/**
 * 게임 ID와 현재 라운드 인덱스로 문항 데이터를 가져옵니다.
 */
export function getQuestionItem(gameId, itemIndex = 0) {
  const list = GAME_DATA[gameId];
  if (!Array.isArray(list) || list.length === 0) return null;
  return list[itemIndex % list.length];
}
