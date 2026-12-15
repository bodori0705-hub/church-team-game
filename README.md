# ⚡ 온 교회 스테이지 아레나 (32종 실시간 팀 게임 웹 앱)

교회 예배당 스크린/TV(Host)와 성도 스마트폰(Player, 최대 100명 동시 참여)이 함께 즐기는 **무설치·다크 스테이지 네온 테마** 실시간 단체 게임 웹 앱입니다.

---

## ✨ 핵심 특징

1. **다크 스테이지 네온 UI/UX**
   - 일렉트릭 퍼플, 사이버 라임, 핫 코랄, 골드 포인트가 어우러진 고시인성 예배당 스크린 & 모바일 UI
   - 개인정보(성함, 연락처 등) 수집 없이 **팀 이름만 선택/입력**해 즉시 입장
   - 교단 간 해석이 갈리는 신학·교리 논쟁을 배제하고 **성경에 기록된 사실(Fact)**과 대중적 CCM 중심으로 구성
   - 어린아이부터 어르신까지 쉽게 즐기도록 큰 터치 버튼 + **스마트폰 흔들기(가속도 센서) & 터치 보조 버튼** 동시 지원
2. **404 방지 정적 웹 구조 & 카카오톡 인앱 대응**
   - 모든 경로를 상대 경로(`./`) 기반으로 작성해 **GitHub Pages(`username.github.io/repo/`)**, **Netlify**, 로컬 서버 어디서든 404 오류 없이 실행
   - **4자리 방 초대 코드 + QR 코드 + 바로 참가 링크(복사/새 탭 열기)** 제공
   - **카카오톡 인앱 브라우저** 접속 시 외부 브라우저(Chrome/Safari)로 열기 안내 배너 및 버튼 자동 표시
3. **팀 관리 & 공정 평균 점수 집계**
   - 대기실에서 **팀 추가, 팀명 수정, 팀 삭제** 지원
   - **팀 삭제 시 소속 성도 자동 안전 재배정**(남은 팀 중 인원이 적은 팀 순으로 자동 분배)
   - 팀별 인원수 차이를 보정하기 위해 **라운드 팀 평균 점수** 기반으로 공정 집계
4. **진행 제어 (`Space` 키)**
   - 예배당 노트북에서 `Space` 키(또는 하단 버튼)로 **대기실 → 게임 선택 → 카운트다운(3·2·1) → 라운드 진행 → 정답/순위 집계 → 최종 시상식**을 매끄럽게 전환

---

## 🎮 총 32종 게임 구성 (문제형 20종 × 각 10문제 = 200문제 · 난이도 하 5 · 중 4 · 상 1)

### 1. 성경 퀴즈 & 말씀 게임 (11종)
| 번호 | 게임명 | 조작 방식 |
|---|---|---|
| 1 | 성경 속 그 사람, 누구일까요? | 객관식 4지선다 터치 (10문제) |
| 2 | 성경 사실 OX 랠리 | 대형 O/X 터치 (10문제) |
| 3 | 성경 구절 빈칸 채우기 | 보기 단어 터치 (10문제) |
| 4 | 성경 66권 순서 맞추기 | 1→2→3→4 순서 터치 (10문제) |
| 5 | 성경 속 숫자 스나이퍼 | 숫자 보기 터치 (10문제) |
| 18 | 예수님의 비유 퀴즈 | 비유 객관식 터치 (10문제) |
| 19 | 구약·신약 짝꿍 찾기 | 성경 짝꿍 연결 터치 (10문제) |
| 20 | 성경 속 기적 탐험대 | 성경 기적 객관식 터치 (10문제) |
| 21 | 잠언 지혜 말씀 채우기 | 지혜서 빈칸 터치 (10문제) |
| 22 | 성경 속 동물 백과사전 | 성경 동물 객관식 터치 (10문제) |
| 23 | 성경 속 믿음의 여인들 | 믿음의 여인 객관식 터치 (10문제) |

