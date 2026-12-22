/**
 * 공정 점수 집계 & 팀 관리 유틸리티
 * - 팀별 인원수 차이를 보정하기 위해 라운드 팀 평균 점수 기반 집계 적용
 * - 팀 삭제 시 소속 인원을 다른 팀으로 안전하게 재배정
 */

export const TEAM_PALETTE = [
  '#a855f7', // 일렉트릭 퍼플
  '#a3e635', // 사이버 라임
  '#fb7185', // 핫 코랄
  '#fbbf24', // 골드
  '#22d3ee', // 시안
  '#f97316', // 오렌지
  '#38bdf8', // 스카이
  '#e879f9', // 마젠타
];

export const DEFAULT_TEAMS = [
  { id: 'team-1', name: '믿음팀', color: '#a855f7', score: 0 },
  { id: 'team-2', name: '소망팀', color: '#a3e635', score: 0 },
  { id: 'team-3', name: '사랑팀', color: '#fb7185', score: 0 },
  { id: 'team-4', name: '기쁨팀', color: '#fbbf24', score: 0 },
];

/**
 * 팀 삭제 시 소속 인원을 남은 팀 중 인원수가 가장 적은 팀들부터 순차 재배정합니다.
 * 최소 1개 팀은 유지되도록 호출 측에서 보장합니다.
 */
export function reassignMembersOnTeamDelete(teams, players, deletedTeamId) {
  const remainingTeams = teams.filter((t) => t.id !== deletedTeamId);
  if (remainingTeams.length === 0) {
    return {
      teams,
      players,
      reassignedCount: 0,
      targetSummary: '',
    };
  }

  const nextPlayers = { ...players };
  const teamCounts = {};
  remainingTeams.forEach((t) => {
    teamCounts[t.id] = 0;
  });

  Object.values(nextPlayers).forEach((p) => {
    if (p && p.teamId !== deletedTeamId && teamCounts[p.teamId] !== undefined) {
      teamCounts[p.teamId] += 1;
    }
  });

  let reassignedCount = 0;
  const assignedTargets = new Set();

  Object.keys(nextPlayers).forEach((pid) => {
    const player = nextPlayers[pid];
    if (player && player.teamId === deletedTeamId) {
      // 현재 인원수가 가장 적은 팀에 배정해 인원 불균형 최소화
      let minTeam = remainingTeams[0];
      for (const t of remainingTeams) {
        if (teamCounts[t.id] < teamCounts[minTeam.id]) {
          minTeam = t;
        }
      }
      nextPlayers[pid] = {
        ...player,
        teamId: minTeam.id,
        teamName: minTeam.name,
        reassignedFrom: deletedTeamId,
        updatedAt: Date.now(),
      };
      teamCounts[minTeam.id] += 1;
      reassignedCount += 1;
      assignedTargets.add(minTeam.name);
    }
  });

  return {
    teams: remainingTeams,
    players: nextPlayers,
    reassignedCount,
    targetSummary: Array.from(assignedTargets).join(', '),
  };
}

/**
 * 팀별 접속 인원수 맵 계산 (onDisconnect 반영: connected !== false 인 인원 카운트)
 */
export function getTeamMemberCounts(teams, players) {
  const counts = {};
  teams.forEach((t) => {
    counts[t.id] = 0;
  });
  Object.values(players || {}).forEach((p) => {
    if (p && p.connected !== false && counts[p.teamId] !== undefined) {
      counts[p.teamId] += 1;
    }
  });
  return counts;
}

export const RPS_HANDS = ['가위', '바위', '보'];

export function getStageRpsHand(roundToken = 1, roundIndex = 0) {
  const seed = Number(roundToken || 1) * 37 + Number(roundIndex || 0) * 13;
  return RPS_HANDS[Math.abs(seed) % 3];
}

export function gradeRps(playerHand, stageHand) {
  if (playerHand === stageHand) return { outcome: 'draw', points: 50 };
  const win =
    (playerHand === '가위' && stageHand === '보') ||
    (playerHand === '바위' && stageHand === '가위') ||
    (playerHand === '보' && stageHand === '바위');
  return win ? { outcome: 'win', points: 100 } : { outcome: 'lose', points: 10 };
}

/**
 * 라운드 팀 평균 점수 계산
 * - 호스트가 answers/{roundKey} 데이터를 집계해 팀별 참여 인원수로 나눈 라운드 팀 평균 점수 산출
 * - '100인 동시 참여: 우리 팀 평균 맞추기(team-average-match)'는 목표 숫자 근접도로 산출
 * - '종소리 울리기(ring-the-bell)'는 목표 30회 근접도로 산출
 */
