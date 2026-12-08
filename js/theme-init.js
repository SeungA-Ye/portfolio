/* ==========================================================================
   theme-init.js — 화면이 그려지기 전에 테마를 먼저 정하는 아주 작은 파일

   왜 이 파일만 defer가 없나요?
   defer 스크립트는 HTML을 다 읽은 "뒤"에 실행됩니다. 그 사이 브라우저는
   기본(라이트) 테마로 화면을 한 번 그려 버리기 때문에, 다크 모드 사용자는
   새로고침할 때마다 하얀 화면이 번쩍이는 것(FOUC)을 보게 됩니다.
   그래서 테마를 결정하는 이 몇 줄만 <head>에서 바로 실행합니다.
   ========================================================================== */

(() => {
  const root = document.documentElement;

  // JS가 동작한다는 표시: CSS는 이 클래스가 있을 때만 스크롤 애니메이션용으로 요소를 숨깁니다.
  root.classList.add('js');

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('theme');
  } catch (error) {
    // 사생활 보호 모드 등에서 localStorage를 못 쓰면 시스템 설정을 따릅니다.
  }

  // 1순위: 사용자가 직접 고른 테마(localStorage) / 2순위: 운영체제 다크 모드 설정
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isValidTheme = savedTheme === 'light' || savedTheme === 'dark';

  root.dataset.theme = isValidTheme ? savedTheme : prefersDark ? 'dark' : 'light';
})();
