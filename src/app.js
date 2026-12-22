import { HostController } from './components/hostView.js';
import { PlayerController, isKakaoTalkInApp } from './components/playerView.js';
import { RoomSyncClient } from './services/syncEngine.js';

const APP_VERSION = 'v55.0';
const appRoot = document.getElementById('app');
const toastContainer = document.getElementById('toast-container');

let activeSync = null;
let activeController = null;
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const installBtn = document.getElementById('btn-install-pwa');
  if (installBtn) installBtn.classList.remove('hidden');
});

function showToast(message) {
  if (!toastContainer) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3600);
}

function generate4DigitCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function cleanupActiveSession() {
  if (activeController) {
    activeController.destroy();
    activeController = null;
  }
  if (activeSync) {
    activeSync.destroy();
    activeSync = null;
  }
}

function updateUrlQuery(params) {
  const url = new URL('./', window.location.href);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== '') {
      url.searchParams.set(k, String(v));
    }
  });
  window.history.replaceState({}, '', url.toString());
}

async function enterHostMode(roomCode) {
  cleanupActiveSession();
  const code = String(roomCode || generate4DigitCode()).slice(0, 4);
  updateUrlQuery({ room: code, host: '1' });

  const sync = new RoomSyncClient(code, {
    onStateChange: (state) => {
      if (activeController && activeController.onStateUpdate) {
        activeController.onStateUpdate(state);
      }
    },
    onModeChange: (mode) => {
      if (activeController && activeController.setSyncMode) {
        activeController.setSyncMode(mode);
      }
    },
  });

  const controller = new HostController(appRoot, {
    roomCode: code,
    sync,
    showToast,
    onExitRole: () => {
      updateUrlQuery({});
      renderLanding();
    },
  });

  activeSync = sync;
  activeController = controller;
  await sync.init(true);
}

async function enterPlayerMode(roomCode) {
  cleanupActiveSession();
  const code = String(roomCode || '').trim();
  if (!/^\d{4}$/.test(code)) {
    showToast('4자리 숫자 방 코드를 입력해주세요.');
    return;
  }
  updateUrlQuery({ room: code, join: '1' });

  const sync = new RoomSyncClient(code, {
    onStateChange: (state) => {
      if (activeController && activeController.onStateUpdate) {
        activeController.onStateUpdate(state);
      }
    },
  });

  const controller = new PlayerController(appRoot, {
    roomCode: code,
    sync,
    showToast,
    onExitRole: () => {
      updateUrlQuery({});
      renderLanding();
    },
  });

  activeSync = sync;
  activeController = controller;
  await sync.init(false);
  controller.render();
}