### 2. 폰 흔들기 & 순발력 게임 (8종)
| 번호 | 게임명 | 조작 방식 |
|---|---|---|
| 6 | 만나 수확하기: 폰 흔들기 배틀 | 폰 흔들기 + 터치 보조 |
| 7 | 여리고 성 무너뜨리기 | 팀 흔들기 게이지 |
| 8 | 갈릴리 바다 풍랑 잠재우기 | 중앙 평온 구역 타이밍 터치 |
| 9 | 빛을 향해 터치! | 빛(✨) 순발력 터치 (어둠 회피) |
| 10 | 종소리 울리기: 쉐이크 카운트 | 목표 30회 근접 흔들기/터치 |
| 24 | 기드온의 300용사: 횃불 흔들기 | 폰 흔들기 + 터치 보조 |
| 25 | 갈멜산의 단비: 빗방울 터치 | 빗방울(💧) 순발력 터치 (가시 회피) |
| 26 | 찬양의 박수: 리듬 타이밍 | 중앙 박수 존 타이밍 터치 |

### 3. 온 교회 협동 & 피날레 (9종)
| 번호 | 게임명 | 조작 방식 |
|---|---|---|
| 11 | 100인 동시 참여: 우리 팀 평균 맞추기 | 1~100 슬라이더 선택 (10문제) |
| 12 | 노아의 방주 탑승 미션 | 동물 쌍 빠른 연타 터치 |
| 13 | 다윗과 골리앗: 돌팔매 챌린지 | 흔들기/터치 충전 후 발사 |
| 14 | 성경 속 장소 찾기 | 3단계 순차 공개 단서 퀴즈 (10문제) |
| 15 | 피날레: 온 교회 합심 골든벨 | 종합 10문제 + 최종 순위/시상식 |
| 27 | 오병이어 나눔 러시 | 떡·물고기 빠른 연타 터치 |
| 28 | 믿음의 경주: 100인 계주 | 팀 협동 흔들기 릴레이 |
| 29 | 성경 지명·사건 스피드 OX | 대형 O/X 터치 2탄 (10문제) |
| 30 | CCM 가사 빈칸 채우기 | 찬양 가사 빈칸 터치 (10문제) |

### 4. 분리된 이모티콘 퀴즈 (2종 — 완전 분리)
| 번호 | 게임명 | 설명 |
|---|---|---|
| 16 | **이모티콘 성경 인물 퀴즈** | 모세, 노아, 다윗, 다니엘, 요나, 삭개오 등 **성경 인물 전용 (10문제)** |
| 17 | **이모티콘 CCM 제목 맞추기** | 여호와는 나의 목자시니, 주님 다시 오실 때까지, 하나님의 은혜 등 **찬양 제목 전용 (10문제)** |

### 5. 그림연상 성경 퀴즈 (2종 — 총 20문제)
| 번호 | 게임명 | 설명 |
|---|---|---|
| 31 | **그림연상 성경 퀴즈 1탄 (성탄·복음편)** | 마리아, 성탄, 머릿돌, 찬양, 영접, 호산나 등 그림 힌트 + 말씀 빈칸 (10문제) |
| 32 | **그림연상 성경 퀴즈 2탄 (말씀·성전편)** | 성소, 은총, 제사장, 모세, 노아, 기도, 가나안 등 그림 힌트 + 말씀 빈칸 (10문제) |

---

## 📁 폴더 구조

