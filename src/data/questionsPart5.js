/**
 * 문제 데이터 Part 5 (#41~#45 일반 청소년 게임 / #46·#47·#49 유초등학생 게임)
 * 기독교 성향 전혀 없는 8종 × 각 10문항 = 80문항 (난이도 하 5 · 중 4 · 상 1)
 */

export const QUESTIONS_PART_5 = {
  // 41) 청소년 상식 & 트렌드 퀴즈 (10문제: 하5 / 중4 / 상1)
  'youth-trend-quiz': [
    // 하 (5)
    {
      difficulty: '하',
      prompt: '우리나라에서 사용하는 비상전화(범죄 신고)와 화재·구급 신고 번호의 올바른 짝은?',
      options: ['112 - 119', '119 - 112', '114 - 112', '110 - 119'],
      answerIndex: 0,
      explanation: '경찰(범죄 신고)은 112, 소방서(화재·응급구조)는 119입니다.',
    },
    {
      difficulty: '하',
      prompt: '축구 경기에서 한 팀이 경기장에 동시에 뛸 수 있는 선수 수는(골키퍼 포함)?',
      options: ['9명', '10명', '11명', '12명'],
      answerIndex: 2,
      explanation: '축구는 한 팀당 11명(골키퍼 1명 + 필드 플레이어 10명)이 경기를 뜁니다.',
    },
    {
      difficulty: '하',
      prompt: '“가성비”에서 ‘가’와 ‘성’은 각각 무엇의 줄임말일까요?',
      options: ['가격 대비 성능', '가치 대비 성실', '가능한 성장 비율', '가장 성숙한 비율'],
      answerIndex: 0,
      explanation: '가성비는 “가격 대비 성능”의 줄임말입니다!',
    },
    {
      difficulty: '하',
      prompt: '태양계 행성 중 아름다운 고리(링)로 가장 유명한 여섯 번째 행성은?',
      options: ['화성', '목성', '토성', '금성'],
      answerIndex: 2,
      explanation: '얼음과 암석 조각으로 이루어진 뚜렷한 고리를 가진 행성은 토성입니다.',
    },
    {
      difficulty: '하',
      prompt: '우리나라 5만 원권 지폐에 그려져 있는 인물은 누구일까요?',
      options: ['세종대왕', '이순신', '신사임당', '유관순'],
      answerIndex: 2,
      explanation: '5만 원권 앞면 초상화의 주인공은 신사임당입니다. (1만 원권은 세종대왕)',
    },
    // 중 (4)
    {
      difficulty: '중',
      prompt: '인터넷·SNS에서 자주 쓰이는 “TMI”의 원래 영어 풀이는 무엇일까요?',
      options: ['Too Much Information', 'Time Management Idea', 'Total Media Index', 'Trendy Music Item'],
      answerIndex: 0,
      explanation: 'Too Much Information, 굳이 알지 않아도 될 너무 과한 정보라는 뜻입니다.',
    },
    {
      difficulty: '중',
      prompt: '식물이 빛 에너지를 이용해 물과 이산화탄소로 양분을 만드는 작용을 무엇이라 하나요?',
      options: ['증산 작용', '광합성', '호흡 작용', '삼투압'],
      answerIndex: 1,
      explanation: '식물 엽록체에서 빛을 이용해 포도당과 산소를 만드는 광합성 작용입니다.',
    },
    {
      difficulty: '중',
      prompt: '배드민턴에서 깃털이 달린 공의 정식 명칭은 무엇일까요?',
      options: ['셔틀콕', '스매시볼', '플라이볼', '트랙콕'],
      answerIndex: 0,
      explanation: '배드민턴 공은 “셔틀콕(Shuttlecock)”이라고 부릅니다.',
    },
    {
      difficulty: '중',
      prompt: '조선시대 세종대왕이 창제한 훈민정음(한글)이 처음 반포된 해는 몇 년인가요?',
      options: ['1392년', '1446년', '1492년', '1592년'],
      answerIndex: 1,
      explanation: '1443년에 창제하고 3년 뒤인 1446년에 반포했습니다.',
    },
    // 상 (1)
    {
      difficulty: '상',
      prompt: '모스 부호(Morse Code)에서 국제 조난 구조 신호 “SOS”는 어떻게 표현될까요?',
      options: ['··· — — — ···', '— — — ··· — — —', '· — · — · —', '··· ··· ···'],
      answerIndex: 0,
      explanation: 'S(짧은 신호 3번 ···) + O(긴 신호 3번 ———) + S(짧은 신호 3번 ···)입니다!',
    },
  ],

  // 42) 스피드 초성 퀴즈 배틀 (10문제: 하5 / 중4 / 상1)
  'youth-initial-consonant': [
    // 하 (5)
    {
      difficulty: '하',
      prompt: '초성 [ ㄸ ㅂ ㅇ ] · 힌트: 청소년 국민 간식! 매콤달콤한 붉은 소스',
      options: ['땅콩빵', '떡볶이', '뜨개질', '딸기우유'],
      answerIndex: 1,
      explanation: '국민 분식 간식 “떡볶이”입니다!',
    },
    {
      difficulty: '하',
      prompt: '초성 [ ㅅ ㅁ ㅌ ㅍ ] · 힌트: 지금 손에 들고 게임을 하고 있는 기계!',
      options: ['스탠드펜', '사물함표', '스마트폰', '소모품'],
      answerIndex: 2,
      explanation: '손 안의 작은 컴퓨터 “스마트폰”입니다!',
    },
    {
      difficulty: '하',
      prompt: '초성 [ ㅂ ㅎ ㄱ ] · 힌트: 하늘을 날아 해외여행 갈 때 타는 교통수단',
      options: ['비행기', '방학금', '보행기', '반환기'],
      answerIndex: 0,
      explanation: '하늘을 나는 “비행기”입니다!',
    },
    {
      difficulty: '하',
      prompt: '초성 [ ㅇ ㅅ ㅋ ㄹ ] · 힌트: 여름에 녹기 전에 먹어야 하는 달콤한 디저트',
      options: ['인스턴트', '오렌지컵', '아메리카노', '아이스크림'],
      answerIndex: 3,
      explanation: '시원하고 달콤한 “아이스크림”입니다!',
    },
    {
      difficulty: '하',
      prompt: '초성 [ ㄱ ㄷ ㄱ ㅎ ㄱ ] · 힌트: 중학교를 졸업하고 진학하는 곳',
      options: ['공동구역', '고등학교', '간단하게', '기도하기'],
      answerIndex: 1,
      explanation: '중학교 다음 단계인 “고등학교”입니다!',
    },
    // 중 (4)
    {
      difficulty: '중',
      prompt: '초성 [ ㅇ ㅇ ㅋ ㅍ ] · 힌트: 주말에 산이나 들로 텐트를 챙겨 떠나는 야외 여행',
      options: ['우주정거장', '유적관광', '야외캠핑', '응급구호'],
      answerIndex: 2,
      explanation: '텐트를 치고 자연을 즐기는 “야외캠핑(ㅇㅇㅋㅍ)”입니다!',
    },
    {
      difficulty: '중',
      prompt: '초성 [ ㅅ ㅈ ㅅ ㅇ ] · 힌트: 넉 자로 된 옛 한자 말 (예: 금상첨화, 일석이조)',
      options: ['상부상조', '산전수전', '시종일관', '사자성어'],
      answerIndex: 3,
      explanation: '네 글자로 이루어진 한자 숙어를 가리키는 “사자성어”입니다!',
    },
    {
      difficulty: '중',
      prompt: '초성 [ ㅇ ㄴ ㅈ ㅂ ] · 힌트: 배고플 때 체력을 빠르게 보충해 주는 초코·견과류 막대 간식',
      options: ['에너지바', '셀프결제', '무인정산', '온누리부'],
      answerIndex: 0,
      explanation: '간편하게 힘을 채워주는 간식 “에너지바(ㅇㄴㅈㅂ)”입니다!',
    },
    {
      difficulty: '중',
      prompt: '초성 [ ㄷ ㅅ ㄱ ㅂ ] · 힌트: 산에 올라갈 때 물과 간식을 넣어 등에 메는 가방',
      options: ['담배금지', '등산가방', '도시개발', '대성공법'],
      answerIndex: 1,
      explanation: '산행할 때 메는 “등산가방(ㄷㅅㄱㅂ)”입니다!',
    },
    // 상 (1)
    {
      difficulty: '상',
      prompt: '초성 [ ㅈ ㄱ ㅇ ㄴ ㅎ ] · 힌트: 지구의 평균 기온이 점점 높아지는 환경 문제',
      options: ['자전거여행', '중고안내함', '지구온난화', '전국연합회'],
      answerIndex: 2,
      explanation: '이산화탄소 증가 등으로 지구가 뜨거워지는 “지구온난화”입니다!',
    },
  ],

  // 43) 두뇌 풀가동! 암산 스피드 퀴즈 (10문제: 하5 / 중4 / 상1)
  'youth-math-speed': [
    // 하 (5)
    {
      difficulty: '하',
      prompt: '17 + 28 + 15 = ?',
      options: ['50', '58', '60', '62'],
      answerIndex: 2,
      explanation: '17 + 28 = 45, 45 + 15 = 60입니다!',
    },
    {
      difficulty: '하',
      prompt: '12 × 6 − 12 = ?',
      options: ['48', '60', '72', '84'],
      answerIndex: 1,
      explanation: '12 × 6 = 72이고, 72 − 12 = 60 (즉 12 × 5)입니다!',
    },
    {
      difficulty: '하',
      prompt: '100 − 37 − 23 = ?',
      options: ['30', '40', '45', '50'],
      answerIndex: 1,
      explanation: '37 + 23 = 60이므로 100 − 60 = 40입니다!',
    },
    {
      difficulty: '하',
      prompt: '25 × 4 + 19 = ?',
      options: ['109', '119', '129', '139'],
      answerIndex: 1,
      explanation: '25 × 4 = 100에 19를 더하면 119입니다!',
    },
    {
      difficulty: '하',
      prompt: '편의점에서 1,500원짜리 음료수 3개를 사고 5,000원을 냈을 때 거스름돈은?',
      options: ['300원', '500원', '700원', '1,000원'],
      answerIndex: 1,
      explanation: '1,500 × 3 = 4,500원이므로 거스름돈은 500원입니다!',
    },
    // 중 (4)
    {
      difficulty: '중',
      prompt: '정가 20,000원짜리 티셔츠를 30% 할인 판매할 때 가격은?',
      options: ['12,000원', '13,000원', '14,000원', '15,000원'],
      answerIndex: 2,
      explanation: '20,000원의 30%는 6,000원 할인이므로 14,000원입니다!',
    },
    {
      difficulty: '중',
      prompt: '시속 60km로 달리는 버스가 2시간 30분 동안 이동한 거리는?',
      options: ['120km', '135km', '150km', '180km'],
      answerIndex: 2,
      explanation: '60km/h × 2.5시간 = 150km입니다!',
    },
    {
      difficulty: '중',
      prompt: '1부터 10까지의 자연수를 모두 더하면 얼마일까요?',
      options: ['45', '50', '55', '60'],
      answerIndex: 2,
      explanation: '(1+10)×10÷2 = 55입니다!',
    },
    {
      difficulty: '중',
      prompt: '15 × 15 − 14 × 14 = ?',
      options: ['19', '25', '29', '31'],
      answerIndex: 2,
      explanation: '합차 공식 (15+14)(15−14) = 29 × 1 = 29 (225 − 196 = 29)입니다!',
    },
    // 상 (1)
    {
      difficulty: '상',
      prompt: '어떤 수에 3을 곱한 뒤 7을 뺐더니 50이 되었습니다. 처음 어떤 수는?',
      options: ['17', '19', '21', '23'],
      answerIndex: 1,
      explanation: '50 + 7 = 57, 57 ÷ 3 = 19입니다!',
    },
  ],

  // 44) 청소년 밸런스 게임 (100인 통계 · 10라운드)
  'youth-balance-telepathy': [
    {
      difficulty: '하',
      prompt: '[밸런스 1/10] 평생 단 하나만 끊어야 한다면?',
      options: ['평생 탄산음료 끊기', '평생 라면 끊기', '평생 치킨 끊기', '평생 아이스크림 끊기'],
      hint: '우리 팀원들이 가장 많이 선택할 것 같은 항목을 골라보세요!',
    },
    {
      difficulty: '하',
      prompt: '[밸런스 2/10] 초능력을 딱 하나 가질 수 있다면?',
      options: ['어디든 순간이동', '투명인간 되기', '모든 외국어 마스터', '하늘 날기'],
      hint: '우리 팀 텔레파시로 1가지를 맞춰보세요!',
    },
    {
      difficulty: '하',
      prompt: '[밸런스 3/10] 겨울 vs 여름 최애 계절 음식은?',
      options: ['겨울 붕어빵·호떡', '겨울 따끈한 어묵국물', '여름 팥빙수', '여름 시원한 수박'],
      hint: '팀원들이 가장 많이 고를 간식은?',
    },
    {
      difficulty: '하',
      prompt: '[밸런스 4/10] 주말 하루 종일 자유시간이 생긴다면?',
      options: ['침대에서 푹 잠자기', '친구들과 카페·놀기', '유튜브·영화 몰아보기', '운동·산책하기'],
      hint: '친구들이 제일 좋아할 주말 플랜은?',
    },
    {
      difficulty: '하',
      prompt: '[밸런스 5/10] 탕수육 먹을 때 나의 선택은?',
      options: ['무조건 찍먹!', '달달한 부먹!', '상관없다 다 먹음', '짬뽕에 집중한다'],
      hint: '우리 팀의 탕수육 국룰을 맞춰보세요!',
    },
    {
      difficulty: '중',
      prompt: '[밸런스 6/10] 타임머신이 있다면 가보고 싶은 시대는?',
      options: ['100년 뒤 미래', '10년 전 어린 시절', '공룡 살던 쥐라기', '조선시대'],
      hint: '우리 팀이 가장 가고 싶어할 시간 여행지는?',
    },
    {
      difficulty: '중',
      prompt: '[밸런스 7/10] 민트초코 vs 파인애플 피자, 내 취향과 가장 먼 것은?',
      options: ['민트초코 호!', '민트초코 불호!', '파인애플 피자 호!', '둘 다 잘 먹음!'],
      hint: '팀원들의 입맛 성향을 예측해보세요!',
    },
    {
      difficulty: '중',
      prompt: '[밸런스 8/10] 갑자기 100만 원 용돈이 생겼다면 가장 먼저 할 일은?',
      options: ['맛있는 거 쏘기', '갖고 싶던 전자기기·옷 사기', '통장에 저축하기', '여행 가기'],
      hint: '우리 팀의 소비 스타일을 맞춰보세요!',
    },
    {
      difficulty: '중',
      prompt: '[밸런스 9/10] 아침형 인간 vs 저녁형 인간?',
      options: ['완전 아침형', '완전 올빼미형', '낮잠이 최고', '수면시간 무관'],
      hint: '청소년·팀원들에게 가장 많은 타입은?',
    },
    {
      difficulty: '상',
      prompt: '[파이널 밸런스 10/10] 다시 태어난다면 선택할 재능은?',
      options: ['노래·춤 만렙 아이돌급', '공부·두뇌 천재', '운동신경 국가대표급', '재치 만점 유머감각'],
      hint: '마지막 라운드! 팀원들의 마음을 100% 하나로 모아보세요!',
    },
  ],

  // 45) 세계 국기 & 수도 맞히기 (10문제: 하5 / 중4 / 상1)
  'youth-flag-world': [
    // 하 (5)
    {
      difficulty: '하',
      emojis: '🇰🇷',
      hint: '태극기가 상징인 우리나라이자 K-POP의 고향, 수도는 서울!',
      options: ['대한민국', '일본', '중국', '베트남'],
      answerIndex: 0,
      explanation: '대한민국의 국기 태극기입니다!',
    },
    {
      difficulty: '하',
      emojis: '🇺🇸',
      hint: '성조기! 50개의 별과 13개의 줄무늬가 있는 나라의 수도는?',
      options: ['뉴욕', '로스앤젤레스', '워싱턴 D.C.', '시카고'],
      answerIndex: 2,
      explanation: '미국의 수도는 뉴욕이 아니라 워싱턴 D.C.입니다!',
    },
    {
      difficulty: '하',
      emojis: '🇫🇷',
      hint: '파랑·하양·빨강 삼색기! 에펠탑과 루브르 박물관이 있는 나라는?',
      options: ['이탈리아', '프랑스', '네덜란드', '벨기에'],
      answerIndex: 1,
      explanation: '에펠탑의 나라 프랑스(수도: 파리)입니다!',
    },
    {
      difficulty: '하',
      emojis: '🇨🇦',
      hint: '가운데 빨간 단풍잎(메이플 리프)이 그려진 북아메리카의 큰 나라!',
      options: ['오스트리아', '캐나다', '스위스', '덴마크'],
      answerIndex: 1,
      explanation: '단풍잎 국기의 주인공 캐나다(수도: 오타와)입니다!',
    },
    {
      difficulty: '하',
      emojis: '🇧🇷',
      hint: '초록 배경에 노란 마름모와 파란 지구본! 축구 강국 남미 나라',
      options: ['아르헨티나', '브라질', '포르투갈', '멕시코'],
      answerIndex: 1,
      explanation: '삼바와 축구의 나라 브라질입니다!',
    },
    // 중 (4)
    {
      difficulty: '중',
      emojis: '🇬🇧',
      hint: '유니언 잭(Union Jack)으로 불리는 이 나라의 수도는 런던!',
      options: ['영국', '아일랜드', '호주', '뉴질랜드'],
      answerIndex: 0,
      explanation: '영국(United Kingdom)의 국기 유니언 잭입니다!',
    },
    {
      difficulty: '중',
      emojis: '🇦🇺',
      hint: '오페라 하우스와 캥거루, 남십자성이 그려진 오세아니아의 나라! 수도는 캔버라!',
      options: ['뉴질랜드', '호주(오스트레일리아)', '피지', '영국'],
      answerIndex: 1,
      explanation: '호주의 수도는 시드니가 아니라 캔버라입니다!',
    },
    {
      difficulty: '중',
      emojis: '🇪🇬',
      hint: '피라미드와 스핑크스, 나일강이 있는 북아프리카 나라의 수도는?',
      options: ['카이로', '케이프타운', '나이로비', '아테네'],
      answerIndex: 0,
      explanation: '이집트의 수도는 카이로입니다!',
    },
    {
      difficulty: '중',
      emojis: '🇨🇭',
      hint: '정사각형 빨간 바탕에 흰색 십자 모양! 알프스 산맥과 시계로 유명한 나라',
      options: ['스웨덴', '스위스', '노르웨이', '핀란드'],
      answerIndex: 1,
      explanation: '영세중립국 스위스(수도: 베른)입니다!',
    },
    // 상 (1)
    {
      difficulty: '상',
      emojis: '🇹🇷',
      hint: '빨간 바탕에 흰 초승달과 별! 동양과 서양을 잇는 이 나라(옛 터키)의 수도는?',
      options: ['이스탄불', '앙카라', '이즈미르', '부쿠레슈티'],
      answerIndex: 1,
      explanation: '튀르키예의 가장 큰 도시는 이스탄불이지만, 정식 수도는 앙카라입니다!',
    },
  ],

  // 46) 유초등: 동물 소리 & 짝꿍 맞히기 (10문제: 하5 / 중4 / 상1)
  'kids-animal-sound': [
    // 하 (5)
    {
      difficulty: '하',
      prompt: '“멍멍!” 꼬리를 살랑살랑 흔들며 주인을 반기는 귀여운 동물은?',
      options: ['고양이', '강아지', '토끼', '병아리'],
      answerIndex: 1,
      explanation: '멍멍 짖는 귀여운 강아지(🐶)입니다!',
    },
    {
      difficulty: '하',
      prompt: '“음메~” 얼룩무늬 몸에 맛있는 우유를 주는 동물은?',
      options: ['돼지', '젖소', '말', '양'],
      answerIndex: 1,
      explanation: '음메~ 우는 젖소(🐮)입니다!',
    },
    {
      difficulty: '하',
      prompt: '“꼬끼오~!” 아침마다 해가 뜨면 일찍 일어나 울어주는 새는?',
      options: ['오리', '수탉', '참새', '부엉이'],
      answerIndex: 1,
      explanation: '아침을 알리는 수탉(🐓)입니다!',
    },
    {
      difficulty: '하',
      prompt: '“개굴개굴!” 비 오는 날 연못에서 폴짝폴짝 뛰어다니는 동물은?',
      options: ['개구리', '거북이', '다람쥐', '너구리'],
      answerIndex: 0,
      explanation: '연못에서 폴짝 뛰는 개구리(🐸)입니다!',
    },
    {
      difficulty: '하',
      prompt: '“야옹~” 생선을 좋아하고 보드라운 털을 가진 동물은?',
      options: ['고양이', '여우', '사자', '곰'],
      answerIndex: 0,
      explanation: '야옹~ 우는 고양이(🐱)입니다!',
    },
    // 중 (4)
    {
      difficulty: '중',
      prompt: '목이 아주 길어서 높은 나뭇잎도 쭉 뻗어 맛있게 먹는 동물은?',
      options: ['코끼리', '기린', '하마', '얼룩말'],
      answerIndex: 1,
      explanation: '길쭉한 목을 가진 기린(🦒)입니다!',
    },
    {
      difficulty: '중',
      prompt: '배 주머니 속에 아기를 쏙 넣고 깡충깡충 뛰어다니는 동물은?',
      options: ['코알라', '캥거루', '판다', '알파카'],
      answerIndex: 1,
      explanation: '주머니가 있는 호주 동물 캥거루(🦘)입니다!',
    },
    {
      difficulty: '중',
      prompt: '긴 코로 물을 쭉 빨아들여 등에 샤워도 하고 큰 귀를 펄럭이는 동물은?',
      options: ['코뿔소', '코끼리', '하마', '물개'],
      answerIndex: 1,
      explanation: '긴 코를 가진 코끼리(🐘)입니다!',
    },
    {
      difficulty: '중',
      prompt: '밤에 눈이 동그랗고 크게 뜨여 “부엉부엉” 우는 새는?',
      options: ['독수리', '부엉이', '비둘기', '펭귄'],
      answerIndex: 1,
      explanation: '밤에 활동하는 멋진 부엉이(🦉)입니다!',
    },
    // 상 (1)
    {
      difficulty: '상',
      prompt: '새이지만 날지 못하고 남극의 차가운 얼음 위에서 뒤뚱뒤뚱 걷고 수영을 잘하는 동물은?',
      options: ['타조', '펭귄', '갈매기', '백조'],
      answerIndex: 1,
      explanation: '남극의 수영 선수 펭귄(🐧)입니다!',
    },
  ],

  // 47) 유초등: 반짝반짝 색깔·자연 OX 퀴즈 (10문제: 하5 / 중4 / 상1)
  'kids-color-match': [
    // 하 (5)
    {
      difficulty: '하',
      prompt: '잘 익은 바나나는 노란색이고, 수박 속은 빨간색입니다.',
      answer: 'O',
      explanation: 'O! 노란 바나나(🍌)와 빨간 수박(🍉)이 맞아요!',
    },
    {
      difficulty: '하',
      prompt: '코끼리는 개미보다 몸집이 훨씬 작습니다.',
      answer: 'X',
      explanation: 'X! 코끼리가 개미보다 훨씬 크답니다!',
    },
    {
      difficulty: '하',
      prompt: '신호등의 초록불이 켜지면 “건너가세요”라는 뜻입니다.',
      answer: 'O',
      explanation: 'O! 빨간불은 멈춤, 초록불은 건너가기(좌우 살피고 건너기)예요!',
    },
    {
      difficulty: '하',
      prompt: '달팽이는 등 위에 단단한 껍데기(집)를 메고 다닙니다.',
      answer: 'O',
      explanation: 'O! 달팽이(🐌)는 자기 집을 등에 지고 천천히 기어다녀요!',
    },
    {
      difficulty: '하',
      prompt: '물고기는 땅 위에서 달리기 시합을 가장 잘하는 동물입니다.',
      answer: 'X',
      explanation: 'X! 물고기는 물속에서 수영(헤엄)을 잘해요!',
    },
    // 중 (4)
    {
      difficulty: '중',
      prompt: '비 온 뒤 하늘에 뜨는 무지개는 보통 빨주노초파남보 7가지 색깔로 부릅니다.',
      answer: 'O',
      explanation: 'O! 빨강·주황·노랑·초록·파랑·남색·보라 일곱 빛깔 무지개(🌈)예요!',
    },
    {
      difficulty: '중',
      prompt: '물감에서 빨간색과 노란색을 섞으면 파란색이 됩니다.',
      answer: 'X',
      explanation: 'X! 빨강 + 노랑을 섞으면 주황색이 된답니다!',
    },
    {
      difficulty: '중',
      prompt: '꿀벌은 꽃에서 꿀을 모아 벌집에 달콤한 꿀을 만듭니다.',
      answer: 'O',
      explanation: 'O! 부지런한 꿀벌(🐝)이 맛있는 꿀을 만들어요!',
    },
    {
      difficulty: '중',
      prompt: '1주일은 월·화·수·목·금·토·일 모두 합쳐 7일입니다.',
      answer: 'O',
      explanation: 'O! 일주일은 모두 7일이에요!',
    },
    // 상 (1)
    {
      difficulty: '상',
      prompt: '문어는 다리가 모두 10개이고, 오징어는 다리가 8개입니다.',
      answer: 'X',
      explanation: 'X! 반대예요~ 문어(🐙)가 다리 8개, 오징어(🦑)가 다리 10개입니다!',
    },
  ],

  // 49) 유초등: 과일이 모두 몇 개일까요? (10문제: 하5 / 중4 / 상1)
  'kids-count-fruits': [
    // 하 (5)
    {
      difficulty: '하',
      emojis: '🍓 🍓 🍓 🍓',
      hint: '새콤달콤 딸기가 모두 몇 개인지 세어보세요!',
      options: ['3개', '4개', '5개', '6개'],
      answerIndex: 1,
      explanation: '딸기 1, 2, 3, 4! 모두 4개입니다!',
    },
    {
      difficulty: '하',
      emojis: '🍎 🍎 🍎 + 🍎 🍎',
      hint: '빨간 사과가 3개랑 2개! 다 합치면 몇 개일까요?',
      options: ['4개', '5개', '6개', '7개'],
      answerIndex: 1,
      explanation: '3 + 2 = 모두 5개입니다!',
    },
    {
      difficulty: '하',
      emojis: '🍌 🍌 🍌 🍌 🍌 🍌',
      hint: '노란 바나나가 모두 몇 개일까요?',
      options: ['5개', '6개', '7개', '8개'],
      answerIndex: 1,
      explanation: '하나씩 세어보면 모두 6개입니다!',
    },
    {
      difficulty: '하',
      emojis: '🍊 🍊 + 🍋 🍋 🍋',
      hint: '귤 2개와 레몬 3개! 과일이 모두 몇 개일까요?',
      options: ['4개', '5개', '6개', '7개'],
      answerIndex: 1,
      explanation: '2 + 3 = 모두 5개입니다!',
    },
    {
      difficulty: '하',
      emojis: '🍉 🍉 🍉',
      hint: '커다란 수박 조각이 몇 개인가요?',
      options: ['2개', '3개', '4개', '5개'],
      answerIndex: 1,
      explanation: '수박 1, 2, 3! 모두 3개입니다!',
    },
    // 중 (4)
    {
      difficulty: '중',
      emojis: '🍇 🍇 🍇 🍇 🍇 🍇 🍇',
      hint: '보라색 포도가 몇 송이인지 꼼꼼히 세어보세요!',
      options: ['6송이', '7송이', '8송이', '9송이'],
      answerIndex: 1,
      explanation: '1, 2, 3, 4, 5, 6, 7! 모두 7송이입니다!',
    },
    {
      difficulty: '중',
      emojis: '🍑 🍑 🍑 🍑 + 🍐 🍐 🍐 🍐',
      hint: '복숭아 4개랑 배 4개! 모두 몇 개일까요?',
      options: ['6개', '7개', '8개', '9개'],
      answerIndex: 2,
      explanation: '4 + 4 = 모두 8개입니다!',
    },
    {
      difficulty: '중',
      emojis: '🍍 🍍 🍍 + 🥝 🥝 🥝 + 🍒 🍒 🍒',
      hint: '세 종류 과일이 3개씩 있어요! 다 합하면 몇 개?',
      options: ['7개', '8개', '9개', '10개'],
      answerIndex: 2,
      explanation: '3 + 3 + 3 = 모두 9개입니다!',
    },
    {
      difficulty: '중',
      emojis: '🍓 🍓 🍓 🍓 🍓 + 🍎 🍎 🍎 🍎 🍎',
      hint: '딸기 5개와 사과 5개! 합치면 모두 몇 개일까요?',
      options: ['8개', '9개', '10개', '11개'],
      answerIndex: 2,
      explanation: '5 + 5 = 모두 10개입니다!',
    },
    // 상 (1)
    {
      difficulty: '상',
      emojis: '🍎 🍌 🍎 🍌 🍎 🍌 🍎 🍌 🍎 🍌 🍎 🍌',
      hint: '사과랑 바나나가 번갈아 있네요! 전부 합쳐서 몇 개일까요?',
      options: ['10개', '11개', '12개', '13개'],
      answerIndex: 2,
      explanation: '사과 6개 + 바나나 6개 = 모두 12개입니다!',
    },
  ],
};
