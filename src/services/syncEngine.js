import {
  FIREBASE_CONFIG,
  MAX_PLAYERS_PER_ROOM,
  isFirebaseConfigured,
} from '../config/firebase-config.js';
import { DEFAULT_TEAMS } from '../utils/scoring.js';

/**
 * 실시간 동기화 엔진 (Firebase Realtime Database + 안전한 로컬 폴백)
 *
 * [Firebase DB 구조: rooms/{roomCode}]
 * - status: 'lobby' | 'select' | 'countdown' | 'playing' | 'result' | 'podium'
 * - currentGameId: 현재 선택된 게임 ID
 * - roundIndex: 현재 문제/라운드 인덱스
 * - roundToken: 라운드 전환 감지용 증가 토큰
 * - roundKey: answers 저장 키 (예: "who-is-it_r0_t2")
 * - roundStartTime / roundEndTime: 서버 기준 시작/종료 타임스탬프 (ms)
 * - teams: 팀 목록 ([{ id, name, color, score }])
 * - players/{playerId}: 접속 기기 정보 ({ id, teamId, teamName, connected, joinedAt }) - 개인정보 없음
 * - answers/{roundKey}/{playerId}: 각 라운드 정답/흔들기 기록
 */

const STORAGE_PREFIX = 'church_stage_room_v2_';

export function buildRoundKey(gameId, roundIndex, roundToken) {
  return `${gameId || 'game'}_r${Number(roundIndex || 0)}_t${Number(roundToken || 1)}`;
}

export function createInitialRoomState(roomCode) {
  const roundToken = 1;
  return {
    roomCode: String(roomCode),
    status: 'lobby',
    currentGameId: 'who-is-it',
    roundIndex: 0,
    roundToken,
    roundKey: buildRoundKey('who-is-it', 0, roundToken),
    countdownValue: 3,
    roundStartTime: 0,
    roundEndTime: 0,
    cluesRevealed: 1,
    teams: DEFAULT_TEAMS.map((t) => ({ ...t })),
    players: {},
    answers: {},
    lastRoundSummary: null,
    updatedAt: Date.now(),
  };
}

export function countActivePlayers(playersMap = {}) {
  return Object.values(playersMap).filter((p) => p && p.connected !== false).length;
}

export class RoomSyncClient {
  constructor(roomCode, { onStateChange, onModeChange } = {}) {
    this.roomCode = String(roomCode || '1004');
    this.onStateChange = onStateChange || (() => {});
    this.onModeChange = onModeChange || (() => {});
    this.mode = 'local'; // 'firebase' | 'local'
    this.state = null;
    this.serverTimeOffset = 0; // Firebase .info/serverTimeOffset (ms)
    this.channel = null;
    this.fbDb = null;
    this.fbModules = null;
    this.fbUnsubs = [];
    this._presenceCleanup = null;
    this._storageListener = null;
    this._destroyed = false;
  }

  get storageKey() {
    return `${STORAGE_PREFIX}${this.roomCode}`;
  }

  /**
   * 서버 시간 기준 현재 시각(ms) — 모든 스마트폰 타이머 동기화에 사용
   */
  getServerNow() {
    return Date.now() + (this.mode === 'firebase' ? this.serverTimeOffset : 0);
  }

  async init(isHost = false) {
    if (isFirebaseConfigured()) {
      try {
        await this._initFirebase(isHost);
        return;
      } catch (err) {
        console.warn('[Sync] Firebase 연결 실패 → 로컬/데모 모드로 안전 폴백합니다:', err);
      }
    }
    this._initLocal(isHost);
  }