```text
.
├── index.html                  # 메인 진입점 (상대 경로 기반)
├── 404.html                    # 정적 호스팅용 안전 복귀 페이지
├── database.rules.json         # Firebase Realtime Database 보안 및 검증 규칙
├── .gitignore
├── README.md
└── src/
    ├── app.js                  # 랜딩 / Host / Player 라우팅 및 라이프사이클
    ├── config/
    │   └── firebase-config.js  # Firebase Realtime Database 설정 분리 파일 (키 미입력 시 자동 로컬 폴백)
    ├── data/
    │   ├── games.js            # 32종 게임 메타데이터 및 규칙
    │   ├── questions.js        # 통합 문제 로더 (200문제)
    │   ├── questionsPart1.js   # 기본 문제형 게임 10종 × 10문제
    │   └── questionsPart2.js   # 확장 문제형 게임 10종 × 10문제
    ├── services/
    │   ├── audio.js            # Web Audio API 무의존성 효과음
    │   ├── motion.js           # 스마트폰 가속도 흔들기 센서 + iOS 권한 처리
    │   └── syncEngine.js       # 로컬 멀티탭(BroadcastChannel) & Firebase RTDB 동기화 + onDisconnect
    ├── utils/
    │   ├── qr.js               # 순수 JS QR 코드 SVG 생성기
    │   ├── scoring.js          # 공정 팀 평균 집계 & 팀 삭제 시 인원 재배정
    │   └── visualPunSvg.js     # 그림연상 성경 퀴즈(#31, #32) 카툰 SVG 일러스트 렌더러
    ├── components/
    │   ├── hostView.js         # 예배당 스크린/노트북 Host UI + Space 진행 + 100인 시뮬레이터
    │   └── playerView.js       # 성도 스마트폰 Player UI + 100명 정원 제한 + 카톡 인앱 안내
    └── styles/
        └── main.css            # 다크 스테이지 네온 테마 스타일
```

---

## 💻 로컬 테스트 방법

ES Module(`type="module"`)을 사용하므로 `file://`로 직접 열지 말고, 정적 웹 서버로 실행하세요.

### 방법 1) Node.js (`npx serve`)
```bash
npx serve .
```
브라우저에서 출력된 주소(예: `http://localhost:3000`)를 엽니다.

### 방법 2) Python 내장 서버
```bash
python -m http.server 8080
```
브라우저에서 `http://localhost:8080` 에 접속합니다.

### 로컬 테스트 팁
1. 메인 화면에서 **진행자 화면 열기 (Host)** 를 클릭해 방을 만듭니다.
2. 대기실에서 **참가 화면 열기** 버튼을 누르면 새 탭으로 성도 스마트폰 화면이 열립니다(같은 브라우저 내 `BroadcastChannel`로 즉시 동기화).
3. **🧪 100인 동시 참여 테스트 시뮬레이터**의 `100명 채우기` 버튼을 누르면 실제 100명이 접속한 것처럼 팀별 평균 점수와 실시간 게이지를 테스트할 수 있습니다.

---

## 🔥 다중 스마트폰 실시간 동기화 (Firebase Realtime Database 설정)

서로 다른 스마트폰(최대 100명)과 예배당 노트북(호스트)이 실시간으로 동기화되도록 Firebase Realtime Database를 연동할 수 있습니다.  
*(참고: 아래 설정을 입력하기 전에도 앱은 자동으로 **로컬/데모 폴백 모드**로 오류 없이 작동합니다.)*

