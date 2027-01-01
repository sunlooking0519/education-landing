export const site = {
  brand: "모두의 AI 교육노트",
  url: "https://sunlooking0519.github.io/education-landing/",
  description: "유아부터 시니어까지. 학교와 기관의 목표와 학습자 수준에 맞춰 AI·디지털 교육을 기획하고 운영합니다.",
  blog: "https://blog.naver.com/aiedunote",
  instagram: "https://www.instagram.com/aiedu.note/",
  phone: "010-9646-0519",
};

export const programs = [
  { id: "kids", cover: { image: "program-elementary.webp", size: [840, 657], alt: "모니터에서 블록을 조립하고 로봇을 움직이는 실습" }, audience: "유아·초등", title: "첫 코딩과 AI 창작", summary: "놀이로 순서를 익히고 블록코딩으로 내 이야기를 표현합니다.", goal: "순서와 조건을 바꾸며 결과가 어떻게 달라지는지 설명하기", activities: "화살표 카드 미션, 코디니 블록코딩, AI 그림과 이야기 만들기", format: "연령별 체험형 또는 학급 실습형, 차시는 협의", output: "블록코딩 작품 또는 그림 이야기", equipment: "활동 카드, 태블릿이나 PC, 인터넷", image: "result-career.webp", alt: "교실 바닥에 준비한 코딩 체험 교구와 주행 매트", size: [1090,614], related: "career" },
  { id: "gaat", cover: { image: "lesson-1.webp", size: [1220, 687], alt: "상지여중에서 교과 탐구 질문을 설명하는 강사" }, audience: "중·고등", title: "GAAT 교과연계 탐구", summary: "교과에서 질문을 찾고 AI가 제시한 정보의 출처를 확인합니다.", goal: "확인한 근거를 바탕으로 탐구 결과를 자신의 말로 설명하기", activities: "탐구 질문·프롬프트 설계, 자료 비교와 검증, 보고서·발표자료 작성", format: "학교 방문 실습, 상지여중 사례는 9차시", output: "탐구보고서·발표자료, 특성화고는 전공 연계 취업 포트폴리오", equipment: "학생용 PC 또는 태블릿, 인터넷, 학교와 협의한 AI 도구", image: "sangji.webp", alt: "태블릿과 활동지로 자료를 확인하는 상지여중 모둠", size: [1400,788], related: "gaat" },
  { id: "career", cover: { image: "curriculum-career-camp.webp", size: [1090, 613], alt: "경기장에 모여 로봇 축구를 실습하는 학생들" }, audience: "미래 진로·직업 체험", title: "미래직업캠프와 메이커", summary: "로봇, 자율주행, 드론과 아두이노를 직접 다루며 직업을 탐색합니다.", goal: "기술이 쓰이는 일을 경험하고 미션을 해결하기", activities: "로봇·자율주행 미션, 드론 체험, 스마트 키트 조립, 센서와 아두이노 코딩", format: "순환 부스 또는 집중 캠프, 메이커는 주제에 따라 2·4·6시간", output: "미션 기록 또는 센서와 코딩을 적용한 작품", equipment: "프로그램별 교구, PC나 태블릿, 활동에 맞는 실습 공간", image: "curriculum-maker.webp", alt: "아두이노 보드와 팬을 연결한 메이커 실습 교구", size: [614,1090], related: "career" },
  { id: "university", cover: { image: "program-university.webp", size: [840, 473], alt: "컴퓨터 실습실에서 진행하는 대학 수업" }, audience: "대학", title: "생성형 AI 실무와 AICE 대비", summary: "학업과 취업에 쓰는 문서·콘텐츠를 만들고 AI 활용 능력을 점검합니다.", goal: "전공 과제와 취업 준비에 활용할 결과물 만들기", activities: "프롬프트, 자료 검색, 보고서·발표자료 제작, AICE 시험 대비", format: "비교과 실습·자격 대비, 우석대학교 사례는 캠퍼스별 12시간", output: "보고서·발표자료와 모의문제 풀이 기록", equipment: "개인별 PC, 인터넷, 과정별 계정과 시험 환경", image: "result-university.webp", alt: "대학 AICE Generative 과정 운영안 일부", size: [1090,570], related: "university" },
  { id: "teachers", cardImage: "teacher-training.webp", cover: { image: "program-institutional.webp", size: [840, 473], alt: "기관 교육에서 로봇을 조종하는 활동" }, audience: "교원·기관", title: "교원 연수와 기관 AI 실무", summary: "수업 활동지나 안내문을 만들고 반복 업무에 AI를 활용합니다.", goal: "수업이나 업무에 바로 써 볼 문서 한 장 완성하기", activities: "AI로 초안 작성, 학습자 눈높이에 맞춘 수정, 일정·준비물과 출처 검토", format: "학교·기관의 연수 목적과 시간에 맞춰 협의", output: "수업 활동지 또는 기관 안내문", equipment: "PC, 인터넷, 기관이 승인한 AI 도구", image: "classroom.webp", alt: "강사가 교실에서 AI 활용 수업을 설명하는 모습", size: [1400,788], related: "gaat" },
  { id: "senior", cover: { image: "curriculum-senior.webp", size: [1090, 614], alt: "강의실에서 화면을 보며 디지털 기기 사용법을 배우는 모습" }, audience: "성인·시니어", title: "AI·디지털 생활교육", summary: "스마트폰, 키오스크, 디지털 금융과 AI 창작을 천천히 실습합니다.", goal: "자주 쓰는 디지털 기능을 자신의 기기에서 다시 해 보기", activities: "카카오톡 사진 보내기, 키오스크 주문·취소, 모의 간편결제와 피싱 예방, AI 동화책", format: "주제별 6차시 제안, 참여자 수준에 맞춰 협의", output: "생활 기능 실습 기록, 창작 과정은 동화 전자책", equipment: "스마트폰, 인터넷, 주제별 키오스크 실습 기기 또는 태블릿" },
];