  async _initFirebase(isHost) {
    const ver = FIREBASE_CONFIG.sdkVersion || '10.14.1';
    const [{ initializeApp, getApps }, dbMod] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${ver}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${ver}/firebase-database.js`),
    ]);

    const app = getApps().length
      ? getApps()[0]
      : initializeApp(FIREBASE_CONFIG.config);
    const db = FIREBASE_CONFIG.config?.databaseURL
      ? dbMod.getDatabase(app, FIREBASE_CONFIG.config.databaseURL)
      : dbMod.getDatabase(app);
    this.fbDb = db;
    this.fbModules = dbMod;

    const withTimeout = (promise, ms = 4500) =>
      Promise.race([
        promise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Firebase RTDB 응답 시간 초과 (databaseURL 및 DB 생성 여부 확인 필요)')), ms)
        ),
      ]);

    const roomRef = dbMod.ref(db, `rooms/${this.roomCode}`);
    try {
      if (isHost) {
        const snap = await withTimeout(dbMod.get(roomRef));
        if (!snap.exists()) {
          const init = createInitialRoomState(this.roomCode);
          await withTimeout(dbMod.set(roomRef, init));
          this.state = init;
          this.onStateChange(this.state);
        }
      } else {
        // 참가자도 연결 가능 여부를 빠르게 확인 (방 존재 여부 포함)
        await withTimeout(dbMod.get(roomRef));
      }
    } catch (err) {
      this.fbDb = null;
      this.fbModules = null;
      throw err;
    }

    this.mode = 'firebase';
    this.onModeChange('firebase');

    // 서버 시간 오프셋 구독 (기기 간 시계 오차 보정)
    const offsetRef = dbMod.ref(db, '.info/serverTimeOffset');
    const unsubOffset = dbMod.onValue(offsetRef, (snap) => {
      this.serverTimeOffset = Number(snap.val() || 0);
    });
    this.fbUnsubs.push(unsubOffset);

    const unsubRoom = dbMod.onValue(roomRef, (snapshot) => {
      if (this._destroyed) return;
      const val = snapshot.val();
      if (val) {
        this.state = {
          ...createInitialRoomState(this.roomCode),
          ...val,
          teams: Array.isArray(val.teams) ? val.teams : Object.values(val.teams || {}),
          players: val.players || {},
          answers: val.answers || {},
        };
        this.onStateChange(this.state);
      }
    });
    this.fbUnsubs.push(unsubRoom);
  }

  _initLocal(isHost) {
    this.mode = 'local';
    this.onModeChange('local');

    let existing = this._readLocalStorage();
    if (!existing && isHost) {
      existing = createInitialRoomState(this.roomCode);
      this._writeLocalStorage(existing);
    }
    if (existing) {
      this.state = existing;
      this.onStateChange(this.state);
    }

    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(`church_game_room_v2_${this.roomCode}`);
      this.channel.onmessage = (ev) => {
        if (this._destroyed || !ev.data) return;
        if (ev.data.type === 'STATE_SYNC' && ev.data.state) {
          this.state = ev.data.state;
          this.onStateChange(this.state);
        } else if (ev.data.type === 'PLAYER_JOIN' && isHost && this.state) {
          this.updatePlayers({ [ev.data.player.id]: ev.data.player });
        } else if (ev.data.type === 'ANSWER_SUBMIT' && isHost && this.state) {
          this.submitAnswer(ev.data.roundKey, ev.data.playerId, ev.data.payload);
        }
      };
    }

    this._storageListener = (ev) => {
      if (this._destroyed) return;
      if (ev.key === this.storageKey && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue);
          this.state = parsed;
          this.onStateChange(this.state);
        } catch {
          // ignore parse error
        }
      }
    };
    window.addEventListener('storage', this._storageListener);
  }

  _readLocalStorage() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  _writeLocalStorage(state) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }

  /**
   * 방의 최상위 상태 필드 부분 업데이트 (100명 동시 쓰기와 충돌하지 않도록 update() 사용)
   */
  async patchRoom(patch) {
    const base = this.state || this._readLocalStorage() || createInitialRoomState(this.roomCode);
    const stampedPatch = { ...patch, updatedAt: Date.now() };
    const next = { ...base, ...stampedPatch };
    this.state = next;
    this.onStateChange(next);

    if (this.mode === 'firebase' && this.fbDb && this.fbModules) {
      const { ref, update } = this.fbModules;
      const updates = {};
      Object.entries(stampedPatch).forEach(([k, v]) => {
        updates[`rooms/${this.roomCode}/${k}`] = v;
      });
      await update(ref(this.fbDb), updates);
    } else {
      this._writeLocalStorage(next);
      if (this.channel) {
        this.channel.postMessage({ type: 'STATE_SYNC', state: next });
      }
    }
  }

  async updatePlayers(playerPatchMap) {
    const base = this.state || this._readLocalStorage() || createInitialRoomState(this.roomCode);
    const nextPlayers = { ...(base.players || {}), ...playerPatchMap };

    if (this.mode === 'firebase' && this.fbDb && this.fbModules) {
      const { ref, update } = this.fbModules;
      const updates = {};
      Object.entries(playerPatchMap).forEach(([pid, pObj]) => {
        updates[`rooms/${this.roomCode}/players/${pid}`] = pObj;
      });
      updates[`rooms/${this.roomCode}/updatedAt`] = Date.now();
      await update(ref(this.fbDb), updates);
    } else {
      const next = { ...base, players: nextPlayers, updatedAt: Date.now() };
      this.state = next;
      this.onStateChange(next);
      this._writeLocalStorage(next);
      if (this.channel) {
        this.channel.postMessage({ type: 'STATE_SYNC', state: next });
      }
    }
  }

  /**
   * 성도 기기 입장 등록 (최대 100명 정원 체크 + Firebase onDisconnect 접속 상태 관리)
   */
  async registerPlayer(player) {
    const currentPlayers = this.state?.players || {};
    const alreadyExists = Boolean(currentPlayers[player.id]);
    const activeCount = countActivePlayers(currentPlayers);

    if (!alreadyExists && activeCount >= MAX_PLAYERS_PER_ROOM) {
      return { ok: false, reason: 'ROOM_FULL', activeCount };
    }

    const playerPayload = {
      id: player.id,
      teamId: player.teamId,
      teamName: player.teamName,
      connected: true,
      joinedAt: currentPlayers[player.id]?.joinedAt || player.joinedAt || Date.now(),
      lastSeenAt: Date.now(),
      isVirtual: Boolean(player.isVirtual),
    };

    if (this.mode === 'firebase' && this.fbDb && this.fbModules) {
      const { ref, set, get, onValue, onDisconnect } = this.fbModules;
      // 서버 최신 정원 한 번 더 검증
      const playersSnap = await get(ref(this.fbDb, `rooms/${this.roomCode}/players`));
      const serverPlayers = playersSnap.val() || {};
      if (!serverPlayers[player.id] && countActivePlayers(serverPlayers) >= MAX_PLAYERS_PER_ROOM) {
        return { ok: false, reason: 'ROOM_FULL', activeCount: MAX_PLAYERS_PER_ROOM };
      }

      const playerRef = ref(this.fbDb, `rooms/${this.roomCode}/players/${player.id}`);
      const connectedRef = ref(this.fbDb, `rooms/${this.roomCode}/players/${player.id}/connected`);
      await set(playerRef, playerPayload);

      if (this._presenceCleanup) {
        this._presenceCleanup();
      }
      const infoConnectedRef = ref(this.fbDb, '.info/connected');
      const unsubPresence = onValue(infoConnectedRef, (snap) => {
        if (snap.val() === true && !this._destroyed) {
          onDisconnect(connectedRef).set(false).catch(() => {});
          set(connectedRef, true).catch(() => {});
        }
      });
      this._presenceCleanup = unsubPresence;
      return { ok: true };
    }

    // 로컬 모드
    const base = this.state || this._readLocalStorage() || createInitialRoomState(this.roomCode);
    const next = {
      ...base,
      players: { ...(base.players || {}), [player.id]: playerPayload },
      updatedAt: Date.now(),
    };
    this.state = next;
    this.onStateChange(next);
    this._writeLocalStorage(next);
    if (this.channel) {
      this.channel.postMessage({ type: 'PLAYER_JOIN', player: playerPayload });
      this.channel.postMessage({ type: 'STATE_SYNC', state: next });
    }
    return { ok: true };
  }

  /**
   * 라운드별 답안/흔들기 기록 제출: rooms/{roomCode}/answers/{roundKey}/{playerId}
   */
  async submitAnswer(roundKey, playerId, payload) {
    const key = String(roundKey);
    const cleanPayload = { ...payload, updatedAt: Date.now() };

    if (this.mode === 'firebase' && this.fbDb && this.fbModules) {
      const { ref, set } = this.fbModules;
      await set(
        ref(this.fbDb, `rooms/${this.roomCode}/answers/${key}/${playerId}`),
        cleanPayload
      );
      return;
    }

    const base = this.state || this._readLocalStorage() || createInitialRoomState(this.roomCode);
    const answers = { ...(base.answers || {}) };
    answers[key] = { ...(answers[key] || {}), [playerId]: cleanPayload };
    const next = { ...base, answers, updatedAt: Date.now() };
    this.state = next;
    this.onStateChange(next);
    this._writeLocalStorage(next);
    if (this.channel) {
      this.channel.postMessage({ type: 'ANSWER_SUBMIT', roundKey: key, playerId, payload: cleanPayload });
      this.channel.postMessage({ type: 'STATE_SYNC', state: next });
    }
  }

  destroy() {
    this._destroyed = true;
    if (this._presenceCleanup) {
      try {
        this._presenceCleanup();
      } catch {
        // ignore
      }
      this._presenceCleanup = null;
    }
    if (this.channel) {
      this.channel.close();
      this.channel = null;
    }
    if (this._storageListener) {
      window.removeEventListener('storage', this._storageListener);
      this._storageListener = null;
    }
    this.fbUnsubs.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore
      }
    });
    this.fbUnsubs = [];
  }
}
