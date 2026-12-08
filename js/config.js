/* ==========================================================================
   config.js — ✏️ 내 정보로 바꾸는 곳
   JavaScript가 쓰는 개인 설정은 이 파일 하나에만 모아 두었습니다.
   (HTML 안의 이름·소개 문구는 index.html에서 ✏️ 표시를 찾아 바꾸세요.)
   ========================================================================== */

const CONFIG = Object.freeze({
  // GitHub 아이디: Projects 섹션과 푸터의 GitHub 링크에 쓰입니다.
  githubUsername: 'SeungA-Ye',

  // 다른 사람 저장소를 포크(fork)한 것은 숨길지 여부
  excludeForks: true,

  // 카드로 보여 줄 최대 저장소 수 (최근 업데이트순)
  maxProjects: 12,

  // Hero 섹션 타이핑 효과 문구 (순서대로 돌아가며 나타납니다)
  typingPhrases: [
    '코디세이에서 개발을 배우는 엄마예요.',
    '바이브코딩에서 진짜 코딩으로.',
    '회계 전공자, 코드를 공부합니다.',
  ],

  // (선택) Formspree 주소. 예: 'https://formspree.io/f/abcdwxyz'
  // 비워 두면 실제로 보내지 않고 "보낸 척"만 하는 데모 모드로 동작합니다.
  formspreeEndpoint: '',
});