export function computeRoundTeamResults({ game, teams, players, answers, submissions, question, roundToken = 1, roundIndex = 0 }) {
  const memberCounts = getTeamMemberCounts(teams, players);
  const roundAnswers = answers || submissions || {};

  const results = teams.map((team) => {
    const teamSubs = [];
    Object.values(roundAnswers).forEach((sub) => {
      if (sub && sub.teamId === team.id) {
        teamSubs.push(sub);
      }
    });

    const participantCount = teamSubs.length;
    const connectedMembers = memberCounts[team.id] || 0;

    // 특별 규칙 1: 우리 팀 평균 맞추기 (targetNumber 근접도)
    if (game.id === 'team-average-match' && question) {
      if (participantCount === 0) {
        return {
          teamId: team.id,
          teamName: team.name,
          color: team.color,
          memberCount: connectedMembers,
          participantCount: 0,
          roundAvgScore: 0,
          detailText: '참여 기록 없음',
          teamPickedAvg: null,
        };
      }
      const sumPick = teamSubs.reduce((acc, s) => acc + Number(s.value || 0), 0);
      const pickedAvg = sumPick / participantCount;
      const diff = Math.abs(pickedAvg - question.targetNumber);
      const roundAvgScore = Math.max(10, Math.round(100 - diff * 2.5));

      return {
        teamId: team.id,
        teamName: team.name,
        color: team.color,
        memberCount: connectedMembers,
        participantCount,
        roundAvgScore,
        teamPickedAvg: Number(pickedAvg.toFixed(1)),
        detailText: `팀 평균 ${pickedAvg.toFixed(1)} (목표 ${question.targetNumber}, 오차 ${diff.toFixed(1)} · ${participantCount}명 참여)`,
      };
    }

    // 특별 규칙 2: 종소리 울리기 (목표 30회 근접도 기반)
    if (game.id === 'ring-the-bell') {
      if (participantCount === 0) {
        return {
          teamId: team.id,
          teamName: team.name,
          color: team.color,
          memberCount: connectedMembers,
          participantCount: 0,
          roundAvgScore: 0,
          detailText: '참여 기록 없음',
        };
      }
      const target = 30;
      const sumScore = teamSubs.reduce((acc, s) => {
        const count = Number(s.count ?? s.points ?? 0);
        const diff = Math.abs(count - target);
        const pts = count === 0 ? 0 : Math.max(10, 100 - diff * 3);
        return acc + pts;
      }, 0);
      const roundAvgScore = Math.round(sumScore / participantCount);
      const avgRings = (teamSubs.reduce((a, s) => a + Number(s.count || 0), 0) / participantCount).toFixed(1);

      return {
        teamId: team.id,
        teamName: team.name,
        color: team.color,
        memberCount: connectedMembers,
        participantCount,
        roundAvgScore,
        detailText: `평균 ${avgRings}회 타종 (목표 30회 · ${participantCount}명 참여)`,
      };
    }

    // 특별 규칙 3: 모바일 팀빌딩 우리 팀 텔레파시 (팀 일치율 기반 점수)
    if (game.inputType === 'telepathy') {
      if (participantCount === 0) {
        return {
          teamId: team.id,
          teamName: team.name,
          color: team.color,
          memberCount: connectedMembers,
          participantCount: 0,
          roundAvgScore: 0,
          detailText: '참여 기록 없음',
        };
      }
      const tally = {};
      teamSubs.forEach((s) => {
        const c = String(s.choice ?? '');
        if (c !== '') tally[c] = (tally[c] || 0) + 1;
      });
      let bestChoice = '';
      let maxCount = 0;
      Object.entries(tally).forEach(([c, cnt]) => {
        if (cnt > maxCount) {
          maxCount = cnt;
          bestChoice = c;
        }
      });
      const ratio = maxCount / participantCount;
      const roundAvgScore = Math.round(ratio * 100);
      const label = question?.options?.[Number(bestChoice)] || `${Number(bestChoice) + 1}번`;

      return {
        teamId: team.id,
        teamName: team.name,
        color: team.color,
        memberCount: connectedMembers,
        participantCount,
        roundAvgScore,
        detailText: `대표 선택: "${label}" (${roundAvgScore}% 일치 · ${maxCount}/${participantCount}명)`,
      };
    }

    // 특별 규칙 4: 전교인 가위바위보 배틀 (무대 패와 승부)
    if (game.inputType === 'rps') {
      if (participantCount === 0) {
        return {
          teamId: team.id,
          teamName: team.name,
          color: team.color,
          memberCount: connectedMembers,
          participantCount: 0,
          roundAvgScore: 0,
          detailText: '참여 기록 없음',
        };
      }
      const stageHand = getStageRpsHand(roundToken, roundIndex);
      let wins = 0;
      let draws = 0;
      let losses = 0;
      let sumPts = 0;
      teamSubs.forEach((s) => {
        const res = gradeRps(s.choice, stageHand);
        if (res.outcome === 'win') wins += 1;
        else if (res.outcome === 'draw') draws += 1;
        else losses += 1;
        sumPts += res.points;
      });
      const roundAvgScore = Math.round(sumPts / participantCount);
      return {
        teamId: team.id,
        teamName: team.name,
        color: team.color,
        memberCount: connectedMembers,
        participantCount,
        roundAvgScore,
        detailText: `승 ${wins} · 무 ${draws} · 패 ${losses} · 평균 +${roundAvgScore}점`,
      };
    }

    // 일반 공정 평균 점수 규칙: 팀 총점 ÷ 팀별 참여 인원수
    if (participantCount === 0) {
      return {
        teamId: team.id,
        teamName: team.name,
        color: team.color,
        memberCount: connectedMembers,
        participantCount: 0,
        roundAvgScore: 0,
        correctCount: 0,
        detailText: `참여 0명 / 접속 ${connectedMembers}명 · 0점`,
      };
    }

    const sumPoints = teamSubs.reduce((acc, s) => acc + Number(s.points || 0), 0);
    const roundAvgScore = Math.round(sumPoints / participantCount);
    const correctCount = teamSubs.filter((s) => s.isCorrect).length;

    let detailText = `참여 ${participantCount}명 평균 +${roundAvgScore}점 (접속 ${connectedMembers}명)`;
    if (['choice', 'ox', 'emoji-choice', 'order', 'clue-choice', 'visual-pun', 'infographic'].includes(game.inputType)) {
      detailText = `정답 ${correctCount} / 참여 ${participantCount}명 · 팀 평균 +${roundAvgScore}점`;
    } else if (game.inputType === 'hidden-object') {
      detailText = `찾은 인원 ${correctCount} / ${participantCount}명 · 팀 평균 +${roundAvgScore}점`;
    } else if (game.inputType === 'speed-read') {
      detailText = `낭독 완주 ${correctCount}명 · 팀 평균 +${roundAvgScore}점`;
    } else if (game.isSolo) {
      detailText = `개인전 참여 ${participantCount}명 · 팀 평균 +${roundAvgScore}점`;
    }

    return {
      teamId: team.id,
      teamName: team.name,
      color: team.color,
      memberCount: connectedMembers,
      participantCount,
      roundAvgScore,
      correctCount,
      detailText,
    };
  });

  results.sort((a, b) => b.roundAvgScore - a.roundAvgScore);
  return results;
}

/**
 * 개인전 아케이드 TOP 순위 계산 (개인정보 없이 기기 태그 + 소속팀 표시)
 */
export function computeSoloLeaderboard({ answers, players, teams }) {
  const teamMap = {};
  (teams || []).forEach((t) => {
    teamMap[t.id] = t;
  });

  const rows = [];
  Object.entries(answers || {}).forEach(([pid, sub]) => {
    if (!sub) return;
    const p = players?.[pid];
    const team = teamMap[sub.teamId || p?.teamId];
    const shortCode = pid.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || '0001';
    rows.push({
      playerId: pid,
      shortTag: p?.isVirtual ? `성도 #${shortCode}` : `플레이어 #${shortCode}`,
      teamName: team?.name || p?.teamName || '참가자',
      color: team?.color || '#a855f7',
      points: Number(sub.points || 0),
    });
  });

  rows.sort((a, b) => b.points - a.points);
  return rows;
}

/**
 * 누적 순위 정렬
 */
export function getSortedLeaderboard(teams, players) {
  const counts = getTeamMemberCounts(teams, players);
  return [...teams]
    .map((t) => ({
      ...t,
      memberCount: counts[t.id] || 0,
    }))
    .sort((a, b) => b.score - a.score);
}
