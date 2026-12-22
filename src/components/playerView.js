import { MAX_PLAYERS_PER_ROOM } from '../config/firebase-config.js';
import { getGameById } from '../data/games.js';
import { getQuestionItem } from '../data/questions.js';
import { stageAudio } from '../services/audio.js';
import { ShakeDetector } from '../services/motion.js';
import { buildRoundKey, countActivePlayers } from '../services/syncEngine.js';
import { renderHiddenPictureSvg } from '../utils/hiddenPictureSvg.js';
import { seededShuffle } from './hostView.js';

const PLAYER_ID_STORAGE_KEY = 'church_stage_player_id_v1';

function getOrCreatePlayerId() {
  try {
    let id = sessionStorage.getItem(PLAYER_ID_STORAGE_KEY);
    if (!id) {
      id = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      sessionStorage.setItem(PLAYER_ID_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }
}

export function isKakaoTalkInApp() {
  if (typeof navigator === 'undefined') return false;
  return /KAKAOTALK/i.test(navigator.userAgent || '');
}

function formatPlayerTimer(sec) {
  const s = Math.max(0, Math.ceil(sec));
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }
  return `${s}초`;
}

export class PlayerController {
  constructor(rootEl, { roomCode, sync, onExitRole, showToast }) {
    this.rootEl = rootEl;
    this.roomCode = roomCode;
    this.sync = sync;
    this.onExitRole = onExitRole;
    this.showToast = showToast;
    this.playerId = getOrCreatePlayerId();
    this.state = null;
    this.joined = false;
    this.selectedTeamId = null;
    this.typedTeamName = '';
    this.motionGranted = false;
    this.roomFullBlocked = false;

    // 라운드별 로컬 상호작용 상태
    this.activeRoundKey = null;
    this.submittedAnswer = null;
    this.orderPicked = [];
    this.shakeCount = 0;
    this.timingCursorPos = 50;
    this.timingAttempts = 0;
    this.timingBestScore = 0;
    this.reflexScore = 0;
    this.reflexLightIdx = -1;
    this.reflexDecoyIdx = -1;
    this.reflexHits = 0;
    this.pickedNumber = 50;
    this.slingCharge = 0;
    this.slingThrown = false;
    this.arkAnimalIndex = 0;
    this.speedReadStep = 0;

    // 개인전 아케이드 (#51~#55) 상태
    this.clawX = 50;
    this.clawTries = 0;
    this.clawScore = 0;
    this.clawDropping = false;
    this.clawLastPrize = '';

    this.hurdleScore = 0;
    this.hurdleCleared = 0;
    this.hurdlePos = 100;
    this.hurdleJumpUntil = 0;
    this.hurdleTrippedUntil = 0;
    this.hurdleScoredCurrent = false;

    this.moleScore = 0;
    this.moleBoard = Array(9).fill('empty');

    this.swState = 'idle'; // idle | running | stopped
    this.swStartAt = 0;
    this.swElapsed = 0;
    this.swScore = 0;

    this.memCards = [];
    this.memMatched = new Set();
    this.memFlipped = [];
    this.memLocked = false;
    this.memMoves = 0;
    this.memScore = 0;

    this._shakeDetector = new ShakeDetector({
      threshold: 14,
      cooldownMs: 140,
      onShake: () => this._onMotionOrTapPulse(),
    });
    this._animRaf = null;
    this._reflexTimer = null;
    this._countdownTick = null;
    this._syncDebounce = null;
    this._reassignedNotice = '';
    this._reconnectedDone = false;
  }

  onStateUpdate(state) {
    this.state = state;

    // 호스트가 팀을 삭제하여 본인이 다른 팀으로 재배정된 경우 자동 동기화
    const serverMe = state?.players?.[this.playerId];
    if (serverMe) {
      this.joined = true;
      this.roomFullBlocked = false;
      if (this.selectedTeamId && serverMe.teamId !== this.selectedTeamId) {
        this._reassignedNotice = `팀 구성 변경으로 '${serverMe.teamName}' 팀으로 안전하게 재배정되었습니다.`;
      }
      this.selectedTeamId = serverMe.teamId;

      // 새로고침 후 재연결 시 onDisconnect 재등록
      if (!this._reconnectedDone && serverMe.connected === false) {
        this._reconnectedDone = true;
        this.sync.registerPlayer(serverMe).catch(() => {});
      }
    } else if (!this.selectedTeamId && state?.teams?.length) {
      this.selectedTeamId = state.teams[0].id;
    }

    const activeCount = countActivePlayers(state?.players);
    if (!this.joined && activeCount >= MAX_PLAYERS_PER_ROOM) {
      this.roomFullBlocked = true;
    } else if (activeCount < MAX_PLAYERS_PER_ROOM) {
      this.roomFullBlocked = false;
    }

    const rKey =
      state?.roundKey ||
      buildRoundKey(state?.currentGameId, state?.roundIndex, state?.roundToken);

    // 새 라운드/문제 진입 감지 시 로컬 상태 초기화 (새로고침 없이 자동 전환)
    if (state && rKey !== this.activeRoundKey) {
      this._resetRoundLocalState(rKey, state.status, state.currentGameId);
    }

    if (state?.status === 'playing') {
      this._ensurePlayingInteractiveLoop(state.currentGameId);
      this._startTimerDisplayLoop();
    } else {
      this._stopPlayingInteractiveLoop();
    }

    this.render();
  }

  destroy() {
    this._stopPlayingInteractiveLoop();
  }

  _getCurrentRoundKey() {
    if (!this.state) return '';
    return (
      this.state.roundKey ||
      buildRoundKey(this.state.currentGameId, this.state.roundIndex, this.state.roundToken)
    );
  }

  _resetRoundLocalState(rKey, status, gameId) {
    this.activeRoundKey = rKey;
    this.submittedAnswer = null;
    this.orderPicked = [];
    this.shakeCount = 0;
    this.timingCursorPos = 10;
    this.timingAttempts = 0;
    this.timingBestScore = 0;
    this.reflexScore = 0;
    this.reflexHits = 0;
    this.reflexLightIdx = -1;
    this.reflexDecoyIdx = -1;
    this.pickedNumber = 50;
    this.slingCharge = 0;
    this.slingThrown = false;
    this.arkAnimalIndex = 0;
    this.speedReadStep = 0;

    this.clawX = 50;
    this.clawTries = 0;
    this.clawScore = 0;
    this.clawDropping = false;
    this.clawLastPrize = '';

    this.hurdleScore = 0;
    this.hurdleCleared = 0;
    this.hurdlePos = 100;
    this.hurdleJumpUntil = 0;
    this.hurdleTrippedUntil = 0;
    this.hurdleScoredCurrent = false;

    this.moleScore = 0;
    this.moleBoard = Array(9).fill('empty');

    this.swState = 'idle';
    this.swStartAt = 0;
    this.swElapsed = 0;
    this.swScore = 0;

    const icons = ['🦁', '🚀', '🍕', '🎸', '🏆', '🌈'];
    this.memCards = seededShuffle([...icons, ...icons], Date.now() % 997);
    this.memMatched = new Set();
    this.memFlipped = [];
    this.memLocked = false;
    this.memMoves = 0;
    this.memScore = 0;

    this._stopPlayingInteractiveLoop();
    if (status === 'playing') {
      this._ensurePlayingInteractiveLoop(gameId);
      this._startTimerDisplayLoop();
    }
  }

  _startTimerDisplayLoop() {
    if (this._countdownTick) return;
    this._countdownTick = setInterval(() => {
      if (!this.state || this.state.status !== 'playing') {
        clearInterval(this._countdownTick);
        this._countdownTick = null;
        return;
      }
      const el = this.rootEl.querySelector('#player-timer-sec');
      if (el && this.state.roundEndTime) {
        const rem = Math.max(0, Math.ceil((this.state.roundEndTime - this.sync.getServerNow()) / 1000));
        el.textContent = formatPlayerTimer(rem);
      }
    }, 300);
  }

  _ensurePlayingInteractiveLoop(gameId) {
    const game = getGameById(gameId);
    if (['shake', 'shake-target', 'charge-throw'].includes(game.inputType)) {
      this._shakeDetector.start();
    }

    if (game.inputType === 'timing' && !this._animRaf) {
      const start = performance.now();
      const step = (now) => {
        if (!this.state || this.state.status !== 'playing') return;
        const t = ((now - start) / 1000) * 2.4;
        this.timingCursorPos = 50 + Math.sin(t) * 46;
        const cursorEl = this.rootEl.querySelector('#player-timing-cursor');
        if (cursorEl) cursorEl.style.left = `${this.timingCursorPos}%`;
        this._animRaf = requestAnimationFrame(step);
      };
      this._animRaf = requestAnimationFrame(step);
    }

    if (game.inputType === 'reflex' && !this._reflexTimer) {
      const spawn = () => {
        this.reflexLightIdx = Math.floor(Math.random() * 9);
        let decoy = Math.floor(Math.random() * 9);
        if (decoy === this.reflexLightIdx) decoy = (decoy + 1) % 9;
        this.reflexDecoyIdx = Math.random() < 0.7 ? decoy : -1;
        this._renderReflexCellsOnly();
      };
      spawn();
      this._reflexTimer = setInterval(spawn, 1150);
    }

    if (game.inputType === 'claw-machine' && !this._animRaf) {
      const start = performance.now();
      const step = (now) => {
        if (!this.state || this.state.status !== 'playing') return;
        if (!this.clawDropping) {
          const t = ((now - start) / 1000) * 1.9;
          this.clawX = 50 + Math.sin(t) * 42;
          const clawEl = this.rootEl.querySelector('#claw-head');
          if (clawEl) clawEl.style.left = `${this.clawX}%`;
        }
        this._animRaf = requestAnimationFrame(step);
      };
      this._animRaf = requestAnimationFrame(step);
    }

    if (game.inputType === 'hurdle-run' && !this._animRaf) {
      let lastTs = performance.now();
      const step = (now) => {
        if (!this.state || this.state.status !== 'playing') return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        const tripped = now < this.hurdleTrippedUntil;
        const speed = tripped ? 18 : 58 + Math.min(28, this.hurdleCleared * 3);
        this.hurdlePos -= speed * dt;

        const isJumping = now < this.hurdleJumpUntil;
        if (this.hurdlePos <= 24 && this.hurdlePos >= 14 && !this.hurdleScoredCurrent) {
          if (isJumping) {
            this.hurdleScoredCurrent = true;
            this.hurdleCleared += 1;
            this.hurdleScore += 25;
            stageAudio.playSuccess();
            const scEl = this.rootEl.querySelector('#hurdle-score-badge');
            if (scEl) scEl.textContent = `넘은 허들 ${this.hurdleCleared}개 · ${this.hurdleScore}점`;
            this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
              teamId: this.selectedTeamId,
              count: this.hurdleCleared,
              points: this.hurdleScore,
              isCorrect: true,
            });
          } else if (this.hurdlePos <= 18) {
            this.hurdleScoredCurrent = true;
            this.hurdleTrippedUntil = now + 450;
            stageAudio.playWrong();
          }
        }
        if (this.hurdlePos < -8) {
          this.hurdlePos = 104;
          this.hurdleScoredCurrent = false;
        }

        const runnerEl = this.rootEl.querySelector('#hurdle-runner');
        const gateEl = this.rootEl.querySelector('#hurdle-gate');
        if (runnerEl) {
          runnerEl.style.bottom = isJumping ? '66px' : '12px';
          runnerEl.textContent = tripped ? '😵' : '🏃‍♂️';
        }
        if (gateEl) gateEl.style.left = `${this.hurdlePos}%`;
        this._animRaf = requestAnimationFrame(step);
      };
      this._animRaf = requestAnimationFrame(step);
    }

    if (game.inputType === 'whack-mole' && !this._reflexTimer) {
      const spawnMoles = () => {
        const next = Array(9).fill('empty');
        const slots = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        const pick = () => slots.splice(Math.floor(Math.random() * slots.length), 1)[0];
        next[pick()] = Math.random() < 0.25 ? 'gold' : 'mole';
        if (Math.random() < 0.7) next[pick()] = 'mole';
        if (Math.random() < 0.65) next[pick()] = 'bomb';
        this.moleBoard = next;
        this._renderMoleCellsOnly();
      };
      spawnMoles();
      this._reflexTimer = setInterval(spawnMoles, 920);
    }

    if (game.inputType === 'stopwatch' && !this._animRaf) {
      const step = () => {
        if (!this.state || this.state.status !== 'playing') return;
        if (this.swState === 'running') {
          const sec = (performance.now() - this.swStartAt) / 1000;
          const swEl = this.rootEl.querySelector('#sw-readout');
          if (swEl) {
            swEl.textContent = sec >= 2.5 ? '?.?? 초 (마음속으로 세세요!)' : `${sec.toFixed(2)} 초`;
          }
        }
        this._animRaf = requestAnimationFrame(step);
      };
      this._animRaf = requestAnimationFrame(step);
    }
  }

  _stopPlayingInteractiveLoop() {
    this._shakeDetector.stop();
    if (this._animRaf) {
      cancelAnimationFrame(this._animRaf);
      this._animRaf = null;
    }
    if (this._reflexTimer) {
      clearInterval(this._reflexTimer);
      this._reflexTimer = null;
    }
    if (this._countdownTick) {
      clearInterval(this._countdownTick);
      this._countdownTick = null;
    }
    if (this._syncDebounce) {
      clearTimeout(this._syncDebounce);
      this._syncDebounce = null;
    }
  }

  _renderReflexCellsOnly() {
    const cells = this.rootEl.querySelectorAll('.reflex-cell');
    if (!cells.length) return;
    const isRain = this.state?.currentGameId === 'elijah-rain';
    const isBalloon = this.state?.currentGameId === 'kids-balloon-pop';
    const targetEmoji = isBalloon ? '🎈' : isRain ? '💧' : '✨';
    const decoyEmoji = isBalloon ? '💣' : isRain ? '🌵' : '🌑';
    cells.forEach((cell, idx) => {
      cell.classList.remove('is-light', 'is-decoy');
      if (idx === this.reflexLightIdx) {
        cell.classList.add('is-light');
        cell.textContent = targetEmoji;
      } else if (idx === this.reflexDecoyIdx) {
        cell.classList.add('is-decoy');
        cell.textContent = decoyEmoji;
      } else {
        cell.textContent = '·';
      }
    });
  }

  _renderMoleCellsOnly() {
    const cells = this.rootEl.querySelectorAll('.mole-cell');
    if (!cells.length) return;
    cells.forEach((cell, idx) => {
      const kind = this.moleBoard[idx] || 'empty';
      cell.classList.remove('is-light', 'is-decoy');
      if (kind === 'gold') {
        cell.classList.add('is-light');
        cell.textContent = '👑';
      } else if (kind === 'mole') {
        cell.classList.add('is-light');
        cell.textContent = '🐹';
      } else if (kind === 'bomb') {
        cell.classList.add('is-decoy');
        cell.textContent = '💣';
      } else {
        cell.textContent = '🕳️';
      }
    });
  }

  async _joinSelectedTeam(explicitTeamId = null) {
    if (!this.state) return;
    const teams = this.state.teams || [];
    let chosenTeam = teams.find((t) => t.id === (explicitTeamId || this.selectedTeamId));

    const typed = (this.typedTeamName || '').trim();
    if (!explicitTeamId && typed) {
      const matched = teams.find((t) => t.name.toLowerCase() === typed.toLowerCase());
      if (matched) {
        chosenTeam = matched;
      } else {
        this.showToast(`'${typed}' 팀이 목록에 없어 아래 팀 중 하나를 선택해 주세요.`);
        return;
      }
    }

    if (!chosenTeam) {
      this.showToast('입장할 팀을 선택해 주세요.');
      return;
    }

    if (ShakeDetector.needsPermissionPrompt() && !this.motionGranted) {
      this.motionGranted = await this._shakeDetector.requestPermissionIfNeeded();
    }

    stageAudio.ensureContext();
    const res = await this.sync.registerPlayer({
      id: this.playerId,
      teamId: chosenTeam.id,
      teamName: chosenTeam.name,
      isVirtual: false,
      joinedAt: Date.now(),
    });

    if (res && !res.ok && res.reason === 'ROOM_FULL') {
      this.roomFullBlocked = true;
      this.showToast(`죄송합니다! 현재 방 정원(${MAX_PLAYERS_PER_ROOM}명)이 모두 찼습니다.`);
      this.render();
      return;
    }

    this.selectedTeamId = chosenTeam.id;
    this.joined = true;
    this.roomFullBlocked = false;
    this.showToast(`${chosenTeam.name}으로 입장했습니다!`);
    this.render();
  }

  _onMotionOrTapPulse() {
    if (!this.state || this.state.status !== 'playing') return;
    const game = getGameById(this.state.currentGameId);

    if (game.inputType === 'charge-throw') {
      if (this.slingThrown) return;
      this.slingCharge = Math.min(100, this.slingCharge + 10);
      stageAudio.playTap();
      const bar = this.rootEl.querySelector('#sling-charge-bar');
      const txt = this.rootEl.querySelector('#sling-charge-txt');
      if (bar) bar.style.width = `${this.slingCharge}%`;
      if (txt) txt.textContent = `${this.slingCharge}% 충전됨`;
      return;
    }

    this.shakeCount += 1;
    if (game.id === 'ring-the-bell') stageAudio.playBell();
    else stageAudio.playTap();

    const cntEl = this.rootEl.querySelector('#player-shake-count');
    if (cntEl) cntEl.textContent = `${this.shakeCount}`;

    if (game.inputType === 'tap-rush') {
      const items =
        game.id === 'bread-fish-share'
          ? ['🥖 보리떡 나눔!', '🐟 물고기 나눔!', '🧺 가득 찬 바구니!', '🙌 모두 배불리!']
          : ['🦁🦁 사자 쌍', '🐘🐘 코끼리 쌍', '🕊️🕊️ 비둘기 쌍', '🐑🐑 양 쌍', '🦒🦒 기린 쌍'];
      this.arkAnimalIndex = (this.arkAnimalIndex + 1) % items.length;
      const animalEl = this.rootEl.querySelector('#ark-animal-label');
      if (animalEl) animalEl.textContent = items[this.arkAnimalIndex];
    }

    if (!this._syncDebounce) {
      this._syncDebounce = setTimeout(async () => {
        this._syncDebounce = null;
        if (!this.state || this.state.status !== 'playing') return;
        const pts =
          game.id === 'ring-the-bell'
            ? this.shakeCount
            : Math.min(130, this.shakeCount * 2);
        await this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
          teamId: this.selectedTeamId,
          count: this.shakeCount,
          points: pts,
          isCorrect: true,
        });
      }, 250);
    }
  }

  async _submitSimpleChoice(choiceIdx, isCorrect) {
    if (!this.state || this.state.status !== 'playing' || this.submittedAnswer !== null) return;
    const game = getGameById(this.state.currentGameId);
    const totalMs = game.durationSec * 1000;
    const remMs = Math.max(0, (this.state.roundEndTime || this.sync.getServerNow()) - this.sync.getServerNow());
    const speedBonus = Math.round((remMs / totalMs) * 30);
    const points = isCorrect ? 70 + speedBonus : 0;

    this.submittedAnswer = choiceIdx;
    stageAudio.playTap();
    await this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
      teamId: this.selectedTeamId,
      choice: choiceIdx,
      isCorrect,
      points,
    });
    this.render();
  }

  render() {
    const kakaoBanner = isKakaoTalkInApp()
      ? `
        <div class="kakao-banner">
          <strong>⚠️ 카카오톡 인앱 브라우저 감지됨</strong>
          <p>
            카카오톡 내부 화면에서는 흔들기 센서와 실시간 연결이 끊길 수 있습니다.
            <strong>외부 브라우저(Chrome / Safari)</strong>로 열어 참여해 주세요!
          </p>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <a class="btn btn-gold btn-sm" href="kakaotalk://web/openExternal?url=${encodeURIComponent(window.location.href)}">
              외부 브라우저로 열기
            </a>
            <span style="font-size:0.78rem; color:#fde68a; align-self:center;">
              (아이폰: 우측 하단 ⋮ → Safari로 열기)
            </span>
          </div>
        </div>
      `
      : '';

    if (!this.state) {
      this.rootEl.innerHTML = `
        <div class="player-shell">
          ${kakaoBanner}
          <div class="neon-card player-main-card" style="justify-content:center; text-align:center;">
            <h2>방 코드 [${this._esc(this.roomCode)}] 연결 중...</h2>
            <p style="color:var(--text-dim);">예배당 스크린이 먼저 열려 있는지 확인해주세요.</p>
            <button class="btn btn-ghost" id="btn-player-exit">처음으로 돌아가기</button>
          </div>
        </div>
      `;
      this.rootEl.querySelector('#btn-player-exit')?.addEventListener('click', () => this.onExitRole());
      return;
    }

    const teams = this.state.teams || [];
    const myTeam = teams.find((t) => t.id === this.selectedTeamId) || teams[0];
    const activeCount = countActivePlayers(this.state.players);

    // 미입장 상태
    if (!this.joined) {
      if (this.roomFullBlocked) {
        this.rootEl.innerHTML = `
          <div class="player-shell">
            ${kakaoBanner}
            <header class="neon-card player-topbar">
              <span class="badge coral">정원 마감 (${activeCount}/${MAX_PLAYERS_PER_ROOM}명)</span>
              <button class="btn btn-ghost btn-sm" id="btn-player-exit">처음으로</button>
            </header>
            <main class="neon-card purple-border player-main-card" style="justify-content:center; text-align:center;">
              <div style="font-size:3.2rem;">🏟️</div>
              <h2 style="margin:0; color:var(--neon-coral);">현재 방 정원(100명)이 가득 찼습니다!</h2>
              <p style="color:var(--text-muted); margin:0;">
                안정적인 실시간 동기화를 위해 한 방당 최대 ${MAX_PLAYERS_PER_ROOM}명까지 입장할 수 있습니다.
                다른 성도님과 함께 화면을 보시거나 다음 방에 참여해 주세요.
              </p>
              <button class="btn btn-ghost" id="btn-retry-join">빈자리 다시 확인하기</button>
            </main>
          </div>
        `;
        this.rootEl.querySelector('#btn-player-exit')?.addEventListener('click', () => this.onExitRole());
        this.rootEl.querySelector('#btn-retry-join')?.addEventListener('click', () => {
          this.roomFullBlocked = countActivePlayers(this.state?.players) >= MAX_PLAYERS_PER_ROOM;
          this.render();
        });
        return;
      }

      this.rootEl.innerHTML = `
        <div class="player-shell">
          ${kakaoBanner}
          <header class="neon-card player-topbar">
            <span class="badge purple">방 코드 ${this.state.roomCode}</span>
            <span class="badge lime">접속 ${activeCount}/${MAX_PLAYERS_PER_ROOM}명</span>
            <button class="btn btn-ghost btn-sm" id="btn-player-exit">처음으로</button>
          </header>

          <main class="neon-card purple-border player-main-card">
            <div>
              <span class="badge lime">개인정보 수집 없음</span>
              <h1 style="margin:10px 0 6px; font-size:1.6rem;">어느 팀으로 입장할까요?</h1>
              <p style="margin:0; font-size:0.9rem; color:var(--text-dim);">
                성함이나 연락처를 입력하지 않고 <strong>팀 이름만</strong> 선택해 바로 참여합니다.
              </p>
            </div>

            <div class="team-pick-grid">
              ${teams
                .map(
                  (t) => `
                  <button class="team-pick-btn ${this.selectedTeamId === t.id ? 'active' : ''}" data-pick-team="${t.id}">
                    <span class="team-dot" style="width:16px; height:16px; background:${t.color}; box-shadow:0 0 12px ${t.color};"></span>
                    <span>${this._esc(t.name)}</span>
                  </button>
                `
                )
                .join('')}
            </div>

            <div style="display:flex; flex-direction:column; gap:8px; margin-top:4px;">
              <label style="font-size:0.84rem; color:var(--text-muted);">또는 팀 이름 직접 입력</label>
              <input id="input-team-name-direct" class="input-field" type="text" placeholder="예: 믿음팀" value="${this._esc(this.typedTeamName)}" />
            </div>

            <button class="btn btn-lime btn-lg" id="btn-join-now" style="margin-top:auto;">
              🚀 이 팀으로 바로 입장하기
            </button>
          </main>
        </div>
      `;

      this.rootEl.querySelector('#btn-player-exit')?.addEventListener('click', () => this.onExitRole());
      this.rootEl.querySelectorAll('[data-pick-team]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.selectedTeamId = btn.dataset.pickTeam;
          this.typedTeamName = '';
          this.render();
        });
      });
      const directInp = this.rootEl.querySelector('#input-team-name-direct');
      if (directInp) {
        directInp.addEventListener('input', (e) => {
          this.typedTeamName = e.target.value;
        });
      }
      this.rootEl.querySelector('#btn-join-now')?.addEventListener('click', () => this._joinSelectedTeam());
      return;
    }

    // 입장 완료 상태
    const { status, currentGameId, roundIndex } = this.state;
    const game = getGameById(currentGameId);
    const remSec =
      status === 'playing' && this.state.roundEndTime
        ? Math.max(0, Math.ceil((this.state.roundEndTime - this.sync.getServerNow()) / 1000))
        : null;

    let mainHtml = '';
    if (status === 'lobby' || status === 'select') {
      mainHtml = `
        <div style="text-align:center; margin:auto 0; display:flex; flex-direction:column; gap:14px;">
          <div style="font-size:3.2rem;">🙌</div>
          <h2 style="margin:0; font-size:1.5rem;">${this._esc(myTeam?.name || '팀')} 입장 완료!</h2>
          <p style="margin:0; color:var(--text-muted);">
            예배당 스크린에서 진행자가 게임을 시작하면 자동으로 화면이 전환됩니다.
          </p>
          <div class="badge purple" style="align-self:center;">선택된 게임: ${game.icon} ${game.shortTitle}</div>
        </div>
      `;
    } else if (status === 'countdown') {
      mainHtml = `
        <div style="text-align:center; margin:auto 0; display:flex; flex-direction:column; gap:12px;">
          <span class="badge lime" style="align-self:center;">${game.icon} ${game.title}</span>
          <div class="countdown-number" style="font-size:5.5rem;">${this.state.countdownValue || 3}</div>
          <p style="margin:0; color:var(--text-muted);">${game.guide}</p>
        </div>
      `;
    } else if (status === 'playing') {
      mainHtml = this._renderPlayingControls(game, roundIndex);
    } else if (status === 'result') {
      mainHtml = this._renderPlayerRoundResult(myTeam);
    } else if (status === 'podium') {
      mainHtml = this._renderPlayerAwards(myTeam);
    }

    this.rootEl.innerHTML = `
      <div class="player-shell">
        ${kakaoBanner}
        ${
          this._reassignedNotice
            ? `<div class="badge gold" style="padding:10px 14px; border-radius:12px;">🔔 ${this._esc(this._reassignedNotice)}</div>`
            : ''
        }
        <header class="neon-card player-topbar">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="team-dot" style="background:${myTeam?.color || '#a855f7'};"></span>
            <strong>${this._esc(myTeam?.name || '')}</strong>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            ${remSec !== null ? `<span class="badge coral" id="player-timer-sec">${formatPlayerTimer(remSec)}</span>` : ''}
            <span class="badge gold">${myTeam?.score || 0}점</span>
            <button class="btn btn-ghost btn-sm" id="btn-change-team">팀 변경</button>
          </div>
        </header>

        <main class="neon-card purple-border player-main-card">
          ${mainHtml}
        </main>
      </div>
    `;

    this._bindPlayingEvents(game, roundIndex);
    this.rootEl.querySelector('#btn-change-team')?.addEventListener('click', () => {
      this.joined = false;
      this.render();
    });
  }

  _difficultyBadge(q) {
    if (!q || !q.difficulty) return '';
    const color = q.difficulty === '상' ? 'coral' : q.difficulty === '중' ? 'gold' : 'lime';
    return `<span class="badge ${color}">난이도 ${q.difficulty}</span>`;
  }

  _renderPlayingControls(game, roundIndex) {
    const q = getQuestionItem(game.id, roundIndex);

    if (game.inputType === 'rps') {
      const done = this.submittedAnswer !== null;
      const hands = [
        { val: '가위', icon: '✌️' },
        { val: '바위', icon: '✊' },
        { val: '보', icon: '✋' },
      ];
      return `
        <div style="text-align:center;">
          <span class="badge lime">${game.icon} ${game.shortTitle} (${roundIndex + 1}/${game.totalItems})</span>
          <h2 style="margin:10px 0 4px;">${done ? `선택 완료: ${this.submittedAnswer}!` : '무대를 이겨라! 패를 고르세요'}</h2>
          <p style="margin:0; font-size:0.86rem; color:var(--text-dim);">승 100점 · 무승부 50점 · 참여 10점</p>
        </div>
        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin:auto 0;">
          ${hands
            .map(
              (h) => `
              <button class="team-pick-btn ${this.submittedAnswer === h.val ? 'active' : ''}" data-rps-hand="${h.val}" ${done ? 'disabled' : ''} style="min-height:138px; font-size:1.15rem;">
                <span style="font-size:3rem;">${h.icon}</span>
                <span>${h.val}</span>
              </button>
            `
            )
            .join('')}
        </div>
      `;
    }

    if (game.inputType === 'hidden-object' && q) {
      const done = this.submittedAnswer !== null;
      return `
        <div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <span class="badge gold">🔍 찾을 그림: ${q.targetName} (${q.targetEmoji})</span>
            ${this._difficultyBadge(q)}
          </div>
          <p style="margin:8px 0 0; font-size:0.9rem; color:var(--text-muted);">
            ${done ? `선택 완료: ${this.submittedAnswer}번 구역! 스크린에서 정답을 확인하세요.` : '아래 그림에서 숨어있는 구역(1~9번)을 직접 터치하세요! (1회 선택)'}
          </p>
        </div>

        <div style="position:relative; width:100%; border-radius:16px; overflow:hidden;">
          ${renderHiddenPictureSvg(q.sceneId, { showGridNumbers: true })}
          <div style="position:absolute; inset:0; display:grid; grid-template-columns:repeat(3, 1fr); grid-template-rows:repeat(3, 1fr);">
            ${Array.from({ length: 9 })
              .map((_, i) => {
                const cellNum = i + 1;
                const isSel = this.submittedAnswer === cellNum;
                return `<button data-hp-cell="${cellNum}" ${done ? 'disabled' : ''} aria-label="${cellNum}번 구역" style="border:1px solid rgba(255,255,255,0.12); background:${
                  isSel ? 'rgba(163,230,53,0.28)' : 'transparent'
                }; cursor:pointer;"></button>`;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    if (['choice', 'emoji-choice', 'clue-choice', 'visual-pun', 'infographic', 'telepathy'].includes(game.inputType) && q) {
      const done = this.submittedAnswer !== null;
      return `
        <div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <span class="badge purple">${game.icon} ${game.shortTitle} (${roundIndex + 1}/${game.totalItems})</span>
            ${this._difficultyBadge(q)}
          </div>
          <h2 style="margin:10px 0 4px; font-size:1.15rem;">${done ? '제출 완료! 스크린을 확인하세요' : game.inputType === 'telepathy' ? q.prompt : game.guide}</h2>
          ${q.emojis ? `<div style="font-size:2.3rem; text-align:center; padding:8px 0;">${q.emojis}</div>` : ''}
        </div>
        <div class="choice-stack">
          ${q.options
            .map(
              (opt, idx) => `
              <button class="choice-btn ${this.submittedAnswer === idx ? 'selected' : ''}" data-choice-idx="${idx}" ${done ? 'disabled' : ''}>
                <span class="badge purple">${idx + 1}</span>
                <span>${this._esc(opt)}</span>
              </button>
            `
            )
            .join('')}
        </div>
      `;
    }

    if (game.inputType === 'speed-read' && q) {
      const done = this.submittedAnswer !== null;
      const chunks = q.chunks || [];
      return `
        <div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <span class="badge lime">${game.icon} ${game.shortTitle} (${roundIndex + 1}/${game.totalItems})</span>
            ${this._difficultyBadge(q)}
          </div>
          <h2 style="margin:10px 0 4px; font-size:1.25rem; color:var(--neon-lime);">${this._esc(q.prompt)}</h2>
          <p style="margin:0; font-size:0.86rem; color:var(--text-dim);">
            ${done ? '🎉 낭독 완료! 팀 점수가 반영되었습니다.' : '큰 소리로 읽으면서 아래 단어를 순서대로 빠르게 터치하세요!'}
          </p>
        </div>
        <div class="choice-stack">
          ${chunks
            .map((chunk, idx) => {
              const passed = idx < this.speedReadStep;
              const isNext = !done && idx === this.speedReadStep;
              return `
                <button class="choice-btn ${passed ? 'correct' : isNext ? 'selected' : ''}" data-speed-idx="${idx}" ${done || !isNext ? 'disabled' : ''}>
                  <span class="badge ${passed ? 'lime' : isNext ? 'gold' : 'purple'}">${passed ? '✓' : idx + 1}</span>
                  <span style="font-size:1.25rem;">${this._esc(chunk)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    }

    if (game.inputType === 'ox' && q) {
      const done = this.submittedAnswer !== null;
      return `
        <div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <span class="badge lime">${game.icon} ${game.shortTitle} (${roundIndex + 1}/${game.totalItems})</span>
            ${this._difficultyBadge(q)}
          </div>
          <h2 style="margin:10px 0 4px; font-size:1.18rem;">${done ? `선택 완료: ${this.submittedAnswer}` : q.prompt}</h2>
        </div>
        <div class="ox-grid">
          <button class="ox-btn o-btn ${this.submittedAnswer === 'O' ? 'selected' : ''}" data-ox="O" ${done ? 'disabled' : ''}>
            <span>O</span>
            <span style="font-size:1rem;">맞다</span>
          </button>
          <button class="ox-btn x-btn ${this.submittedAnswer === 'X' ? 'selected' : ''}" data-ox="X" ${done ? 'disabled' : ''}>
            <span>X</span>
            <span style="font-size:1rem;">아니다</span>
          </button>
        </div>
      `;
    }

    if (game.inputType === 'order' && q) {
      const shuffled = seededShuffle(q.books, this.state.roundToken);
      const done = this.submittedAnswer !== null;
      return `
        <div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <span class="badge purple">📚 순서대로 1→2→3→4 터치 (${roundIndex + 1}/${game.totalItems})</span>
            ${this._difficultyBadge(q)}
          </div>
          <p style="margin:8px 0 0; color:var(--text-muted); font-size:0.95rem;">${q.prompt}</p>
        </div>
        <div class="choice-stack">
          ${shuffled
            .map((book) => {
              const pickedOrder = this.orderPicked.indexOf(book);
              return `
                <button class="choice-btn ${pickedOrder >= 0 ? 'selected' : ''}" data-order-book="${this._esc(book)}" ${done ? 'disabled' : ''}>
                  <span class="badge ${pickedOrder >= 0 ? 'lime' : 'purple'}">${pickedOrder >= 0 ? `${pickedOrder + 1}번` : '선택'}</span>
                  <span>${this._esc(book)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
        ${
          !done && this.orderPicked.length > 0
            ? `<button class="btn btn-ghost btn-sm" id="btn-order-reset">순서 다시 고르기</button>`
            : ''
        }
        ${done ? `<div class="badge lime" style="align-self:center;">제출 완료! (${this.orderPicked.join(' → ')})</div>` : ''}
      `;
    }

    if (['shake', 'shake-target', 'tap-rush'].includes(game.inputType)) {
      const isRush = game.inputType === 'tap-rush';
      const isBell = game.id === 'ring-the-bell';
      const isBread = game.id === 'bread-fish-share';
      const isRocket = game.id === 'kids-hero-shake';
      return `
        <div style="text-align:center;">
          <span class="badge lime">${game.icon} ${game.shortTitle}</span>
          <h2 style="margin:10px 0 4px; font-size:1.2rem;">
            ${isRocket ? '로켓이 날아가도록 폰을 신나게 흔들거나 버튼을 누르세요!' : isBread ? '떡과 물고기 버튼을 빠르게 연타하세요!' : isRush ? '동물 쌍 버튼을 빠르게 연타하세요!' : isBell ? '목표 30회에 맞춰 흔들고 멈추세요!' : '폰을 흔들거나 중앙 버튼을 연타하세요!'}
          </h2>
          <div style="font-size:2.4rem; font-weight:900; color:var(--neon-lime); margin-top:6px;">
            <span id="player-shake-count">${this.shakeCount}</span>${isBell ? ' / 30회' : '회'}
          </div>
          ${isRush ? `<div id="ark-animal-label" class="badge gold" style="margin-top:6px;">${isBread ? '🥖 보리떡 나눔!' : '🦁🦁 사자 쌍 탑승!'}</div>` : ''}
        </div>

        <button class="big-action-circle" id="btn-tap-pulse">
          <span style="font-size:2.6rem;">${game.icon}</span>
          <span>${isRush ? '빠르게 터치!' : '흔들기 / 터치!'}</span>
        </button>

        <p style="text-align:center; margin:0; font-size:0.82rem; color:var(--text-dim);">
          가속도 센서 미지원 기기나 어르신도 위 큰 버튼을 눌러 똑같이 참여할 수 있습니다.
        </p>
      `;
    }

    if (game.inputType === 'timing') {
      const isClap = game.id === 'pentecost-wind';
      return `
        <div style="text-align:center;">
          <span class="badge lime">${game.icon} ${game.shortTitle}</span>
          <h2 style="margin:10px 0 4px;">${isClap ? '노란 박자 표시가 초록 구역에 올 때 박수 터치!' : '노란 파도 표시가 초록 구역에 올 때 터치!'}</h2>
          <div class="badge gold">내 최고 명중: ${this.timingBestScore}점 (${this.timingAttempts}/3회)</div>
        </div>

        <div style="margin:24px 0;">
          <div class="timing-track">
            <div class="timing-sweetspot"></div>
            <div class="timing-cursor" id="player-timing-cursor" style="left:${this.timingCursorPos}%;"></div>
          </div>
        </div>

        <button class="btn btn-lime btn-lg" id="btn-timing-hit" ${this.timingAttempts >= 3 ? 'disabled' : ''}>
          ${this.timingAttempts >= 3 ? '도전 완료!' : isClap ? '👏 지금 박수 터치!' : '🌊 지금 잠재우기 터치!'}
        </button>
      `;
    }

    if (game.inputType === 'reflex') {
      const isRain = game.id === 'elijah-rain';
      const isBalloon = game.id === 'kids-balloon-pop';
      return `
        <div style="text-align:center;">
          <span class="badge gold">${isBalloon ? '🎈 풍선(🎈)만 터뜨리세요!' : isRain ? '💧 빗방울(💧)만 터치하세요!' : '✨ 빛(✨)만 터치하세요!'}</span>
          <p style="margin:6px 0 0; font-size:0.9rem; color:var(--text-dim);">${isBalloon ? '폭탄(💣)을 누르면 감점됩니다.' : isRain ? '가시(🌵)를 누르면 감점됩니다.' : '어둠(🌑)을 누르면 감점됩니다.'}</p>
          <div class="badge lime" id="player-reflex-score" style="margin-top:8px;">내 점수: ${this.reflexScore}점</div>
        </div>

        <div class="reflex-grid">
          ${Array.from({ length: 9 })
            .map((_, idx) => `<button class="reflex-cell" data-reflex-idx="${idx}">·</button>`)
            .join('')}
        </div>
      `;
    }

    if (game.inputType === 'claw-machine') {
      const prizes = [
        { emoji: '🥾', name: '신발', pts: 15 },
        { emoji: '🐰', name: '토끼', pts: 80 },
        { emoji: '🎁', name: '미스터리', pts: 120 },
        { emoji: '🦖', name: '공룡', pts: 90 },
        { emoji: '🧸', name: '곰인형', pts: 100 },
      ];
      const done = this.clawTries >= 3;
      return `
        <div style="text-align:center;">
          <span class="badge coral">🧸 개인전 인형뽑기 (${this.clawTries}/3회)</span>
          <div class="badge lime" style="margin-top:6px;">내 누적 점수: ${this.clawScore}점</div>
          ${this.clawLastPrize ? `<div style="margin-top:6px; font-weight:800; color:var(--neon-gold);">${this._esc(this.clawLastPrize)}</div>` : ''}
        </div>

        <div style="position:relative; height:165px; border-radius:16px; background:rgba(9,7,20,0.9); border:2px solid var(--neon-purple); overflow:hidden;">
          <div style="position:absolute; top:10px; left:0; right:0; height:3px; background:rgba(255,255,255,0.2);"></div>
          <div id="claw-head" style="position:absolute; top:10px; left:${this.clawX}%; transform:translateX(-50%); transition:top 0.25s ease; text-align:center;">
            <div style="width:4px; height:${this.clawDropping ? 76 : 24}px; background:var(--neon-lime); margin:0 auto; transition:height 0.2s ease;"></div>
            <div style="font-size:1.7rem; line-height:1;">🦾</div>
          </div>
          <div style="position:absolute; bottom:10px; left:8px; right:8px; display:grid; grid-template-columns:repeat(5, 1fr); text-align:center; gap:4px;">
            ${prizes
              .map(
                (p) => `
                <div style="padding:6px 2px; border-radius:10px; background:rgba(255,255,255,0.06);">
                  <div style="font-size:1.65rem;">${p.emoji}</div>
                  <div style="font-size:0.7rem; color:var(--neon-gold); font-weight:800;">${p.pts}점</div>
                </div>
              `
              )
              .join('')}
          </div>
        </div>

        <button class="btn btn-coral btn-lg" id="btn-claw-drop" ${done || this.clawDropping ? 'disabled' : ''}>
          ${done ? `3회 뽑기 완료! (${this.clawScore}점)` : '🕹️ 지금 집게 내리기!'}
        </button>
      `;
    }

    if (game.inputType === 'hurdle-run') {
      return `
        <div style="text-align:center;">
          <span class="badge coral">🏃‍♂️ 개인전 허들 달리기</span>
          <div id="hurdle-score-badge" class="badge lime" style="margin-top:6px;">넘은 허들 ${this.hurdleCleared}개 · ${this.hurdleScore}점</div>
        </div>

        <div style="position:relative; height:150px; border-radius:16px; background:linear-gradient(180deg, rgba(168,85,247,0.18), rgba(9,7,20,0.95)); border:2px solid var(--neon-lime); overflow:hidden;">
          <div style="position:absolute; bottom:12px; left:0; right:0; height:3px; background:rgba(255,255,255,0.28);"></div>
          <div id="hurdle-runner" style="position:absolute; left:18%; bottom:12px; font-size:2.4rem; transition:bottom 0.14s ease;">🏃‍♂️</div>
          <div id="hurdle-gate" style="position:absolute; left:${this.hurdlePos}%; bottom:12px; font-size:2.1rem; transform:translateX(-50%);">🚧</div>
        </div>

        <button class="btn btn-lime btn-lg" id="btn-hurdle-jump" style="min-height:82px; font-size:1.3rem;">
          🦘 점프! (허들 뛰어넘기)
        </button>
      `;
    }

    if (game.inputType === 'whack-mole') {
      return `
        <div style="text-align:center;">
          <span class="badge coral">🐹 개인전 두더지 잡기!</span>
          <p style="margin:6px 0 0; font-size:0.86rem; color:var(--text-dim);">🐹 +15점 · 👑 +35점 · 💣 -20점</p>
          <div class="badge lime" id="player-mole-score" style="margin-top:6px;">내 점수: ${this.moleScore}점</div>
        </div>
        <div class="reflex-grid">
          ${Array.from({ length: 9 })
            .map((_, idx) => `<button class="reflex-cell mole-cell" data-mole-idx="${idx}">🕳️</button>`)
            .join('')}
        </div>
      `;
    }

    if (game.inputType === 'stopwatch') {
      return `
        <div style="text-align:center;">
          <span class="badge coral">⏱️ 개인전: 7.77초 딱 맞추기!</span>
          <p style="margin:6px 0 0; font-size:0.88rem; color:var(--text-dim);">2.5초 후 숫자가 가려집니다. 마음속으로 세어 7.77초에 멈추세요!</p>
        </div>

        <div id="sw-readout" style="text-align:center; padding:26px 14px; border-radius:18px; background:rgba(9,7,20,0.88); border:2px solid var(--neon-gold); font-size:2rem; font-weight:900; color:var(--neon-lime);">
          ${
            this.swState === 'idle'
              ? '0.00 초 (대기 중)'
              : this.swState === 'stopped'
              ? `${this.swElapsed.toFixed(2)} 초 (${this.swScore}점!)`
              : '진행 중...'
          }
        </div>

        ${
          this.swState === 'idle'
            ? `<button class="btn btn-lime btn-lg" id="btn-sw-start">▶️ 스톱워치 시작!</button>`
            : this.swState === 'running'
            ? `<button class="btn btn-coral btn-lg" id="btn-sw-stop" style="min-height:86px; font-size:1.35rem;">⏹️ 7.77초 멈춤!</button>`
            : `<div class="badge gold" style="align-self:center; font-size:1rem;">목표 7.77초 · 오차 ${Math.abs(this.swElapsed - 7.77).toFixed(2)}초 · ${this.swScore}점 등록 완료!</div>`
        }
      `;
    }

    if (game.inputType === 'memory-match') {
      const done = this.memMatched.size >= 6;
      return `
        <div style="text-align:center;">
          <span class="badge coral">🃏 개인전 카드 짝 맞추기 (${this.memMatched.size}/6쌍)</span>
          <div class="badge lime" style="margin-top:6px;">내 점수: ${this.memScore}점 (${this.memMoves}회 시도)</div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px;">
          ${this.memCards
            .map((icon, idx) => {
              const isOpen = this.memMatched.has(icon) || this.memFlipped.includes(idx);
              return `
                <button class="reflex-cell" data-mem-idx="${idx}" ${done || isOpen ? 'disabled' : ''} style="font-size:1.85rem; ${
                this.memMatched.has(icon)
                  ? 'border-color:var(--neon-lime); background:rgba(163,230,53,0.22);'
                  : isOpen
                  ? 'border-color:var(--neon-gold); background:rgba(251,191,36,0.2);'
                  : ''
              }">
                  ${isOpen ? icon : '❓'}
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    }

    if (game.inputType === 'number-pick' && q) {
      const done = this.submittedAnswer !== null;
      return `
        <div style="text-align:center;">
          <span class="badge coral">🤝 우리 팀 평균 맞추기</span>
          <h2 style="margin:10px 0 6px; font-size:1.18rem;">목표 숫자: <span style="color:var(--neon-gold);">${q.targetNumber}</span></h2>
          <p style="margin:0; font-size:0.88rem; color:var(--text-dim);">팀원들과 평균이 ${q.targetNumber}에 가까워지도록 숫자를 선택하세요.</p>
        </div>

        <div style="text-align:center; font-size:3.5rem; font-weight:900; color:var(--neon-lime);" id="picked-num-val">
          ${this.pickedNumber}
        </div>

        <input id="range-num-pick" type="range" min="1" max="100" value="${this.pickedNumber}" ${done ? 'disabled' : ''} style="width:100%; accent-color:var(--neon-lime);" />

        <div style="display:flex; justify-content:center; gap:10px;">
          <button class="btn btn-ghost btn-sm" id="btn-num-minus" ${done ? 'disabled' : ''}>-5</button>
          <button class="btn btn-ghost btn-sm" id="btn-num-plus" ${done ? 'disabled' : ''}>+5</button>
        </div>

        <button class="btn btn-primary btn-lg" id="btn-num-submit" ${done ? 'disabled' : ''}>
          ${done ? `제출 완료 (${this.pickedNumber})` : '이 숫자로 제출하기'}
        </button>
      `;
    }

    if (game.inputType === 'charge-throw') {
      return `
        <div style="text-align:center;">
          <span class="badge coral">🪨 돌팔매 챌린지</span>
          <h2 style="margin:10px 0 4px;">1) 물매 충전 → 2) 골리앗 향해 발사!</h2>
          <div id="sling-charge-txt" style="font-size:1.3rem; font-weight:800; color:var(--neon-gold);">
            ${this.slingThrown ? '🎯 발사 완료!' : `${this.slingCharge}% 충전됨`}
          </div>
        </div>

        <div class="timer-bar-wrap" style="height:22px;">
          <div class="timer-bar-fill" id="sling-charge-bar" style="width:${this.slingCharge}%; background:var(--neon-lime);"></div>
        </div>

        <div style="display:flex; flex-direction:column; gap:12px; margin-top:8px;">
          <button class="btn btn-primary btn-lg" id="btn-sling-charge" ${this.slingThrown ? 'disabled' : ''}>
            🌀 폰 흔들기 또는 눌러서 충전 (+10%)
          </button>
          <button class="btn btn-coral btn-lg" id="btn-sling-throw" ${this.slingThrown || this.slingCharge < 20 ? 'disabled' : ''}>
            🎯 골리앗 향해 발사!
          </button>
        </div>
      `;
    }

    return `<p>게임 로딩 중...</p>`;
  }

  _bindPlayingEvents(game, roundIndex) {
    if (this.state?.status !== 'playing') return;
    const q = getQuestionItem(game.id, roundIndex);

    this.rootEl.querySelectorAll('[data-choice-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.choiceIdx);
        const isCorrect = game.inputType === 'telepathy' ? true : q ? idx === q.answerIndex : false;
        this._submitSimpleChoice(idx, isCorrect);
      });
    });

    this.rootEl.querySelectorAll('[data-rps-hand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._submitSimpleChoice(btn.dataset.rpsHand, true);
      });
    });

    this.rootEl.querySelectorAll('[data-hp-cell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cell = Number(btn.dataset.hpCell);
        this._submitSimpleChoice(cell, q ? cell === q.targetCell : false);
      });
    });

    this.rootEl.querySelectorAll('[data-speed-idx]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = Number(btn.dataset.speedIdx);
        if (idx !== this.speedReadStep || this.submittedAnswer !== null) return;
        this.speedReadStep += 1;
        stageAudio.playTap();
        const totalChunks = (q?.chunks || []).length;
        if (totalChunks > 0 && this.speedReadStep >= totalChunks) {
          stageAudio.playSuccess();
          await this._submitSimpleChoice('DONE', true);
        } else {
          this.render();
        }
      });
    });

    this.rootEl.querySelectorAll('[data-ox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.ox;
        this._submitSimpleChoice(val, q ? val === q.answer : false);
      });
    });

    this.rootEl.querySelectorAll('[data-order-book]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const book = btn.dataset.orderBook;
        if (this.orderPicked.includes(book) || this.submittedAnswer !== null) return;
        this.orderPicked.push(book);
        stageAudio.playTap();
        if (q && this.orderPicked.length === q.correctOrder.length) {
          const isCorrect = q.correctOrder.every((b, idx) => b === this.orderPicked[idx]);
          await this._submitSimpleChoice(this.orderPicked.join(','), isCorrect);
        } else {
          this.render();
        }
      });
    });

    this.rootEl.querySelector('#btn-order-reset')?.addEventListener('click', () => {
      this.orderPicked = [];
      this.render();
    });

    this.rootEl.querySelector('#btn-tap-pulse')?.addEventListener('click', () => {
      this._onMotionOrTapPulse();
    });

    this.rootEl.querySelector('#btn-timing-hit')?.addEventListener('click', async () => {
      if (this.timingAttempts >= 3) return;
      this.timingAttempts += 1;
      const dist = Math.abs(this.timingCursorPos - 50);
      const hitScore = dist <= 12 ? 100 : dist <= 24 ? 65 : 25;
      this.timingBestScore = Math.max(this.timingBestScore, hitScore);
      if (hitScore === 100) stageAudio.playSuccess();
      else stageAudio.playTap();

      await this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
        teamId: this.selectedTeamId,
        points: this.timingBestScore,
        isCorrect: this.timingBestScore >= 65,
      });
      this.render();
    });

    if (game.inputType === 'reflex') {
      this._renderReflexCellsOnly();
      this.rootEl.querySelectorAll('[data-reflex-idx]').forEach((cell) => {
        cell.addEventListener('click', async () => {
          const idx = Number(cell.dataset.reflexIdx);
          if (idx === this.reflexLightIdx) {
            this.reflexHits += 1;
            this.reflexScore = Math.min(120, this.reflexScore + 30);
            this.reflexLightIdx = -1;
            stageAudio.playSuccess();
          } else if (idx === this.reflexDecoyIdx) {
            this.reflexScore = Math.max(0, this.reflexScore - 15);
            this.reflexDecoyIdx = -1;
            stageAudio.playWrong();
          }
          const scoreEl = this.rootEl.querySelector('#player-reflex-score');
          if (scoreEl) scoreEl.textContent = `내 점수: ${this.reflexScore}점`;
          this._renderReflexCellsOnly();
          await this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
            teamId: this.selectedTeamId,
            points: this.reflexScore,
            isCorrect: this.reflexHits > 0,
          });
        });
      });
    }

    const rangeEl = this.rootEl.querySelector('#range-num-pick');
    if (rangeEl) {
      const updateNum = (val) => {
        this.pickedNumber = Math.max(1, Math.min(100, Number(val)));
        rangeEl.value = String(this.pickedNumber);
        const label = this.rootEl.querySelector('#picked-num-val');
        if (label) label.textContent = String(this.pickedNumber);
      };
      rangeEl.addEventListener('input', (e) => updateNum(e.target.value));
      this.rootEl.querySelector('#btn-num-minus')?.addEventListener('click', () => updateNum(this.pickedNumber - 5));
      this.rootEl.querySelector('#btn-num-plus')?.addEventListener('click', () => updateNum(this.pickedNumber + 5));
      this.rootEl.querySelector('#btn-num-submit')?.addEventListener('click', async () => {
        this.submittedAnswer = this.pickedNumber;
        stageAudio.playSuccess();
        await this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
          teamId: this.selectedTeamId,
          value: this.pickedNumber,
          isCorrect: true,
        });
        this.render();
      });
    }

    this.rootEl.querySelector('#btn-sling-charge')?.addEventListener('click', () => {
      this._onMotionOrTapPulse();
      const throwBtn = this.rootEl.querySelector('#btn-sling-throw');
      if (throwBtn && this.slingCharge >= 20 && !this.slingThrown) {
        throwBtn.disabled = false;
      }
    });

    this.rootEl.querySelector('#btn-sling-throw')?.addEventListener('click', async () => {
      if (this.slingThrown) return;
      this.slingThrown = true;
      stageAudio.playSuccess();
      await this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
        teamId: this.selectedTeamId,
        points: this.slingCharge,
        isCorrect: this.slingCharge >= 60,
      });
      this.render();
    });

    this.rootEl.querySelector('#btn-claw-drop')?.addEventListener('click', () => {
      if (this.clawDropping || this.clawTries >= 3) return;
      this.clawDropping = true;
      const prizes = [
        { emoji: '🥾', name: '신발', pts: 15 },
        { emoji: '🐰', name: '토끼', pts: 80 },
        { emoji: '🎁', name: '미스터리 박스', pts: 120 },
        { emoji: '🦖', name: '공룡', pts: 90 },
        { emoji: '🧸', name: '곰인형', pts: 100 },
      ];
      const slotIdx = Math.min(4, Math.max(0, Math.floor((this.clawX / 100) * 5)));
      const caught = prizes[slotIdx];
      stageAudio.playTap();
      this.render();

      setTimeout(async () => {
        this.clawDropping = false;
        this.clawTries += 1;
        this.clawScore += caught.pts;
        this.clawLastPrize = `${caught.emoji} ${caught.name} 뽑기 성공! (+${caught.pts}점)`;
        stageAudio.playSuccess();
        await this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
          teamId: this.selectedTeamId,
          count: this.clawTries,
          points: this.clawScore,
          isCorrect: true,
        });
        this.render();
      }, 360);
    });

    this.rootEl.querySelector('#btn-hurdle-jump')?.addEventListener('click', () => {
      const now = performance.now();
      if (now < this.hurdleJumpUntil || now < this.hurdleTrippedUntil) return;
      this.hurdleJumpUntil = now + 460;
      stageAudio.playTap();
    });

    if (game.inputType === 'whack-mole') {
      this._renderMoleCellsOnly();
      this.rootEl.querySelectorAll('[data-mole-idx]').forEach((cell) => {
        cell.addEventListener('click', async () => {
          const idx = Number(cell.dataset.moleIdx);
          const kind = this.moleBoard[idx];
          if (!kind || kind === 'empty') return;
          if (kind === 'gold') {
            this.moleScore += 35;
            stageAudio.playSuccess();
          } else if (kind === 'mole') {
            this.moleScore += 15;
            stageAudio.playTap();
          } else if (kind === 'bomb') {
            this.moleScore = Math.max(0, this.moleScore - 20);
            stageAudio.playWrong();
          }
          this.moleBoard[idx] = 'empty';
          this._renderMoleCellsOnly();
          const scEl = this.rootEl.querySelector('#player-mole-score');
          if (scEl) scEl.textContent = `내 점수: ${this.moleScore}점`;
          await this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
            teamId: this.selectedTeamId,
            points: this.moleScore,
            isCorrect: this.moleScore > 0,
          });
        });
      });
    }

    this.rootEl.querySelector('#btn-sw-start')?.addEventListener('click', () => {
      if (this.swState !== 'idle') return;
      this.swState = 'running';
      this.swStartAt = performance.now();
      stageAudio.playTap();
      this.render();
    });

    this.rootEl.querySelector('#btn-sw-stop')?.addEventListener('click', async () => {
      if (this.swState !== 'running') return;
      this.swElapsed = (performance.now() - this.swStartAt) / 1000;
      this.swState = 'stopped';
      const diff = Math.abs(this.swElapsed - 7.77);
      this.swScore = Math.max(10, Math.round(120 - diff * 45));
      stageAudio.playSuccess();
      await this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
        teamId: this.selectedTeamId,
        value: Math.round(this.swElapsed * 100),
        points: this.swScore,
        isCorrect: diff <= 1.0,
      });
      this.render();
    });

    this.rootEl.querySelectorAll('[data-mem-idx]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (this.memLocked) return;
        const idx = Number(btn.dataset.memIdx);
        const icon = this.memCards[idx];
        if (this.memMatched.has(icon) || this.memFlipped.includes(idx)) return;
        this.memFlipped.push(idx);
        stageAudio.playTap();

        if (this.memFlipped.length === 2) {
          this.memMoves += 1;
          const [a, b] = this.memFlipped;
          if (this.memCards[a] === this.memCards[b]) {
            this.memMatched.add(this.memCards[a]);
            this.memFlipped = [];
            const bonus = this.memMatched.size === 6 ? Math.max(10, 50 - this.memMoves * 2) : 0;
            this.memScore = this.memMatched.size * 25 + bonus;
            stageAudio.playSuccess();
            await this.sync.submitAnswer(this._getCurrentRoundKey(), this.playerId, {
              teamId: this.selectedTeamId,
              count: this.memMatched.size,
              points: this.memScore,
              isCorrect: true,
            });
            this.render();
          } else {
            this.memLocked = true;
            this.render();
            setTimeout(() => {
              this.memFlipped = [];
              this.memLocked = false;
              this.render();
            }, 520);
          }
        } else {
          this.render();
        }
      });
    });
  }

  _renderPlayerRoundResult(myTeam) {
    const summary = this.state.lastRoundSummary;
    const myRow = summary?.results?.find((r) => r.teamId === myTeam?.id);
    const soloRows = summary?.soloLeaderboard || null;
    const mySoloIdx = soloRows ? soloRows.findIndex((s) => s.playerId === this.playerId) : -1;
    const mySolo = mySoloIdx >= 0 ? soloRows[mySoloIdx] : null;
    return `
      <div style="text-align:center; margin:auto 0; display:flex; flex-direction:column; gap:14px;">
        <div style="font-size:3rem;">📊</div>
        <h2 style="margin:0;">라운드 집계 완료!</h2>
        ${
          mySolo
            ? `<div class="neon-card gold-border" style="padding:14px;">
                 <div style="font-size:1rem; font-weight:800; color:var(--neon-gold);">🏆 내 개인전 순위 (${this._esc(mySolo.shortTag)})</div>
                 <div style="font-size:2.2rem; font-weight:900; color:var(--neon-lime);">${mySoloIdx + 1}위 · ${mySolo.points}점</div>
               </div>`
            : ''
        }
        ${
          myRow
            ? `<div class="neon-card" style="padding:16px; border-color:${myTeam.color};">
                 <div style="font-size:1.1rem; font-weight:800;">${this._esc(myRow.teamName)} 이번 라운드 평균</div>
                 <div style="font-size:2.4rem; font-weight:900; color:var(--neon-lime);">+${myRow.roundAvgScore}점</div>
                 <div style="font-size:0.85rem; color:var(--text-dim);">${this._esc(myRow.detailText)}</div>
               </div>`
            : ''
        }
        <p style="margin:0; color:var(--text-dim); font-size:0.9rem;">예배당 스크린에서 전체 순위를 확인하세요!</p>
      </div>
    `;
  }

  _renderPlayerAwards(myTeam) {
    const sorted = [...(this.state.teams || [])].sort((a, b) => b.score - a.score);
    const rank = sorted.findIndex((t) => t.id === myTeam?.id) + 1;
    return `
      <div style="text-align:center; margin:auto 0; display:flex; flex-direction:column; gap:14px;">
        <div style="font-size:3.8rem;">🏆</div>
        <h2 style="margin:0; color:var(--neon-gold);">최종 시상식</h2>
        <div class="neon-card gold-border" style="padding:20px;">
          <div style="font-size:1.2rem; font-weight:800;">${this._esc(myTeam?.name || '')}</div>
          <div style="font-size:2.5rem; font-weight:900; color:var(--neon-gold);">${rank}위 (${myTeam?.score || 0}점)</div>
        </div>
        <p style="margin:0; color:var(--text-muted);">함께 참여해주셔서 감사합니다!</p>
      </div>
    `;
  }

  _esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
