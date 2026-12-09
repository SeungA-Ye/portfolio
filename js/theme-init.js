/* ==========================================================================
   theme-init.js — 테마를 가장 먼저 정하는 아주 작은 파일

   다른 스크립트처럼 defer로 연결합니다. defer 스크립트는 적힌 순서대로 실행되므로
   config.js, main.js보다 먼저 실행되어 <html data-theme>을 정해 둡니다.
   이 파일이 실행되기 전의 첫 화면은 CSS의 prefers-color-scheme 미디어 쿼리가
   시스템 다크 모드를 따르게 해서, 하얀 화면이 번쩍이는 것을 줄였습니다.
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
