/**
 * 문제 데이터 Part 4 (#37 성경 넌센스 / #38 일반 넌센스 / #40 네온 숨은그림찾기)
 * 각 10문항 × 3종 = 30문항 (난이도 하 5 · 중 4 · 상 1)
 */

export const QUESTIONS_PART_4 = {
  // 37) 성경 넌센스 퀴즈 (10문제: 하5 / 중4 / 상1)
  'bible-nonsense': [
    // 하 (5)
    {
      difficulty: '하',
      prompt: '성경에 나오는 인물 중 산수(계산)를 제일 못할 것 같은 사람은 누구일까요?',
      options: ['아브라함', '모세', '다윗', '바울'],
      answerIndex: 1,
      explanation: '모세! (“못 세”니까요 😂)',
    },
    {
      difficulty: '하',
      prompt: '성경 인물 중 시험만 치면 무조건 100점을 맞는 사람은 누구일까요?',
      options: ['미리암', '에스더', '한나', '마리아'],
      answerIndex: 0,
      explanation: '미리암! (모든 정답을 “미리 암”이니까요 😄)',
    },
    {
      difficulty: '하',
      prompt: '보통 사람보다 손이 하나 더 있는(총 3개인) 성경 인물은?',
      options: ['기드온', '삼손', '사울', '솔로몬'],
      answerIndex: 1,
      explanation: '삼손! (손이 세 개 = 삼(3)손이니까요 ✋✋✋)',
    },
    {
      difficulty: '하',
      prompt: '부부싸움을 한 바로 그날 절대 읽으면 안 될 것 같은 성경책은?',
      options: ['창세기', '빌립보서', '갈라디아서', '요한복음'],
      answerIndex: 2,
      explanation: '갈라디아서! (괜히 “갈라져서” 오해받으면 안 되니까요 😅)',
    },
    {
      difficulty: '하',
      prompt: '세상에서 옷 장사를 절대 할 수 없는 성경 속 장소는 어디일까요?',
      options: ['베들레헴', '예루살렘', '에덴동산', '가버나움'],
      answerIndex: 2,
      explanation: '에덴동산! (선악과 먹기 전까지 다 벗고 다녔으니까요 🌿)',
    },
    // 중 (4)
    {
      difficulty: '중',
      prompt: '성경 인물 중 장사를 제일 잘할 것 같은(“빨리 사!”) 인물은?',
      options: ['리브가', '사라', '라헬', '룻'],
      answerIndex: 1,
      explanation: '사라! (“이거 싸니까 빨리 사라~” 🛒)',
    },
    {
      difficulty: '중',
      prompt: '성경 인물 중 약속이나 숙제를 자꾸 내일로 미룰 것 같은 사람은?',
      options: ['여호수아', '요담', '니고데모', '느헤미야'],
      answerIndex: 1,
      explanation: '요담! (“요 다음”에 하지요~ ⏰)',
    },
    {
      difficulty: '중',
      prompt: '신구약 성경은 총 66권입니다. 그렇다면 ‘성경’의 전체 글자 수는 총 몇 자일까요?',
      options: ['딱 2자', '66자', '약 78만 자', '셀 수 없다'],
      answerIndex: 0,
      explanation: '딱 2자! (‘성’, ‘경’ 두 글자이니까요 😆)',
    },
    {
      difficulty: '중',
      prompt: '온 세상을 다 뒤져도 교회 안에는 절대 들어오지 못할 것 같은 벌레는?',
      options: ['개미', '잠자리', '무당벌레', '사마귀'],
      answerIndex: 2,
      explanation: '무당벌레! (이름이 “무당”이라서 교회에 못 온대요 🐞)',
    },
    // 상 (1)
    {
      difficulty: '상',
      prompt: '성경에서 인류 최초로 전신마취 수술을 받은 사람은 누구일까요?',
      options: ['노아', '아담', '이삭', '나사로'],
      answerIndex: 1,
      explanation: '아담! (하나님이 하와를 만드시려고 아담을 깊이 잠들게 한 뒤 갈비뼈를 취하셨으니까요 💤)',
    },
  ],

  // 38) 온 세대 일반 넌센스 퀴즈 (10문제: 하5 / 중4 / 상1)
  'general-nonsense': [
    // 하 (5)
    {
      difficulty: '하',
      prompt: '왕이 넘어지면 무엇이 될까요?',
      options: ['바이킹', '킹콩', '킹크랩', '아프리카'],
      answerIndex: 1,
      explanation: '킹콩! (King + 쿵 = 킹콩 🦍)',
    },
    {
      difficulty: '하',
      prompt: '오리가 꽁꽁 얼면 무엇이 될까요?',
      options: ['백조', '언덕', '오리온', '아이스크림'],
      answerIndex: 1,
      explanation: '언덕! (언 duck = 언덕 🦆)',
    },
    {
      difficulty: '하',
      prompt: '사과가 기분이 좋아서 픽~ 웃으면 무엇이 될까요?',
      options: ['청사과', '풋사과', '홍옥', '사과즙'],
      answerIndex: 1,
      explanation: '풋사과! (“풋~” 하고 웃으니까요 🍏)',
    },
    {
      difficulty: '하',
      prompt: '세상에서 가장 빨리 달리는 닭은 무엇일까요?',
      options: ['치킨', '후다닥', '수탉', '오골계'],
      answerIndex: 1,
      explanation: '후다닥! (“후다닭” 🐓💨)',
    },
    {
      difficulty: '하',
      prompt: '도둑이 편의점에서 가장 싫어하는 아이스크림은?',
      options: ['메로나', '누가바', '비비빅', '바밤바'],
      answerIndex: 1,
      explanation: '누가바! (“누가 봐!” 하면 도둑질 들키니까요 👀)',
    },
    // 중 (4)
    {
      difficulty: '중',
      prompt: '세상에서 가장 뜨거운 전화는 무엇일까요?',
      options: ['국제전화', '화상전화', '비밀전화', '무선전화'],
      answerIndex: 1,
      explanation: '화상전화! (화상 입을 정도로 뜨거우니까요 🔥📞)',
    },
    {
      difficulty: '중',
      prompt: '날마다 가슴 속에 시커먼 ‘흑심’을 품고 살아가는 것은?',
      options: ['자석', '연필', '지우개', '시계'],
      answerIndex: 1,
      explanation: '연필! (가운데 검은 연필심 = 흑심이 들어있으니까요 ✏️)',
    },
    {
      difficulty: '중',
      prompt: '아무리 얼굴이 예뻐도 절대 ‘미녀’라고 부를 수 없는 사람은?',
      options: ['공주', '미남', '모델', '배우'],
      answerIndex: 1,
      explanation: '미남! (남자니까 미녀라고 부를 수 없죠 😄)',
    },
    {
      difficulty: '중',
      prompt: '이름만 들어도 폭력배가 가장 많을 것 같은 나라는?',
      options: ['브라질', '칠레', '페루', '캐나다'],
      answerIndex: 1,
      explanation: '칠레! (“칠래?!” 하고 물어보는 것 같아서요 🥊)',
    },
    // 상 (1)
    {
      difficulty: '상',
      prompt: '1년 12달 중에서 ‘28일’이 들어있는 달은 모두 몇 개월일까요?',
      options: ['1개월 (2월만)', '6개월', '11개월', '12개월 모두'],
      answerIndex: 3,
      explanation: '12개월 모두! (1월부터 12월까지 모든 달에 28일은 다 들어있으니까요! 2월만 있는 게 아닙니다 📅)',
    },
  ],

  // 40) 네온 숨은그림찾기 (10라운드: 하5 / 중4 / 상1)
  'hidden-picture': [
    // 하 (5)
    {
      difficulty: '하',
      sceneId: 'hp1',
      targetEmoji: '🍎',
      targetName: '빨간 사과',
      targetCell: 7,
      prompt: '초록 숲속에 몰래 숨어 있는 [빨간 사과 🍎]는 몇 번 구역에 있을까요?',
      explanation: '7번 구역(왼쪽 아래)에 빨간 사과가 숨어 있었습니다!',
    },
    {
      difficulty: '하',
      sceneId: 'hp2',
      targetEmoji: '🐑',
      targetName: '아기 양',
      targetCell: 3,
      prompt: '밤하늘 별빛 사이에 숨어 있는 [아기 양 🐑]은 몇 번 구역에 있을까요?',
      explanation: '3번 구역(오른쪽 위)에서 아기 양을 찾으셨나요?',
    },
    {
      difficulty: '하',
      sceneId: 'hp3',
      targetEmoji: '🐟',
      targetName: '파란 물고기',
      targetCell: 5,
      prompt: '갈릴리 바다 물결 속에 숨어 있는 [물고기 🐟]는 몇 번 구역에 있을까요?',
      explanation: '5번 구역(정중앙)에 물고기가 헤엄치고 있었습니다!',
    },
    {
      difficulty: '하',
      sceneId: 'hp4',
      targetEmoji: '🕊️',
      targetName: '하얀 비둘기',
      targetCell: 9,
      prompt: '노아의 방주 동물들 사이에 숨어 있는 [하얀 비둘기 🕊️]는 몇 번 구역에 있을까요?',
      explanation: '9번 구역(오른쪽 아래)에 하얀 비둘기가 앉아 있었습니다!',
    },
    {
      difficulty: '하',
      sceneId: 'hp5',
      targetEmoji: '🎵',
      targetName: '찬양 음표',
      targetCell: 2,
      prompt: '다윗의 푸른 들판에 숨어 있는 [찬양 음표 🎵]는 몇 번 구역에 있을까요?',
      explanation: '2번 구역(가운데 위)에 음표가 떠 있었습니다!',
    },
    // 중 (4)
    {
      difficulty: '중',
      sceneId: 'hp6',
      targetEmoji: '👑',
      targetName: '황금 왕관',
      targetCell: 6,
      prompt: '예루살렘 시장 물건들 사이에 숨어 있는 [황금 왕관 👑]은 몇 번 구역에 있을까요?',
      explanation: '6번 구역(오른쪽 가운데)에 황금 왕관이 빛나고 있었습니다!',
    },
    {
      difficulty: '중',
      sceneId: 'hp7',
      targetEmoji: '🕯️',
      targetName: '작은 촛대',
      targetCell: 4,
      prompt: '성전 보물들 사이에 숨어 있는 [작은 촛대 🕯️]는 몇 번 구역에 있을까요?',
      explanation: '4번 구역(왼쪽 가운데)에 작은 촛대가 숨어 있었습니다!',
    },
    {
      difficulty: '중',
      sceneId: 'hp8',
      targetEmoji: '🔑',
      targetName: '황금 열쇠',
      targetCell: 8,
      prompt: '서재의 책과 두루마리 사이에 숨어 있는 [열쇠 🔑]는 몇 번 구역에 있을까요?',
      explanation: '8번 구역(가운데 아래)에 열쇠가 놓여 있었습니다!',
    },
    {
      difficulty: '중',
      sceneId: 'hp9',
      targetEmoji: '🏺',
      targetName: '만나 항아리',
      targetCell: 1,
      prompt: '광야 오아시스 주변에 숨어 있는 [만나 항아리 🏺]는 몇 번 구역에 있을까요?',
      explanation: '1번 구역(왼쪽 위)에 만나 항아리가 숨어 있었습니다!',
    },
    // 상 (1)
    {
      difficulty: '상',
      sceneId: 'hp10',
      targetEmoji: '💎',
      targetName: '작은 다이아몬드',
      targetCell: 5,
      prompt: '[고난이도] 수많은 보석과 별빛 속에 숨어 있는 [다이아몬드 💎]는 몇 번 구역에 있을까요?',
      explanation: '5번 구역(정중앙) 파란 보석들 사이에 다이아몬드가 숨어 있었습니다!',
    },
  ],
};