### 1단계: Firebase 콘솔에서 Realtime Database 생성
1. [Firebase 콘솔](https://console.firebase.google.com)에 로그인하고 **프로젝트 추가**를 클릭해 새 프로젝트를 만듭니다.
2. 왼쪽 메뉴 **빌드 → Realtime Database → 데이터베이스 만들기**를 클릭합니다.
3. 위치를 **싱가포르(asia-southeast1)** 또는 기본 리전으로 선택한 뒤 **테스트 모드에서 시작**으로 생성합니다.

### 2단계: 웹 앱 등록 및 설정값 복사 → `src/config/firebase-config.js` 붙여넣기
1. Firebase 콘솔 좌측 상단 **프로젝트 개요 옆 톱니바퀴(⚙️) → 프로젝트 설정**으로 들어갑니다.
2. 아래쪽 **내 앱** 영역에서 웹 아이콘(**`</>`**)을 클릭하고 앱 닉네임(예: `church-stage-game`)을 입력해 등록합니다.
3. 화면에 나타나는 `firebaseConfig` 객체의 `apiKey`, `authDomain`, `databaseURL`, `projectId` 등을 복사해 [src/config/firebase-config.js](src/config/firebase-config.js)의 `config` 블록에 붙여넣습니다.
   ```js
   export const FIREBASE_CONFIG = {
     enabled: 'auto', // 키를 채워 넣으면 자동으로 Firebase 실시간 모드가 켜집니다
     sdkVersion: '10.14.1',
     config: {
       apiKey: '발급받은_API_KEY',
       authDomain: '프로젝트ID.firebaseapp.com',
       databaseURL: 'https://프로젝트ID-default-rtdb.asia-southeast1.firebasedatabase.app',
       projectId: '프로젝트ID',
       storageBucket: '프로젝트ID.firebasestorage.app',
       messagingSenderId: '발급받은_ID',
       appId: '발급받은_APP_ID',
     },
   };
   ```
   *(주의: `databaseURL`이 콘솔의 Realtime Database 상단에 표시된 URL과 정확히 일치하는지 확인하세요!)*

### 3단계: 보안 및 데이터 검증 규칙(`database.rules.json`) 적용
1. Firebase 콘솔의 **Realtime Database → 규칙(Rules)** 탭으로 이동합니다.
2. 프로젝트 루트에 포함된 [database.rules.json](database.rules.json) 파일 내용을 그대로 복사해 붙여넣고 **게시(Publish)** 버튼을 누릅니다.
   - 4자리 숫자 방 코드(`rooms/{roomCode}`) 단위로 읽기/쓰기 허용
   - `status` 값 검증(`lobby`, `select`, `countdown`, `playing`, `result`, `podium`)
   - `players/{playerId}`에 이름·연락처 등 개인정보 필드가 절대 저장되지 않도록 스키마 차단(`$other: { ".validate": false }`)

### 4단계: 실시간 방 데이터 구조 (`rooms/{roomCode}`)
- `status`: 현재 진행 단계 (`lobby` | `select` | `countdown` | `playing` | `result` | `podium`)
- `currentGameId` / `roundIndex` / `roundEndTime`: 현재 게임, 문제 번호, 서버 시간(`serverTimeOffset`) 보정 종료 시각
- `teams`: 팀 목록(`id`, `name`, `color`, `score`) — 호스트의 추가/수정/삭제 즉시 반영
- `players/{playerId}`: 접속 기기 정보(`teamId`, `teamName`, `connected` — `onDisconnect` 자동 오프라인 처리, **최대 100명 제한**)
- `answers/{roundKey}/{playerId}`: 각 라운드별 정답/흔들기 기록 실시간 저장 및 팀 참여 인원 기준 평균 집계

---

## 🚀 GitHub 푸시 및 GitHub Pages 배포 가이드

### 1단계: Git 초기화 및 GitHub 저장소에 Push
GitHub에서 새 저장소(예: `church-stage-game`)를 생성한 뒤, 프로젝트 폴더에서 아래 명령어를 순서대로 실행하세요.

```bash
git init
git add .
git commit -m "feat: 교회 예배당 실시간 팀 게임 30종 초기 구축"
git branch -M main
git remote add origin https://github.com/<본인_깃허브_아이디>/<저장소_이름>.git
git push -u origin main
```

### 2단계: GitHub Pages 활성화 (무료 호스팅)
1. GitHub 저장소 페이지 상단의 **Settings** 탭 클릭
2. 왼쪽 메뉴에서 **Pages** 클릭
3. **Build and deployment → Source**를 `Deploy from a branch`로 선택
4. **Branch**를 `main` / `/ (root)`로 지정하고 **Save** 클릭
5. 1~2분 후 상단에 표시되는 주소(`https://<본인_아이디>.github.io/<저장소_이름>/`)로 접속!
   - 상대 경로(`./`) 구조이므로 서브 경로에서도 **404 오류 없이** 바로 작동합니다.

### (대안) Netlify로 10초 배포하기
- [Netlify Drop](https://app.netlify.com/drop) 페이지에 이 프로젝트 폴더 전체를 드래그 앤 드롭하거나, GitHub 저장소를 연동하면 빌드 과정 없이 즉시 HTTPS 도메인이 발급됩니다.