export const cases = [
  { id: "gaat", title: "원주 상지여자중학교 교과 탐구 수업", label: "중학생 · 학교 방문형 · 9차시", program: "gaat", image: "sangji.webp", alt: "상지여중 교과 탐구 수업에서 모둠별로 태블릿과 활동지를 사용하는 모습", size: [1400,788], summary: "교과서에서 배운 내용을 바탕으로 탐구 주제를 정하고, 생성형 AI를 활용해 자료를 조사한 뒤 자신의 생각을 발표했습니다.", detail: "동맥과 정맥의 위치가 바뀌면 어떻게 되는지, 우리가 밟는 흙은 어떻게 만들어지는지 질문을 정했습니다. 교과서와 공개 자료로 AI가 제시한 정보를 검토하고, 확인한 개념을 자신의 말로 발표했습니다.", output: "교과 탐구보고서와 발표자료", blog: "224529389942" },
  { id: "career", title: "초등 자율주행과 로봇 체험", label: "초등 · 진로체험", program: "career", image: "result-career.webp", alt: "로봇과 자율주행을 체험할 수 있도록 준비한 주행 매트와 교구", size: [1090,614], summary: "주행 매트와 로봇 경기장을 활용해 교구를 조작하고 이동 경로를 살펴봤습니다.", detail: "로봇의 동작을 직접 제어하고, 정해진 코스를 따라 움직이도록 조작하며 기술이 활용되는 직업을 살펴봤습니다.", output: "교구 조작과 주행 미션" },
  { id: "university", title: "우석대학교 생성형 AI 실습", label: "재학생 · 두 캠퍼스 · 캠퍼스별 12시간", program: "university", summary: "한방메디테크 분야 재학생이 생성형 AI 실습과 AICE Generative 시험 유형별 문제 풀이를 진행했습니다.", detail: "프롬프트와 문서 작성, 콘텐츠 제작을 실습하고 모의문제와 오답을 검토했습니다. 운영 결과보고서에는 특별시험 응시자 15명이 기록되어 있습니다.", output: "생성형 AI 실습 결과와 시험 대비 기록" },
];

export const posts = [
  { id: "224514043875", category: "AI·디지털 교육 자료", title: "챗GPT 질문하는 법", summary: "처음 써 보는 사람도 따라 할 수 있는 질문 예시 세 가지.", image: "blog-questions.svg" },
  { id: "224517784016", category: "교육 프로그램", title: "생성형 AI 수행평가와 탐구보고서", summary: "과제의 주제를 탐구 질문으로 바꾸고 결과를 정리하는 방법.", image: "blog-inquiry.svg" },
  { id: "224530526022", category: "AI·디지털 교육 자료", title: "챗GPT가 알려준 논문과 출처 확인하기", summary: "논문 제목과 저자를 찾고 원문에서 인용 내용을 확인하는 방법.", image: "blog-sources.svg" },
];

export const faq = [
  ["교육비는 어떻게 정하나요?", "대상, 인원, 시간, 장소와 교구 사용 여부를 확인해 과정과 견적을 안내합니다. 예산이 미정이어도 상담할 수 있습니다."],
  ["한 학급만 신청할 수 있나요?", "한 학급, 동아리 또는 기관 단위로 상담할 수 있습니다. 프로그램에 맞는 최소 인원은 상담에서 확인합니다."],
  ["수업은 몇 차시인가요?", "단기 체험부터 여러 차시 실습까지 가능합니다. 희망 시간과 활동 목표에 맞춰 차시를 협의합니다."],
  ["컴퓨터실이 꼭 필요한가요?", "교구형과 컴퓨터 실습형의 준비물이 다릅니다. 학교나 기관의 PC·태블릿과 인터넷 환경을 먼저 확인합니다."],
  ["기기나 교구를 대여할 수 있나요?", "보유 장비와 수업 규모를 기준으로 교구 준비 방법과 기기 대여 가능 여부를 상담합니다."],
  ["어느 지역까지 방문하나요?", "희망 지역과 일정을 알려주시면 출강 가능 여부를 확인해 안내합니다."],
  ["교육계획서나 견적서를 받을 수 있나요?", "교육 대상, 목적, 희망 일정을 확인한 후 과정 구성과 견적을 협의합니다."],
  ["교직원 연수도 가능한가요?", "수업자료 제작, 생성형 AI 활용, 업무 문서 작성 등 기관의 목표에 맞춰 연수를 상담할 수 있습니다."],
];
