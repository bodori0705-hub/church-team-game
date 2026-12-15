/**
 * Firebase Realtime Database 환경 설정 파일
 * ------------------------------------------------------------
 * 여러 대의 스마트폰(최대 100명)과 예배당 노트북(호스트 스크린)을
 * 서로 다른 기기에서도 실시간 동기화하려면 아래 config 값을 채워 넣으세요.
 *
 * [적용 방법]
 * 1. Firebase 콘솔(https://console.firebase.google.com)에서 프로젝트 & Realtime Database 생성
 * 2. 웹 앱(</>) 등록 후 발급받은 firebaseConfig의 apiKey, authDomain, databaseURL, projectId 등을 아래에 붙여넣기
 * 3. 저장 후 새로고침(또는 GitHub Push)하면 자동으로 Firebase 실시간 모드로 동작합니다!
 *
 * ※ 아직 키를 입력하지 않은 기본 상태에서는 오류 없이 자동으로
 *    로컬/데모 모드(같은 브라우저 다중 탭 BroadcastChannel + 100인 가상 시뮬레이터)로 동작합니다.
 */
export const MAX_PLAYERS_PER_ROOM = 100;

export const FIREBASE_CONFIG = {
  // 'auto': 키가 채워지면 자동 활성화 / true: 강제 활성화 / false: 로컬 데모 모드 강제
  enabled: 'auto',
  sdkVersion: '10.14.1',
  config: {
    apiKey: 'AIzaSyCrNK7tswVkhY2kk1tiFDbHRlx9dUeD3Tc',
    authDomain: 'church-team-game.firebaseapp.com',
    // Firebase 콘솔 > Realtime Database > 데이터 탭 상단 URL (싱가포르 리전)
    databaseURL: 'https://church-team-game-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'church-team-game',
    storageBucket: 'church-team-game.firebasestorage.app',
    messagingSenderId: '741892637595',
    appId: '1:741892637595:web:97fa992339aaef4f1d973e',
  },
};

export function isFirebaseConfigured() {
  if (FIREBASE_CONFIG.enabled === false) return false;
  const { apiKey, databaseURL, projectId } = FIREBASE_CONFIG.config || {};
  return Boolean(
    apiKey &&
      !apiKey.startsWith('YOUR_') &&
      databaseURL &&
      !databaseURL.includes('YOUR_PROJECT_ID') &&
      projectId &&
      !projectId.startsWith('YOUR_')
  );
}
