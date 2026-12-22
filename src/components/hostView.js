import { MAX_PLAYERS_PER_ROOM } from '../config/firebase-config.js';
import { GAME_CATEGORIES, GAMES, getGameById } from '../data/games.js';
import { getQuestionItem } from '../data/questions.js';
import { stageAudio } from '../services/audio.js';
import { buildRoundKey, countActivePlayers } from '../services/syncEngine.js';
import { generateQrSvg } from '../utils/qr.js';
import { renderBrainInfographicSvg } from '../utils/brainInfographicSvg.js';
import { renderHiddenPictureSvg } from '../utils/hiddenPictureSvg.js';
import { renderVisualPunSvg } from '../utils/visualPunSvg.js';

function formatTimerSeconds(sec) {
  const s = Math.max(0, Math.ceil(sec));
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}분 ${String(r).padStart(2, '0')}초`;
  }
  return `${s}초`;
}
import {
  TEAM_PALETTE,
  computeRoundTeamResults,
  computeSoloLeaderboard,
  getSortedLeaderboard,
  getStageRpsHand,
  getTeamMemberCounts,
  reassignMembersOnTeamDelete,
} from '../utils/scoring.js';

export function buildJoinUrl(roomCode) {
  // 상대 경로 기반으로 GitHub Pages 서브패스(/repo-name/) 및 Netlify 모두에서 404 없이 동작
  const url = new URL('./', window.location.href);
  url.searchParams.set('room', roomCode);
  url.searchParams.set('join', '1');
  return url.toString();
}

export function seededShuffle(items, seed) {
  const arr = [...items];
  let s = Number(seed || 1) * 9301 + 49297;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export class HostController {
  constructor(rootEl, { roomCode, sync, onExitRole, showToast }) {
    this.rootEl = rootEl;
    this.roomCode = roomCode;
    this.sync = sync;
    this.onExitRole = onExitRole;
    this.showToast = showToast;
    this.state = null;
    this.syncMode = 'local';
    this.selectedCategory = 'all';
    this.editingTeamId = null;
    this.muted = false;
    this._tickInterval = null;
    this._countdownTimer = null;
    this._virtualSimTimer = null;
    this._lastKeyTime = 0;

    this._onKeyDown = this._handleKeyDown.bind(this);
    window.addEventListener('keydown', this._onKeyDown);
  }

  setSyncMode(mode) {
    this.syncMode = mode;
    this.render();
  }

  onStateUpdate(state) {
    this.state = state;
    this.render();
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    this._clearTimers();
  }

  _clearTimers() {
    if (this._tickInterval) {
      clearInterval(this._tickInterval);
      this._tickInterval = null;
    }
    if (this._countdownTimer) {
      clearInterval(this._countdownTimer);
      this._countdownTimer = null;
    }
    if (this._virtualSimTimer) {
      clearTimeout(this._virtualSimTimer);
      this._virtualSimTimer = null;
    }
  }

  _handleKeyDown(ev) {
    const tag = (ev.target && ev.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (ev.code === 'Space') {
      ev.preventDefault();
      const now = Date.now();
      if (now - this._lastKeyTime < 350) return;
      this._lastKeyTime = now;
      this.advancePhase();
    }
  }

  async advancePhase() {
    if (!this.state) return;
    const { status, currentGameId, roundIndex } = this.state;
    const game = getGameById(currentGameId);

    if (status === 'lobby') {
      await this.sync.patchRoom({ status: 'select' });
      return;
    }

    if (status === 'select') {
      await this.startCountdown(currentGameId, 0);
      return;
    }

    if (status === 'countdown') {
      await this.startPlayingRound();
      return;
    }

    if (status === 'playing') {
      await this.finishCurrentRound();
      return;
    }

    if (status === 'result') {
      if (roundIndex + 1 < game.totalItems) {
        await this.startCountdown(currentGameId, roundIndex + 1);
      } else if (game.id === 'golden-bell-finale') {
        await this.goToFinalAwards();
      } else {
        await this.sync.patchRoom({ status: 'select' });
      }
      return;
    }

    if (status === 'podium') {
      await this.sync.patchRoom({ status: 'lobby' });
    }
  }

  async startCountdown(gameId, roundIndex = 0) {
    this._clearTimers();
    const nextToken = Number(this.state?.roundToken || 1) + 1;
    const roundKey = buildRoundKey(gameId, roundIndex, nextToken);

    await this.sync.patchRoom({
      status: 'countdown',
      currentGameId: gameId,
      roundIndex,
      roundToken: nextToken,
      roundKey,
      countdownValue: 3,
      cluesRevealed: 1,
    });
    stageAudio.playCountdownTick(3);

    let count = 3;
    this._countdownTimer = setInterval(async () => {
      count -= 1;
      if (count > 0) {
        stageAudio.playCountdownTick(count);
        await this.sync.patchRoom({ countdownValue: count });
      } else {
        clearInterval(this._countdownTimer);
        this._countdownTimer = null;
        stageAudio.playCountdownTick(0);
        await this.startPlayingRound();
      }
    }, 900);
  }

  async startPlayingRound() {
    this._clearTimers();
    if (!this.state) return;
    const game = getGameById(this.state.currentGameId);
    const serverNow = this.sync.getServerNow();
    const roundEndTime = serverNow + game.durationSec * 1000;
    const roundKey =
      this.state.roundKey ||
      buildRoundKey(this.state.currentGameId, this.state.roundIndex, this.state.roundToken);

    await this.sync.patchRoom({
      status: 'playing',
      roundKey,
      roundStartTime: serverNow,
      roundEndTime,
      cluesRevealed: 1,
    });

    this._scheduleVirtualSubmissions(
      game,
      this.state.roundIndex,
      this.state.roundKey || roundKey,
      this.state.roundToken
    );

    this._tickInterval = setInterval(async () => {
      if (!this.state || this.state.status !== 'playing') {
        this._clearTimers();
        return;
      }
      const nowServer = this.sync.getServerNow();
      const remainingMs = this.state.roundEndTime - nowServer;

      // 성경 장소 찾기: 시간에 따라 힌트 1 -> 2 -> 3 자동 공개
      if (game.id === 'bible-places') {
        const elapsed = nowServer - (this.state.roundStartTime || nowServer);
        const targetClues = elapsed > 13000 ? 3 : elapsed > 6500 ? 2 : 1;
        if (targetClues > (this.state.cluesRevealed || 1)) {
          await this.sync.patchRoom({ cluesRevealed: targetClues });
        }
      }

      if (remainingMs <= 0) {
        await this.finishCurrentRound();
      } else {
        this._updateTimerDisplayOnly(remainingMs, game.durationSec * 1000);
      }
    }, 250);
  }

  _updateTimerDisplayOnly(remainingMs, totalMs) {
    const timerText = this.rootEl.querySelector('#host-timer-sec');
    const timerFill = this.rootEl.querySelector('#host-timer-fill');
    if (timerText) {
      timerText.textContent = formatTimerSeconds(remainingMs / 1000);
    }
    if (timerFill) {
      const pct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
      timerFill.style.width = `${pct}%`;
    }
  }

  async finishCurrentRound() {
    this._clearTimers();
    if (!this.state || this.state.status === 'result') return;

    const game = getGameById(this.state.currentGameId);
    const question = getQuestionItem(game.id, this.state.roundIndex);
    const rKey =
      this.state.roundKey ||
      buildRoundKey(game.id, this.state.roundIndex, this.state.roundToken);
    const roundAnswers = (this.state.answers && this.state.answers[rKey]) || {};

    const roundResults = computeRoundTeamResults({
      game,
      teams: this.state.teams,
      players: this.state.players,
      answers: roundAnswers,
      question,
      roundToken: this.state.roundToken,
      roundIndex: this.state.roundIndex,
    });

    const addMap = {};
    roundResults.forEach((r) => {
      addMap[r.teamId] = r.roundAvgScore;
    });

    const nextTeams = this.state.teams.map((t) => ({
      ...t,
      score: Number(t.score || 0) + (addMap[t.id] || 0),
    }));

    stageAudio.playSuccess();

    const soloLeaderboard = game.isSolo
      ? computeSoloLeaderboard({
          answers: roundAnswers,
          players: this.state.players,
          teams: this.state.teams,
        })
      : null;

    await this.sync.patchRoom({
      status: 'result',
      teams: nextTeams,
      lastRoundSummary: {
        gameId: game.id,
        gameTitle: game.title,
        roundIndex: this.state.roundIndex,
        results: roundResults,
        soloLeaderboard: soloLeaderboard ? soloLeaderboard.slice(0, 10) : null,
        soloTotalCount: soloLeaderboard ? soloLeaderboard.length : 0,
        computedAt: Date.now(),
      },
    });
  }

  async goToFinalAwards() {
    this._clearTimers();
    stageAudio.playFanfare();
    await this.sync.patchRoom({ status: 'podium' });
  }

  // =========================================================
  // 팀 관리 (추가 / 수정 / 삭제 시 안전 재배정)
  // =========================================================
  async handleAddTeam(nameInput) {
    const raw = (nameInput || '').trim();
    if (!raw) {
      this.showToast('새 팀 이름을 입력해주세요.');
      return;
    }
    const teams = this.state.teams || [];
    if (teams.length >= 8) {
      this.showToast('팀은 최대 8개까지 구성할 수 있습니다.');
      return;
    }
    const newTeam = {
      id: `team-${Date.now().toString(36)}`,
      name: raw.slice(0, 14),
      color: TEAM_PALETTE[teams.length % TEAM_PALETTE.length],
      score: 0,
    };
    await this.sync.patchRoom({ teams: [...teams, newTeam] });
    this.showToast(`'${newTeam.name}' 팀이 추가되었습니다.`);
  }

  async handleSaveTeamName(teamId, nextName) {
    const trimmed = (nextName || '').trim();
    if (!trimmed) {
      this.showToast('팀 이름은 비워둘 수 없습니다.');
      return;
    }
    const nextTeams = this.state.teams.map((t) =>
      t.id === teamId ? { ...t, name: trimmed.slice(0, 14) } : t
    );
    const playerPatch = {};
    Object.entries(this.state.players || {}).forEach(([pid, p]) => {
      if (p && p.teamId === teamId) {
        playerPatch[pid] = { ...p, teamName: trimmed.slice(0, 14) };
      }
    });
    this.editingTeamId = null;
    await this.sync.patchRoom({ teams: nextTeams });
    if (Object.keys(playerPatch).length > 0) {
      await this.sync.updatePlayers(playerPatch);
    }
    this.showToast(`팀 이름이 '${trimmed}'(으)로 수정되었습니다.`);
  }

  async handleDeleteTeam(teamId) {
    const teams = this.state.teams || [];
    if (teams.length <= 1) {
      this.showToast('최소 1개의 팀은 유지되어야 합니다.');
      return;
    }
    const targetTeam = teams.find((t) => t.id === teamId);
    const { teams: nextTeams, players: nextPlayers, reassignedCount, targetSummary } =
      reassignMembersOnTeamDelete(teams, this.state.players || {}, teamId);

    await this.sync.patchRoom({ teams: nextTeams });
    if (reassignedCount > 0) {
      const reassignedPatch = {};
      Object.entries(nextPlayers).forEach(([pid, p]) => {
        if (p && p.reassignedFrom === teamId) {
          reassignedPatch[pid] = p;
        }
      });
      await this.sync.updatePlayers(reassignedPatch);
      this.showToast(
        `'${targetTeam?.name || '팀'}' 삭제 완료 · 소속 성도 ${reassignedCount}명을 [${targetSummary}]으로 안전 재배정했습니다.`
      );
    } else {
      this.showToast(`'${targetTeam?.name || '팀'}'이(가) 삭제되었습니다.`);
    }
  }

  // =========================================================
  // 최대 100명 가상 성도 테스트 시뮬레이터
  // =========================================================
  async addVirtualPlayers(targetTotalToAdd) {
    const currentPlayers = { ...(this.state.players || {}) };
    const currentActive = countActivePlayers(currentPlayers);
    const teams = this.state.teams || [];
    if (teams.length === 0) return;

    const availableSlots = Math.max(0, MAX_PLAYERS_PER_ROOM - currentActive);
    const addCount = Math.min(targetTotalToAdd, availableSlots);
    if (addCount <= 0) {
      this.showToast(`이미 최대 정원 ${MAX_PLAYERS_PER_ROOM}명이 접속해 있습니다.`);
      return;
    }

    const patch = {};
    for (let i = 0; i < addCount; i += 1) {
      const idx = currentActive + i + 1;
      const team = teams[(idx - 1) % teams.length];
      const pid = `sim-${Date.now().toString(36)}-${idx}`;
      patch[pid] = {
        id: pid,
        teamId: team.id,
        teamName: team.name,
        connected: true,
        isVirtual: true,
        joinedAt: Date.now(),
      };
    }

    await this.sync.updatePlayers(patch);
    this.showToast(`가상 성도 ${addCount}명이 입장했습니다. (접속 ${currentActive + addCount}/${MAX_PLAYERS_PER_ROOM}명)`);
  }

  async clearVirtualPlayers() {
    const nextPlayers = {};
    Object.entries(this.state.players || {}).forEach(([pid, p]) => {
      if (p && !p.isVirtual) nextPlayers[pid] = p;
    });
    await this.sync.patchRoom({ players: nextPlayers });
    this.showToast('가상 성도를 정리하고 실제 접속 기기만 남겼습니다.');
  }

  _scheduleVirtualSubmissions(game, roundIndex, roundKey, roundToken) {
    const players = Object.values(this.state?.players || {}).filter(
      (p) => p && p.isVirtual && p.connected !== false
    );
    if (players.length === 0) return;

    const question = getQuestionItem(game.id, roundIndex);
    this._virtualSimTimer = setTimeout(async () => {
      if (!this.state || this.state.status !== 'playing' || this.state.roundToken !== roundToken) {
        return;
      }

      const batchAnswers = {};
      players.forEach((p) => {
        const rand = Math.random();
        let payload = { teamId: p.teamId, points: 50, isCorrect: true };

        if (['choice', 'emoji-choice', 'clue-choice', 'order', 'visual-pun', 'infographic', 'hidden-object'].includes(game.inputType)) {
          const ok = rand < 0.72;
          payload = {
            teamId: p.teamId,
            isCorrect: ok,
            points: ok ? Math.round(70 + Math.random() * 30) : 0,
          };
        } else if (game.inputType === 'rps') {
          const hands = ['가위', '바위', '보'];
          payload = {
            teamId: p.teamId,
            choice: hands[Math.floor(Math.random() * 3)],
            isCorrect: true,
            points: 0,
          };
        } else if (game.inputType === 'telepathy') {
          const teamBias = (p.teamId || '').charCodeAt(p.teamId.length - 1) % 4;
          const choice = rand < 0.65 ? teamBias : Math.floor(Math.random() * 4);
          payload = { teamId: p.teamId, choice, isCorrect: true, points: 0 };
        } else if (game.inputType === 'speed-read') {
          payload = {
            teamId: p.teamId,
            isCorrect: true,
            points: Math.round(72 + Math.random() * 28),
          };
        } else if (game.inputType === 'ox') {
          const ok = rand < 0.78;
          payload = {
            teamId: p.teamId,
            isCorrect: ok,
            points: ok ? 100 : 0,
          };
        } else if (game.inputType === 'shake' || game.inputType === 'tap-rush') {
          const taps = Math.round(25 + Math.random() * 55);
          payload = { teamId: p.teamId, count: taps, points: Math.min(120, taps * 2), isCorrect: true };
        } else if (game.inputType === 'shake-target') {
          const rings = Math.round(22 + Math.random() * 16);
          payload = { teamId: p.teamId, count: rings, points: rings, isCorrect: true };
        } else if (game.inputType === 'timing' || game.inputType === 'reflex' || game.inputType === 'charge-throw') {
          const pts = Math.round(45 + Math.random() * 55);
          payload = { teamId: p.teamId, points: pts, isCorrect: pts >= 60 };
        } else if (game.inputType === 'claw-machine') {
          payload = { teamId: p.teamId, points: Math.round(70 + Math.random() * 210), isCorrect: true };
        } else if (game.inputType === 'hurdle-run') {
          payload = { teamId: p.teamId, points: Math.round(60 + Math.random() * 180), isCorrect: true };
        } else if (game.inputType === 'whack-mole') {
          payload = { teamId: p.teamId, points: Math.round(50 + Math.random() * 170), isCorrect: true };
        } else if (game.inputType === 'stopwatch') {
          payload = { teamId: p.teamId, points: Math.round(40 + Math.random() * 80), isCorrect: true };
        } else if (game.inputType === 'memory-match') {
          payload = { teamId: p.teamId, points: Math.round(60 + Math.random() * 120), isCorrect: true };
        } else if (game.inputType === 'number-pick' && question) {
          const val = Math.max(
            1,
            Math.min(100, Math.round(question.targetNumber + (Math.random() - 0.5) * 28))
          );
          payload = { teamId: p.teamId, value: val, points: 0, isCorrect: true };
        }

        batchAnswers[p.id] = { ...payload, updatedAt: Date.now() };
      });

      const currentRoundAnswers = { ...((this.state.answers && this.state.answers[roundKey]) || {}), ...batchAnswers };
      const nextAnswers = { ...(this.state.answers || {}), [roundKey]: currentRoundAnswers };
      await this.sync.patchRoom({ answers: nextAnswers });
    }, 1800);
  }

  // =========================================================
  // UI 렌더링
  // =========================================================
  render() {
    if (!this.state) {
      this.rootEl.innerHTML = `<div class="stage-center"><div class="neon-card" style="padding:32px;">예배당 무대를 준비하고 있습니다...</div></div>`;
      return;
    }

    const activeEl = document.activeElement;
    if (activeEl && (activeEl.id === 'new-team-input' || activeEl.classList.contains('edit-team-input'))) {
      return;
    }

    const { status } = this.state;
    const activePlayers = countActivePlayers(this.state.players);
    const syncLabel =
      this.syncMode === 'firebase'
        ? '🔥 Firebase 다중기기 실시간'
        : '💻 로컬/데모 폴백 동기화';

    let bodyHtml = '';
    if (status === 'lobby') bodyHtml = this._renderLobby();
    else if (status === 'select') bodyHtml = this._renderGameSelect();
    else if (status === 'countdown') bodyHtml = this._renderCountdown();
    else if (status === 'playing') bodyHtml = this._renderPlaying();
    else if (status === 'result') bodyHtml = this._renderRoundResult();
    else if (status === 'podium') bodyHtml = this._renderFinalAwards();

    this.rootEl.innerHTML = `
      <div class="host-layout">
        <header class="neon-card host-topbar">
          <div class="host-brand">
            <span style="font-size:1.7rem;">⚡</span>
            <div>
              <div class="host-brand-title">온 교회 스테이지 아레나</div>
              <div style="font-size:0.78rem; color:var(--text-dim);">예배당 스크린(Host) · 최대 ${MAX_PLAYERS_PER_ROOM}명 동시 참여</div>
            </div>
          </div>
          <div class="host-status-pills">
            <span class="badge purple">방 코드 <strong>${this.state.roomCode}</strong></span>
            <span class="badge ${activePlayers >= MAX_PLAYERS_PER_ROOM ? 'coral' : 'lime'}">접속 <strong>${activePlayers} / ${MAX_PLAYERS_PER_ROOM}명</strong></span>
            <span class="badge ${this.syncMode === 'firebase' ? 'gold' : ''}">${syncLabel}</span>
            <button class="btn btn-ghost btn-sm" id="btn-mute-toggle">${this.muted ? '🔇 음소거' : '🔊 효과음'}</button>
            <button class="btn btn-ghost btn-sm" id="btn-exit-host">처음으로</button>
          </div>
        </header>

        ${bodyHtml}
      </div>

      ${this._renderControlBar()}
    `;

    this._bindEvents();
  }

  _renderLobby() {
    const joinUrl = buildJoinUrl(this.state.roomCode);
    const qrSvg = generateQrSvg(joinUrl);
    const teams = this.state.teams || [];
    const counts = getTeamMemberCounts(teams, this.state.players);

    const teamCards = teams
      .map((t) => {
        const isEditing = this.editingTeamId === t.id;
        return `
          <div class="team-chip" style="border-color:${t.color}66;">
            <div class="team-chip-head">
              <div style="display:flex; align-items:center; gap:8px; flex:1; min-width:0;">
                <span class="team-dot" style="background:${t.color}; box-shadow:0 0 10px ${t.color};"></span>
                ${
                  isEditing
                    ? `<input type="text" class="input-field edit-team-input" data-team-id="${t.id}" value="${this._esc(t.name)}" style="padding:6px 10px; font-size:0.95rem;" maxlength="14" />`
                    : `<strong style="font-size:1.08rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${this._esc(t.name)}</strong>`
                }
              </div>
              <span class="badge">${counts[t.id] || 0}명</span>
            </div>
            <div style="font-size:0.82rem; color:var(--text-dim);">누적 ${t.score || 0}점</div>
            <div class="team-chip-actions">
              ${
                isEditing
                  ? `<button class="btn btn-lime btn-sm btn-save-team" data-team-id="${t.id}">저장</button>
                     <button class="btn btn-ghost btn-sm btn-cancel-edit">취소</button>`
                  : `<button class="btn btn-ghost btn-sm btn-edit-team" data-team-id="${t.id}">수정</button>
                     <button class="btn btn-coral btn-sm btn-delete-team" data-team-id="${t.id}">삭제</button>`
              }
            </div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="host-lobby-grid">
        <section class="neon-card purple-border invite-card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="badge lime">📱 스마트폰 즉시 입장</span>
            <span style="font-size:0.82rem; color:var(--text-dim);">이름·연락처 입력 없이 팀 이름만 선택!</span>
          </div>

          <div class="room-code-box">
            <div>
              <div style="font-size:0.86rem; color:var(--text-muted); font-weight:700;">4자리 방 초대 코드</div>
              <div class="room-code-digits">${this.state.roomCode}</div>
            </div>
            <div class="qr-box">${qrSvg}</div>
          </div>

          <div>
            <div style="font-size:0.84rem; color:var(--text-dim); margin-bottom:6px;">바로 참가 링크 (카카오톡 단톡방 공유용)</div>
            <div class="join-link-row">
              <div class="join-link-text" title="${this._esc(joinUrl)}">${this._esc(joinUrl)}</div>
              <button class="btn btn-primary btn-sm" id="btn-copy-link">복사</button>
              <a class="btn btn-lime btn-sm" href="${this._esc(joinUrl)}" target="_blank" rel="noopener">참가 화면 열기</a>
            </div>
          </div>

          <div style="padding:14px; border-radius:var(--radius-md); background:rgba(255,255,255,0.04); border:1px solid var(--border-subtle); display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-size:0.95rem;">🧪 100인 동시 참여 테스트 시뮬레이터</strong>
              <span style="font-size:0.78rem; color:var(--text-dim);">정원 100명 & 평균 집계 검증</span>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <button class="btn btn-ghost btn-sm" id="btn-sim-20">+ 가상 성도 20명</button>
              <button class="btn btn-gold btn-sm" id="btn-sim-100">100명 채우기</button>
              <button class="btn btn-ghost btn-sm" id="btn-sim-clear">가상 성도 비우기</button>
            </div>
          </div>
        </section>

        <section class="neon-card teams-card">
          <div>
            <h2 style="margin:0; font-size:1.35rem;">🚩 팀 구성 및 관리</h2>
            <p style="margin:4px 0 0; font-size:0.85rem; color:var(--text-dim);">
              팀 추가/수정/삭제가 모든 성도 스마트폰에 실시간 반영되며, 팀 삭제 시 소속 인원은 자동 안전 재배정됩니다.
            </p>
          </div>

          <div style="display:flex; gap:8px;">
            <input id="new-team-input" type="text" class="input-field" placeholder="새 팀 이름 입력 (예: 온유팀, 청년1셀)" maxlength="14" />
            <button class="btn btn-primary" id="btn-add-team" style="white-space:nowrap;">+ 팀 추가</button>
          </div>

          <div class="team-list-grid">
            ${teamCards}
          </div>
        </section>
      </div>
    `;
  }

  _renderGameSelect() {
    const filtered =
      this.selectedCategory === 'all'
        ? GAMES
        : GAMES.filter((g) => g.category === this.selectedCategory);

    const catTabs = [
      { id: 'all', label: '전체 55종', color: 'purple' },
      ...GAME_CATEGORIES,
    ]
      .map(
        (c) =>
          `<button class="cat-tab ${this.selectedCategory === c.id ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`
      )
      .join('');

    const cards = filtered
      .map((g) => {
        const isSel = g.id === this.state.currentGameId;
        return `
          <button class="game-card ${isSel ? 'selected' : ''}" data-game-id="${g.id}">
            <div class="game-card-top">
              <span class="game-icon">${g.icon}</span>
              <span class="badge ${
                ['emoji-quiz', 'kids-fun'].includes(g.category)
                  ? 'gold'
                  : ['motion-reflex', 'party-fun'].includes(g.category)
                  ? 'lime'
                  : ['visual-pun', 'solo-arcade'].includes(g.category)
                  ? 'coral'
                  : 'purple'
              }">
                #${g.number} · ${g.badgeText}
              </span>
            </div>
            <strong style="font-size:1.05rem; color:#fff;">${g.title}</strong>
            <div style="font-size:0.83rem; color:var(--text-dim); line-height:1.4;">${g.description}</div>
          </button>
        `;
      })
      .join('');

    const activeGame = getGameById(this.state.currentGameId);

    return `
      <section class="neon-card purple-border" style="padding:22px; display:flex; flex-direction:column; gap:16px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <h2 style="margin:0; font-size:1.45rem;">🎮 55종 게임 선택 스테이지</h2>
            <p style="margin:4px 0 0; font-size:0.86rem; color:var(--text-dim);">
              성경·일반 청소년(5종)·유초등학생(5종)·개인전 아케이드(5종: 인형뽑기·허들·두더지·7.77초·카드짝)까지 총 55종!
            </p>
          </div>
          <div class="badge gold" style="font-size:0.92rem;">
            선택됨: ${activeGame.icon} ${activeGame.title} (${activeGame.totalItems}라운드)
          </div>
        </div>

        <div class="category-tabs">${catTabs}</div>
        <div class="games-grid">${cards}</div>
      </section>
    `;
  }

  _difficultyBadge(q) {
    if (!q || !q.difficulty) return '';
    const color = q.difficulty === '상' ? 'coral' : q.difficulty === '중' ? 'gold' : 'lime';
    return `<span class="badge ${color}">난이도 ${q.difficulty}</span>`;
  }

  _renderCountdown() {
    const game = getGameById(this.state.currentGameId);
    const q = getQuestionItem(game.id, this.state.roundIndex);
    const val = this.state.countdownValue || 3;
    return `
      <section class="neon-card purple-border stage-center" style="min-height:480px;">
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          <span class="badge lime" style="font-size:1rem;">${game.icon} ${game.title} (${(this.state.roundIndex || 0) + 1}/${game.totalItems})</span>
          ${this._difficultyBadge(q)}
        </div>
        <div class="countdown-number">${val}</div>
        <p style="font-size:1.25rem; color:var(--text-muted); max-width:640px; margin:0;">
          ${game.guide}
        </p>
      </section>
    `;
  }

  _renderPlaying() {
    const game = getGameById(this.state.currentGameId);
    const q = getQuestionItem(game.id, this.state.roundIndex);
    const rKey =
      this.state.roundKey ||
      buildRoundKey(game.id, this.state.roundIndex, this.state.roundToken);
    const roundAnswers = (this.state.answers && this.state.answers[rKey]) || {};
    const subCount = Object.keys(roundAnswers).length;
    const playerCount = countActivePlayers(this.state.players);
    const remainingMs = Math.max(0, (this.state.roundEndTime || this.sync.getServerNow()) - this.sync.getServerNow());
    const remSec = Math.ceil(remainingMs / 1000);
    const remLabel = formatTimerSeconds(remSec);
    const pct = Math.max(0, Math.min(100, (remainingMs / (game.durationSec * 1000)) * 100));

    let contentHtml = '';

    if (game.inputType === 'rps') {
      contentHtml = `
        <div class="badge lime" style="align-self:center;">✊✌️✋ 전교인 가위·바위·보 배틀! (${(this.state.roundIndex || 0) + 1}/${game.totalItems})</div>
        <div style="text-align:center; padding:26px 18px;">
          <div style="font-size:clamp(4rem, 9vw, 6.5rem); margin-bottom:10px;">❓</div>
          <h2 class="stage-prompt">무대가 낼 패는 과연 무엇일까요?</h2>
          <p style="color:var(--text-muted); font-size:1.1rem;">스마트폰에서 가위 · 바위 · 보 중 하나를 선택하세요! (승 100 · 무 50 · 패 10)</p>
        </div>
        ${this._renderLiveTeamBars(roundAnswers)}
      `;
    } else if (game.inputType === 'hidden-object' && q) {
      contentHtml = `
        <div style="display:flex; flex-direction:column; align-items:center; gap:12px;">
          <span class="badge gold" style="font-size:1.05rem;">🔍 찾을 그림: ${q.targetName} (${q.targetEmoji})</span>
          ${renderHiddenPictureSvg(q.sceneId)}
          <h2 style="margin:0; font-size:clamp(1.15rem, 2.2vw, 1.55rem); text-align:center;">${q.prompt}</h2>
        </div>
      `;
    } else if (game.inputType === 'infographic' && q) {
      contentHtml = `
        <div style="display:flex; flex-direction:column; align-items:center; gap:14px;">
          ${renderBrainInfographicSvg(q.infoId)}
          <h2 style="margin:0; font-size:clamp(1.15rem, 2.1vw, 1.55rem); text-align:center; color:#f8fafc;">${q.prompt}</h2>
        </div>
        <div class="stage-options-grid">
          ${q.options.map((opt, idx) => `<div class="stage-option"><span class="badge purple">${idx + 1}</span> ${opt}</div>`).join('')}
        </div>
      `;
    } else if (game.inputType === 'telepathy' && q) {
      contentHtml = `
        <div class="badge coral" style="align-self:center;">🫶 정답 없음 · 우리 팀 마음이 모일수록 고득점!</div>
        <h2 class="stage-prompt" style="text-align:center;">${q.prompt}</h2>
        <p style="text-align:center; color:var(--neon-lime); margin:0;">${q.hint}</p>
        <div class="stage-options-grid">
          ${q.options.map((opt, idx) => `<div class="stage-option"><span class="badge gold">${idx + 1}</span> ${opt}</div>`).join('')}
        </div>
      `;
    } else if (game.inputType === 'speed-read' && q) {
      contentHtml = `
        <div class="badge lime" style="align-self:center;">🗣️ 큰 소리로 읽으면서 휴대폰 단어 조각을 순서대로 터치!</div>
        <div style="padding:22px 24px; border-radius:18px; background:rgba(168,85,247,0.16); border:2px solid var(--neon-purple); text-align:center;">
          <div style="font-size:0.95rem; color:var(--text-muted); margin-bottom:8px;">${q.reference || ''}</div>
          <div style="font-size:clamp(1.8rem, 3.8vw, 3rem); font-weight:900; color:#a3e635; letter-spacing:0.04em;">${q.prompt}</div>
        </div>
        ${this._renderLiveTeamBars(roundAnswers)}
      `;
    } else if (game.inputType === 'visual-pun' && q) {
      contentHtml = `
        <div style="display:flex; flex-direction:column; align-items:center; gap:14px;">
          ${renderVisualPunSvg(q.visualId)}
          <div style="width:100%; max-width:740px; padding:14px 20px; border-radius:14px; background:rgba(251,113,133,0.16); border:1.5px solid rgba(251,113,133,0.55); text-align:center;">
            <h2 style="margin:0; font-size:clamp(1.2rem, 2.3vw, 1.75rem); color:#ffe4e6;">${q.prompt}</h2>
          </div>
        </div>
        <div class="stage-options-grid">
          ${q.options.map((opt, idx) => `<div class="stage-option"><span class="badge coral">${idx + 1}</span> ${opt}</div>`).join('')}
        </div>
      `;
    } else if (game.inputType === 'emoji-choice' && q) {
      const labelMap = {
        'emoji-people': '성경 인물 전용 퀴즈',
        'emoji-ccm': 'CCM 찬양 제목 전용 퀴즈',
        'youth-flag-world': '세계 국기 & 수도 퀴즈',
        'kids-count-fruits': '과일이 모두 몇 개일까요?',
      };
      const label = labelMap[game.id] || game.shortTitle;
      contentHtml = `
        <div class="badge gold" style="align-self:center;">${label}</div>
        <div class="stage-emoji-display">${q.emojis}</div>
        <p style="text-align:center; color:var(--text-muted); margin:0;">힌트: ${q.hint}</p>
        <div class="stage-options-grid">
          ${q.options.map((opt, idx) => `<div class="stage-option"><span class="badge purple">${idx + 1}</span> ${opt}</div>`).join('')}
        </div>
      `;
    } else if (game.inputType === 'ox') {
      contentHtml = `
        <h2 class="stage-prompt" style="text-align:center;">${q.prompt}</h2>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:18px; max-width:560px; width:100%; margin:8px auto 0;">
          <div class="stage-option" style="justify-content:center; font-size:2.6rem; border-color:var(--neon-lime); color:var(--neon-lime);">⭕ O</div>
          <div class="stage-option" style="justify-content:center; font-size:2.6rem; border-color:var(--neon-coral); color:var(--neon-coral);">❌ X</div>
        </div>
      `;
    } else if (game.id === 'books-order') {
      const shuffled = seededShuffle(q.books, this.state.roundToken);
      contentHtml = `
        <h2 class="stage-prompt" style="text-align:center;">${q.prompt}</h2>
        <div class="stage-options-grid">
          ${shuffled.map((book) => `<div class="stage-option" style="justify-content:center;">📖 ${book}</div>`).join('')}
        </div>
      `;
    } else if (game.id === 'bible-places') {
      const revealed = this.state.cluesRevealed || 1;
      contentHtml = `
        <h2 class="stage-prompt" style="text-align:center;">이 성경 속 장소는 어디일까요?</h2>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${q.clues
            .map((clue, idx) => {
              const unlocked = idx < revealed;
              return `
                <div style="padding:14px 18px; border-radius:var(--radius-md); background:${
                  unlocked ? 'rgba(168,85,247,0.16)' : 'rgba(255,255,255,0.04)'
                }; border:1px solid ${unlocked ? 'var(--neon-purple)' : 'rgba(255,255,255,0.1)'}; font-size:1.1rem;">
                  ${unlocked ? clue : `🔒 단서 ${idx + 1} (잠시 후 공개됩니다)`}
                </div>
              `;
            })
            .join('')}
        </div>
        <div class="stage-options-grid">
          ${q.options.map((opt, idx) => `<div class="stage-option"><span class="badge purple">${idx + 1}</span> ${opt}</div>`).join('')}
        </div>
      `;
    } else if (q && q.options) {
      contentHtml = `
        <h2 class="stage-prompt">${q.prompt}</h2>
        <div class="stage-options-grid">
          ${q.options.map((opt, idx) => `<div class="stage-option"><span class="badge purple">${idx + 1}</span> ${opt}</div>`).join('')}
        </div>
      `;
    } else if (game.id === 'team-average-match' && q) {
      contentHtml = `
        <h2 class="stage-prompt" style="text-align:center;">${q.prompt}</h2>
        <p style="text-align:center; color:var(--neon-lime); font-size:1.2rem; margin:0;">${q.hint}</p>
        ${this._renderLiveTeamBars(roundAnswers)}
      `;
    } else {
      contentHtml = `
        ${game.isSolo ? `<div class="badge coral" style="align-self:center;">🏆 개인전 아케이드 · 각자 스마트폰에서 직접 플레이하고 TOP 5 순위를 확인하세요!</div>` : ''}
        <h2 class="stage-prompt" style="text-align:center;">${game.icon} ${game.title}</h2>
        <p style="text-align:center; color:var(--text-muted); font-size:1.15rem; margin:0;">${game.guide}</p>
        ${this._renderLiveTeamBars(roundAnswers)}
      `;
    }

    return `
      <section class="neon-card purple-border stage-question-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="badge purple">${game.icon} ${game.title} (${(this.state.roundIndex || 0) + 1}/${game.totalItems})</span>
            ${this._difficultyBadge(q)}
          </div>
          <div style="display:flex; gap:10px; align-items:center;">
            <span class="badge lime">응답 ${subCount} / ${playerCount}명</span>
            <span class="badge gold" id="host-timer-sec" style="font-size:1.05rem;">${remLabel}</span>
          </div>
        </div>

        <div class="timer-bar-wrap">
          <div class="timer-bar-fill" id="host-timer-fill" style="width:${pct}%;"></div>
        </div>

        ${contentHtml}
      </section>
    `;
  }

  _renderLiveTeamBars(roundAnswers) {
    const teams = this.state.teams || [];
    const counts = getTeamMemberCounts(teams, this.state.players);

    const bars = teams
      .map((t) => {
        const subs = Object.values(roundAnswers).filter((s) => s && s.teamId === t.id);
        const divisor = Math.max(1, subs.length);
        const sumPts = subs.reduce((acc, s) => acc + Number(s.points || s.count || 0), 0);
        const avg = subs.length > 0 ? Math.round(sumPts / divisor) : 0;
        const widthPct = Math.min(100, Math.max(6, avg));
        return `
          <div class="team-bar-card">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong>${this._esc(t.name)} (참여 ${subs.length}/${counts[t.id] || 0}명)</strong>
              <span style="color:${t.color}; font-weight:800;">평균 ${avg}</span>
            </div>
            <div class="team-bar-track">
              <div class="team-bar-fill" style="width:${widthPct}%; background:${t.color}; box-shadow:0 0 12px ${t.color};"></div>
            </div>
          </div>
        `;
      })
      .join('');

    return `<div class="live-bars-grid">${bars}</div>`;
  }

  _renderRoundResult() {
    const game = getGameById(this.state.currentGameId);
    const q = getQuestionItem(game.id, this.state.roundIndex);
    const summary = this.state.lastRoundSummary;
    const roundRows = summary ? summary.results : [];
    const leaderboard = getSortedLeaderboard(this.state.teams, this.state.players);

    let answerBox = '';
    if (game.inputType === 'rps') {
      const stageHand = getStageRpsHand(this.state.roundToken, this.state.roundIndex);
      const handIcon = stageHand === '가위' ? '✌️' : stageHand === '바위' ? '✊' : '✋';
      answerBox = `
        <div style="padding:20px 24px; border-radius:var(--radius-md); background:rgba(163,230,53,0.14); border:2px solid var(--neon-lime); text-align:center;">
          <div style="font-size:2.4rem; font-weight:900; color:var(--neon-lime);">무대의 패: ${handIcon} ${stageHand}!</div>
          <p style="margin:8px 0 0; color:#e2e8f0; font-size:0.98rem;">승리 +100점 · 무승부 +50점 · 참여 +10점 기준으로 팀 평균을 집계했습니다!</p>
        </div>
      `;
    } else if (q) {
      if (game.inputType === 'telepathy') {
        answerBox = `
          <div style="padding:18px 22px; border-radius:var(--radius-md); background:rgba(251,113,133,0.14); border:1.5px solid var(--neon-coral);">
            <div style="font-size:1.2rem; font-weight:900; color:#ffe4e6;">🫶 팀빌딩 텔레파시 결과! (팀 내 가장 많이 일치한 비율로 점수 획득)</div>
          </div>
        `;
      } else if (game.inputType === 'speed-read') {
        answerBox = `
          <div style="padding:18px 22px; border-radius:var(--radius-md); background:rgba(163,230,53,0.12); border:1.5px solid var(--neon-lime);">
            <div style="font-size:1.25rem; font-weight:900; color:var(--neon-lime);">🗣️ 낭독 말씀: ${this._esc(q.prompt)}</div>
            ${q.explanation ? `<p style="margin:8px 0 0; color:#e2e8f0; font-size:0.98rem;">${this._esc(q.explanation)}</p>` : ''}
          </div>
        `;
      } else if (game.inputType === 'hidden-object') {
        answerBox = `
          <div style="padding:18px 22px; border-radius:var(--radius-md); background:rgba(163,230,53,0.12); border:1.5px solid var(--neon-lime); display:flex; flex-direction:column; gap:12px;">
            <div style="font-size:1.25rem; font-weight:900; color:var(--neon-lime);">🔍 정답 구역: ${q.targetCell}번 (${q.targetName} ${q.targetEmoji})</div>
            ${renderHiddenPictureSvg(q.sceneId, { highlightCell: q.targetCell })}
            ${q.explanation ? `<p style="margin:0; color:#e2e8f0; font-size:0.98rem;">${this._esc(q.explanation)}</p>` : ''}
          </div>
        `;
      } else {
        let answerText = '';
        if (q.options && q.answerIndex !== undefined) answerText = q.options[q.answerIndex];
        else if (q.answer) answerText = q.answer;
        else if (q.correctOrder) answerText = q.correctOrder.join(' → ');
        else if (q.targetNumber !== undefined) answerText = `목표 숫자: ${q.targetNumber}`;

        answerBox = `
          <div style="padding:18px 22px; border-radius:var(--radius-md); background:rgba(163,230,53,0.12); border:1.5px solid var(--neon-lime);">
            <div style="font-size:1.25rem; font-weight:900; color:var(--neon-lime);">✅ 정답: ${this._esc(answerText)}</div>
            ${q.explanation ? `<p style="margin:8px 0 0; color:#e2e8f0; font-size:0.98rem;">${this._esc(q.explanation)}</p>` : ''}
          </div>
        `;
      }
    }

    const soloRows = summary?.soloLeaderboard || null;
    const soloBox = soloRows && soloRows.length
      ? `
        <div class="neon-card gold-border" style="padding:18px 22px;">
          <h3 style="margin:0 0 12px; font-size:1.15rem; color:var(--neon-gold);">🏆 이번 라운드 개인전 TOP 5 (총 ${summary.soloTotalCount || soloRows.length}명 참여)</h3>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px;">
            ${soloRows
              .slice(0, 5)
              .map((s, idx) => {
                const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}위`;
                return `
                  <div style="padding:12px 14px; border-radius:12px; background:rgba(255,255,255,0.05); border:1px solid ${s.color}88; display:flex; flex-direction:column; gap:4px;">
                    <div style="font-weight:900; color:var(--neon-gold);">${medal} · ${this._esc(s.shortTag)}</div>
                    <div style="font-size:0.84rem; color:var(--text-dim);">소속: ${this._esc(s.teamName)}</div>
                    <div style="font-size:1.3rem; font-weight:900; color:var(--neon-lime);">${s.points}점</div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      : '';

    return `
      <section class="neon-card purple-border" style="padding:24px; display:flex; flex-direction:column; gap:18px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
          <h2 style="margin:0; font-size:1.5rem;">📊 라운드 결과 & 팀 평균 점수 집계</h2>
          <span class="badge gold">인원수 차이 보정: 팀 참여 인원 기준 평균 점수 합산</span>
        </div>

        ${answerBox}
        ${soloBox}

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:16px;">
          <div class="neon-card" style="padding:18px;">
            <h3 style="margin:0 0 12px; font-size:1.1rem; color:var(--neon-lime);">이번 라운드 팀 평균 순위</h3>
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${roundRows
                .map(
                  (r, i) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border-radius:12px; background:rgba(255,255,255,0.04); border-left:4px solid ${r.color};">
                    <div>
                      <strong>${i + 1}위 · ${this._esc(r.teamName)}</strong>
                      <div style="font-size:0.8rem; color:var(--text-dim);">${this._esc(r.detailText)}</div>
                    </div>
                    <strong style="color:var(--neon-lime); font-size:1.15rem;">+${r.roundAvgScore}</strong>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>

          <div class="neon-card" style="padding:18px;">
            <h3 style="margin:0 0 12px; font-size:1.1rem; color:var(--neon-gold);">전체 누적 순위</h3>
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${leaderboard
                .map(
                  (t, i) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border-radius:12px; background:rgba(255,255,255,0.04); border-left:4px solid ${t.color};">
                    <div>
                      <strong>${i + 1}위 · ${this._esc(t.name)}</strong>
                      <span style="font-size:0.8rem; color:var(--text-dim);"> (접속 ${t.memberCount}명)</span>
                    </div>
                    <strong style="color:var(--neon-gold); font-size:1.2rem;">${t.score}점</strong>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  _renderFinalAwards() {
    const leaderboard = getSortedLeaderboard(this.state.teams, this.state.players);
    const medals = ['🥇 1위 우승', '🥈 2위 준우승', '🥉 3위'];

    return `
      <section class="neon-card gold-border stage-center" style="padding:36px 24px;">
        <span class="badge gold" style="font-size:1rem;">🏆 온 교회 스테이지 최종 시상식</span>
        <h1 style="margin:0; font-size:clamp(2rem,4vw,3rem); color:var(--neon-gold);">축하합니다! 모든 성도님 수고하셨습니다!</h1>
        <p style="margin:0; color:var(--text-muted);">팀 평균 공정 점수 기준 최종 순위</p>

        <div class="podium-grid">
          ${leaderboard
            .map(
              (t, idx) => `
              <div class="neon-card podium-card ${idx === 0 ? 'rank-1' : ''}">
                <div style="font-size:1.4rem; font-weight:900; color:${idx === 0 ? 'var(--neon-gold)' : 'var(--text-muted)'};">
                  ${medals[idx] || `${idx + 1}위`}
                </div>
                <div style="font-size:1.5rem; font-weight:900;">${this._esc(t.name)}</div>
                <div style="font-size:0.9rem; color:var(--text-dim);">접속 ${t.memberCount}명</div>
                <div style="font-size:2rem; font-weight:900; color:${t.color};">${t.score}점</div>
              </div>
            `
            )
            .join('')}
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:12px; margin-top:8px;">
          <button class="btn btn-primary" id="btn-reset-scores">점수 초기화 후 새 대회 시작</button>
          <button class="btn btn-ghost" id="btn-go-games-from-award">게임 목록으로</button>
        </div>
      </section>
    `;
  }

  _renderControlBar() {
    const { status, currentGameId, roundIndex } = this.state;
    const game = getGameById(currentGameId);

    const nextLabels = {
      lobby: '게임 선택 화면으로',
      select: `${game.icon} '${game.shortTitle}' 시작!`,
      countdown: '즉시 라운드 시작',
      playing: '마감 및 결과 보기',
      result:
        roundIndex + 1 < game.totalItems
          ? `다음 문제 (${roundIndex + 2}/${game.totalItems})`
          : game.id === 'golden-bell-finale'
          ? '최종 시상식으로'
          : '다른 게임 선택',
      podium: '대기실로 돌아가기',
    };

    return `
      <div class="host-control-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <button class="btn btn-ghost btn-sm" id="nav-lobby">대기실</button>
          <button class="btn btn-ghost btn-sm" id="nav-games">55종 게임</button>
          <button class="btn btn-ghost btn-sm" id="nav-awards">최종 시상식</button>
        </div>

        <div style="display:flex; align-items:center; gap:12px;">
          <span class="space-key-pill">Space 키 진행</span>
          <button class="btn btn-lime" id="btn-space-next">
            ${nextLabels[status] || '다음 단계'} →
          </button>
        </div>
      </div>
    `;
  }

  _bindEvents() {
    const on = (id, fn) => {
      const el = this.rootEl.querySelector(`#${id}`);
      if (el) el.addEventListener('click', fn);
    };

    on('btn-exit-host', () => this.onExitRole());
    on('btn-mute-toggle', () => {
      this.muted = !this.muted;
      stageAudio.setMuted(this.muted);
      this.render();
    });

    on('btn-copy-link', async () => {
      const link = buildJoinUrl(this.state.roomCode);
      try {
        await navigator.clipboard.writeText(link);
        this.showToast('참가 링크가 복사되었습니다! 단톡방에 붙여넣기 하세요.');
      } catch {
        this.showToast(`링크: ${link}`);
      }
    });

    on('btn-sim-20', () => this.addVirtualPlayers(20));
    on('btn-sim-100', () => this.addVirtualPlayers(100));
    on('btn-sim-clear', () => this.clearVirtualPlayers());

    on('btn-add-team', () => {
      const inp = this.rootEl.querySelector('#new-team-input');
      if (inp) {
        const val = inp.value;
        inp.value = '';
        this.handleAddTeam(val);
      }
    });

    const newTeamInp = this.rootEl.querySelector('#new-team-input');
    if (newTeamInp) {
      newTeamInp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          const val = newTeamInp.value;
          newTeamInp.value = '';
          this.handleAddTeam(val);
        }
      });
    }

    this.rootEl.querySelectorAll('.btn-edit-team').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.editingTeamId = btn.dataset.teamId;
        this.render();
      });
    });

    this.rootEl.querySelectorAll('.btn-cancel-edit').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.editingTeamId = null;
        this.render();
      });
    });

    this.rootEl.querySelectorAll('.btn-save-team').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.teamId;
        const inp = this.rootEl.querySelector(`.edit-team-input[data-team-id="${tid}"]`);
        if (inp) this.handleSaveTeamName(tid, inp.value);
      });
    });

    this.rootEl.querySelectorAll('.btn-delete-team').forEach((btn) => {
      btn.addEventListener('click', () => this.handleDeleteTeam(btn.dataset.teamId));
    });

    this.rootEl.querySelectorAll('.cat-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.selectedCategory = tab.dataset.cat;
        this.render();
      });
    });

    this.rootEl.querySelectorAll('.game-card').forEach((card) => {
      card.addEventListener('click', async () => {
        await this.sync.patchRoom({ currentGameId: card.dataset.gameId });
      });
    });

    on('btn-space-next', () => this.advancePhase());
    on('nav-lobby', async () => {
      this._clearTimers();
      await this.sync.patchRoom({ status: 'lobby' });
    });
    on('nav-games', async () => {
      this._clearTimers();
      await this.sync.patchRoom({ status: 'select' });
    });
    on('nav-awards', () => this.goToFinalAwards());
    on('btn-go-games-from-award', async () => {
      await this.sync.patchRoom({ status: 'select' });
    });
    on('btn-reset-scores', async () => {
      const resetTeams = this.state.teams.map((t) => ({ ...t, score: 0 }));
      await this.sync.patchRoom({
        teams: resetTeams,
        status: 'lobby',
        answers: {},
        lastRoundSummary: null,
      });
      this.showToast('모든 팀 점수가 0점으로 초기화되었습니다.');
    });
  }

  _esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