function renderLanding(prefillRoom = '') {
  cleanupActiveSession();
  const defaultNewCode = generate4DigitCode();

  const kakaoNotice = isKakaoTalkInApp()
    ? `
      <div class="kakao-banner">
        <strong>⚠️ 카카오톡 인앱 브라우저로 접속하셨습니다</strong>
        <p>
          원활한 스마트폰 흔들기 센서와 실시간 게임 진행을 위해
          <strong>외부 브라우저(Chrome 또는 Safari)</strong>로 열어서 참여해주세요.
        </p>
        <div>
          <a class="btn btn-gold btn-sm" href="kakaotalk://web/openExternal?url=${encodeURIComponent(window.location.href)}">
            외부 브라우저로 열기
          </a>
        </div>
      </div>
    `
    : '';

  appRoot.innerHTML = `
    <div class="landing-wrap">
      ${kakaoNotice}

      <section class="neon-card purple-border landing-hero">
        <span class="badge purple">⛪ 청소년부 · 온 교회 다크 스테이지 아레나</span>
        <h1 class="landing-title">온 교회·청소년·아동 실시간 게임 55종</h1>
        <p class="landing-subtitle">
          앱 설치나 이름·연락처 입력 없이 <strong>팀 이름만</strong> 골라 바로 참여!
          예배당 스크린(최대 100명 동시 참여)과 성도님 스마트폰이 실시간으로 호흡합니다.
        </p>
      </section>

      <div class="role-grid">
        <section class="neon-card purple-border role-card">
          <span class="badge lime" style="align-self:flex-start;">🖥️ 예배당 스크린 / 노트북</span>
          <h2>진행자 화면 열기 (Host)</h2>
          <p>
            4자리 방 초대 코드와 QR 코드를 생성하고, 팀 추가/수정/삭제 및
            <code>Space</code> 키로 55종 게임을 매끄럽게 진행합니다.
          </p>
          <div style="display:flex; gap:8px; margin-top:auto;">
            <input id="host-room-input" class="input-field" type="text" maxlength="4" value="${defaultNewCode}" placeholder="4자리 방 코드" style="max-width:130px; text-align:center; font-weight:900; letter-spacing:0.15em;" />
            <button id="btn-start-host" class="btn btn-primary" style="flex:1;">방 만들고 시작하기 →</button>
          </div>
        </section>

        <section class="neon-card gold-border role-card">
          <span class="badge gold" style="align-self:flex-start;">📱 성도님 스마트폰</span>
          <h2>스마트폰으로 참가 (Player)</h2>
          <p>
            예배당 화면에 뜬 4자리 초대 코드를 입력하고, 우리 팀을 선택해
            퀴즈·흔들기·순발력 게임에 참여하세요!
          </p>
          <div style="display:flex; gap:8px; margin-top:auto;">
            <input id="player-room-input" class="input-field" type="tel" inputmode="numeric" maxlength="4" value="${prefillRoom}" placeholder="방 코드 4자리" style="max-width:140px; text-align:center; font-weight:900; letter-spacing:0.15em;" />
            <button id="btn-join-player" class="btn btn-lime" style="flex:1;">참가하기 →</button>
          </div>
        </section>
      </div>

      <section class="neon-card" style="padding:20px 24px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
        <div style="font-size:0.9rem; color:var(--text-dim);">
          ✅ 404 방지 상대 경로 정적 웹 · ✅ 팀 인원수 보정 평균 점수 · ✅ 이모티콘 인물/CCM 완전 분리
        </div>
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
          <button id="btn-install-pwa" class="btn btn-gold btn-sm ${deferredInstallPrompt ? '' : 'hidden'}">📲 홈 화면에 추가</button>
          <span class="badge purple">${APP_VERSION}</span>
          <span style="font-size:0.84rem; color:var(--text-muted);">
            <strong>Space</strong> 키 진행 · 아이폰은 공유(□↑) → <strong>홈 화면에 추가</strong>
          </span>
        </div>
      </section>
    </div>
  `;

  document.getElementById('btn-install-pwa')?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById('btn-install-pwa')?.classList.add('hidden');
  });

  document.getElementById('btn-start-host')?.addEventListener('click', () => {
    const code = (document.getElementById('host-room-input')?.value || defaultNewCode).trim();
    if (!/^\d{4}$/.test(code)) {
      showToast('방 코드는 숫자 4자리로 입력해주세요.');
      return;
    }
    enterHostMode(code);
  });

  document.getElementById('btn-join-player')?.addEventListener('click', () => {
    const code = (document.getElementById('player-room-input')?.value || '').trim();
    enterPlayerMode(code);
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloaded = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) {
      reloaded = true;
      window.location.reload();
    }
  });

  navigator.serviceWorker
    .register('./sw.js?v=55.0', { updateViaCache: 'none' })
    .then((reg) => {
      reg.update().catch(() => {});
    })
    .catch(() => {});
}

function bootstrap() {
  registerServiceWorker();
  const params = new URLSearchParams(window.location.search);
  const room = params.get('room');
  const join = params.get('join');
  const host = params.get('host');

  if (room && join === '1') {
    enterPlayerMode(room);
  } else if (room && host === '1') {
    enterHostMode(room);
  } else {
    renderLanding(room || '');
  }
}

bootstrap();
