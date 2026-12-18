import { QUESTIONS_PART_1 } from './questionsPart1.js';
import { QUESTIONS_PART_2 } from './questionsPart2.js';
import { QUESTIONS_PART_3 } from './questionsPart3.js';

/**
 * 총 36종 게임 중 문제형/주제형 24종 × 각 10문항 = 240문항 통합 데이터
 * - 기존·확장 20종: 각 난이도 하(5개) · 중(4개) · 상(1개)
 * - 문제적 남자 2종(#33 난이도 하 10문제 / #34 난이도 중·상 10문제, 제한시간 5분)
 * - 모바일 팀빌딩 텔레파시(#35) 10라운드 + 성경 난독 빨리 읽기(#36) 10라운드
 */
export const GAME_DATA = {
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
  ...QUESTIONS_PART_3,
};

/**
 * 게임 ID와 현재 라운드 인덱스로 문항 데이터를 가져옵니다.
 */
export function getQuestionItem(gameId, itemIndex = 0) {
  const list = GAME_DATA[gameId];
  if (!Array.isArray(list) || list.length === 0) return null;
  return list[itemIndex % list.length];
}
