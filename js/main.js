/* ==========================================================================
   main.js — 포트폴리오의 모든 동작

   모든 기능이 같은 흐름을 따릅니다.

     ① 이벤트(event)  →  ② 상태(state) 변경  →  ③ 화면 그리기(render)

   - state      : 화면을 결정하는 데이터. 아래 state 객체 한 곳에 모읍니다.
   - setXxx()   : 상태를 바꾸는 함수. 바꾼 뒤 renderXxx()를 부릅니다.
   - renderXxx(): 지금 상태를 읽어서 화면(DOM)에 반영합니다.
   ========================================================================== */

/* ---------- 0. 설정값 (README에 적은 기준값) ---------- */
const GITHUB_USERNAME = 'SeungA-Ye';
const NAV_SCROLLED_THRESHOLD = 60; // px: 이만큼 내려가면 네비게이션 배경 변경
const SCROLL_TOP_THRESHOLD = 300; // px: 이만큼 내려가면 '맨 위로' 버튼 표시
const REVEAL_THRESHOLD = 0.2; // 요소가 20% 보이면 등장 애니메이션
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // "글자@글자.글자" 모양인지 검사
const FORMSPREE_ENDPOINT = ''; // (보너스) Formspree 주소를 넣으면 실제로 전송됩니다
const TYPING_PHRASES = [
  'AI로 실제 서비스를 만들고 운영해요.',
  '바이브코딩에서 진짜 코딩으로.',
  '회계 전공자, 숫자로 판단합니다.',
];

/* ---------- 1. 상태: 화면을 결정하는 데이터 ---------- */
const state = {
  theme: 'light', // 'light' | 'dark'
  menuOpen: false, // 햄버거 메뉴가 열려 있는지
  projects: { status: 'loading', items: [] }, // 'loading' | 'success' | 'empty' | 'error'
  filter: 'all', // 선택한 언어 필터
};

/* ---------- 2. DOM 요소 선택 ---------- */
const root = document.documentElement; // <html> 태그
const header = document.querySelector('.site-header');
const navToggle = document.querySelector('.nav__toggle');
const navMenu = document.querySelector('#nav-menu');
const themeToggle = document.querySelector('.theme-toggle');
const scrollTopButton = document.querySelector('.scroll-top');
const filterBar = document.querySelector('#project-filters');
const projectsStatus = document.querySelector('#projects-status');
const projectsGrid = document.querySelector('#projects-grid');
const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
const typingText = document.querySelector('#typing-text');

// GitHub에서 받은 글자를 innerHTML에 넣기 전에, < > 같은 기호를 글자로 바꿔
// 저장소 설명 안의 기호가 HTML 태그로 해석되지 않게 막습니다.
const escapeHTML = (text) =>
  String(text).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

/* ==========================================================================
   흐름 1. 다크 모드: 클릭 → state.theme 변경 + 저장 → 전체 색 변경
   ========================================================================== */
const renderTheme = () => {
  // <html data-theme="dark">가 되면 CSS의 [data-theme="dark"] 변수들이 적용됩니다.
  root.dataset.theme = state.theme;
};

const setTheme = (theme) => {
  state.theme = theme;
  localStorage.setItem('theme', theme); // 새로고침해도 기억하도록 저장
  renderTheme();
};

themeToggle.addEventListener('click', () => {
  setTheme(state.theme === 'dark' ? 'light' : 'dark');
});

// 처음 열 때 테마 정하기: 1순위 저장된 값, 2순위 운영체제 설정(보너스: prefers-color-scheme)
const loadTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  state.theme = savedTheme || (prefersDark ? 'dark' : 'light');
  renderTheme();
};

/* ==========================================================================
   흐름 2. 햄버거 메뉴: 클릭 → state.menuOpen 변경 → .active 붙이기/떼기
   ========================================================================== */
const renderMenu = () => {
  // toggle의 두 번째 값이 true면 클래스를 붙이고, false면 뗍니다.
  navMenu.classList.toggle('active', state.menuOpen);
  navToggle.classList.toggle('active', state.menuOpen);
};

navToggle.addEventListener('click', () => {
  state.menuOpen = !state.menuOpen; // 열림 ↔ 닫힘 뒤집기
  renderMenu();
});

/* ==========================================================================
   부드러운 스크롤: 메뉴 클릭 → 기본 이동 막기 → 해당 섹션으로 부드럽게
   ========================================================================== */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;

    event.preventDefault(); // 브라우저의 "순간 이동"을 막고
    target.scrollIntoView({ behavior: 'smooth' }); // 직접 부드럽게 이동

    state.menuOpen = false; // 모바일에서 메뉴를 누르면 메뉴는 닫기
    renderMenu();
  });
});

/* ==========================================================================
   스크롤: 네비게이션 배경(60px) + 맨 위로 버튼(300px)
   ========================================================================== */
const handleScroll = () => {
  const { scrollY } = window; // 구조분해 할당: window.scrollY를 꺼내기
  header.classList.toggle('scrolled', scrollY > NAV_SCROLLED_THRESHOLD);
  scrollTopButton.classList.toggle('visible', scrollY > SCROLL_TOP_THRESHOLD);
};

window.addEventListener('scroll', handleScroll);

scrollTopButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ==========================================================================
   스크롤 애니메이션: Intersection Observer (threshold 0.2)
   ========================================================================== */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('visible'); // CSS가 .visible을 보고 나타나게 함
      revealObserver.unobserve(target); // 한 번 나타나면 더 지켜볼 필요 없음
    });
  },
  { threshold: REVEAL_THRESHOLD },
);

const observeReveal = (elements) => {
  elements.forEach((element) => revealObserver.observe(element));
};

/* ==========================================================================
   보너스: Hero 타이핑 효과 (한 글자씩 쓰고 → 지우고 → 다음 문구)
   ========================================================================== */
const startTyping = () => {
  let phraseIndex = 0; // 지금 몇 번째 문구인지
  let charCount = 0; // 지금 몇 글자까지 보이는지
  let deleting = false; // 지우는 중인지

  const tick = () => {
    const phrase = TYPING_PHRASES[phraseIndex];
    charCount = deleting ? charCount - 1 : charCount + 1;
    typingText.textContent = phrase.slice(0, charCount);

    let delay = deleting ? 40 : 90;
    if (!deleting && charCount === phrase.length) {
      deleting = true; // 다 썼으면 잠깐 멈췄다가 지우기 시작
      delay = 1800;
    } else if (deleting && charCount === 0) {
      deleting = false; // 다 지웠으면 다음 문구로
      phraseIndex = (phraseIndex + 1) % TYPING_PHRASES.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  };

  tick();
};

/* ==========================================================================
   흐름 3. GitHub 프로젝트: API 호출 → loading/success/empty/error → 섹션 렌더링
   흐름 4. (보너스) 언어 필터: 버튼 클릭 → state.filter 변경 → 카드 목록 변경
   ========================================================================== */

// 저장소 1개 → 카드 HTML 1개 (매개변수 자리에서 구조분해 할당)
const createProjectCard = ({ name, description, html_url, language, stargazers_count }) => `
  <article class="project-card">
    <div class="project-card__top">
      <h3 class="project-card__title">${escapeHTML(name)}</h3>
      ${language ? `<span class="lang">${escapeHTML(language)}</span>` : ''}
    </div>
    <p class="project-card__desc">${description ? escapeHTML(description) : '아직 설명이 없는 저장소예요.'}</p>
    <ul class="project-card__meta">
      <li>⭐ 스타 ${stargazers_count}</li>
    </ul>
    <div class="project-card__links">
      <a class="project-card__link" href="${escapeHTML(html_url)}" target="_blank" rel="noopener noreferrer">코드 보기 →</a>
    </div>
  </article>`;

// 필터 버튼: 저장소에 있는 언어만 골라서 버튼을 만듭니다.
const renderFilters = () => {
  const { items } = state.projects;
  const languages = items.map(({ language }) => language).filter((language) => language); // 언어 없는 것 빼기
  const uniqueLanguages = [...new Set(languages)]; // Set: 중복 제거

  filterBar.hidden = uniqueLanguages.length < 2; // 언어가 1개뿐이면 필터가 필요 없음
  filterBar.innerHTML = ['all', ...uniqueLanguages]
    .map((language) => {
      const activeClass = language === state.filter ? ' active' : '';
      const label = language === 'all' ? '전체' : escapeHTML(language);
      return `<button type="button" class="filter-btn${activeClass}" data-filter="${escapeHTML(language)}">${label}</button>`;
    })
    .join('');
};

// 카드 목록: 필터 조건에 맞는 저장소만 카드로 그립니다.
const renderProjectList = () => {
  const { items } = state.projects;
  const visibleItems = state.filter === 'all' ? items : items.filter(({ language }) => language === state.filter);
  projectsGrid.innerHTML = visibleItems.map(createProjectCard).join('');
};

// 상태(status)에 따라 Projects 섹션에 보일 화면을 고릅니다.
const renderProjects = () => {
  const { status } = state.projects;
  projectsStatus.innerHTML = '';
  projectsGrid.innerHTML = '';
  filterBar.hidden = true;

  if (status === 'loading') {
    projectsStatus.innerHTML = `
      <div class="state">
        <span class="spinner"></span>
        <p class="state__title">프로젝트를 불러오는 중...</p>
      </div>`;
  } else if (status === 'error') {
    projectsStatus.innerHTML = `
      <div class="state state--error">
        <p class="state__title">프로젝트를 불러올 수 없습니다.</p>
        <button type="button" class="btn btn--primary" id="retry-button">다시 시도</button>
      </div>`;
    document.querySelector('#retry-button').addEventListener('click', loadProjects);
  } else if (status === 'empty') {
    projectsStatus.innerHTML = `
      <div class="state">
        <p class="state__title">표시할 프로젝트가 없습니다.</p>
      </div>`;
  } else if (status === 'success') {
    renderFilters();
    renderProjectList();
  }
};

const setProjects = (status, items = []) => {
  state.projects = { status, items };
  renderProjects();
};

const loadProjects = async () => {
  setProjects('loading'); // ① 요청 전: 로딩 상태

  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed`);

    // 403 = 요청 한도(시간당 60회) 초과. ok가 아니면 에러로 던져서 catch로 보냅니다.
    if (!response.ok) {
      throw new Error(`GitHub 응답 오류: ${response.status}`);
    }

    const repos = await response.json();
    const myRepos = repos.filter(({ fork }) => !fork); // 다른 사람 것을 복사(fork)한 저장소는 빼기

    setProjects(myRepos.length > 0 ? 'success' : 'empty', myRepos); // ② 성공 또는 빈 상태
  } catch (error) {
    console.error(error);
    setProjects('error'); // ③ 실패: 에러 상태
  }
};

// 필터 버튼은 나중에 innerHTML로 생기므로, 부모(filterBar)에 클릭을 한 번만 연결합니다.
filterBar.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-btn');
  if (!button) return;
  state.filter = button.dataset.filter;
  renderFilters();
  renderProjectList();
});

/* ==========================================================================
   흐름 5. 문의 폼: 입력 → 유효성 검사 → 에러 문구 표시/숨김
   ========================================================================== */

// 칸 이름 → 검사 함수. 문제가 있으면 에러 문구를, 없으면 빈 문자열('')을 돌려줍니다.
const validators = {
  name: (value) => (value ? '' : '이름을 입력해 주세요.'),
  email: (value) => {
    if (!value) return '이메일을 입력해 주세요.';
    if (!EMAIL_PATTERN.test(value)) return '이메일 형식이 올바르지 않아요. (예: hello@example.com)';
    return '';
  },
  message: (value) => (value ? '' : '메시지를 입력해 주세요.'),
};

// 한 칸을 검사하고, 결과에 맞게 에러 문구와 빨간 테두리를 보여 줍니다.
const validateField = (field) => {
  const message = validators[field.name](field.value.trim());
  document.querySelector(`#${field.name}-error`).textContent = message;

  if (message) field.classList.add('is-invalid');
  else field.classList.remove('is-invalid');

  return message === ''; // 통과하면 true
};

// input: 글자를 칠 때마다 그 칸을 다시 검사
contactForm.addEventListener('input', (event) => {
  if (validators[event.target.name]) validateField(event.target);
});

// (보너스) Formspree 주소가 있으면 실제로 보내고, 없으면 보낸 것으로 처리합니다.
const sendMessage = async (data) => {
  if (!FORMSPREE_ENDPOINT) return;
  const response = await fetch(FORMSPREE_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`전송 실패: ${response.status}`);
};

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault(); // 페이지 새로고침(기본 제출)을 막습니다.

  const fields = [contactForm.elements.name, contactForm.elements.email, contactForm.elements.message];
  const results = fields.map(validateField); // 세 칸 모두 검사 → [true, false, true] 같은 배열

  if (results.includes(false)) {
    formStatus.textContent = '입력 내용을 다시 확인해 주세요.';
    formStatus.dataset.status = 'error';
    return;
  }

  const [name, email, message] = fields.map((field) => field.value.trim()); // 배열 구조분해 할당

  try {
    await sendMessage({ name, email, message });
    contactForm.reset(); // 입력칸 비우기
    formStatus.textContent = '메시지가 전송되었습니다. 감사합니다!';
    formStatus.dataset.status = 'success';
  } catch (error) {
    formStatus.textContent = '전송에 실패했어요. 잠시 후 다시 시도해 주세요.';
    formStatus.dataset.status = 'error';
  }
});

/* ==========================================================================
   시작: 페이지가 열리면 한 번 실행
   ========================================================================== */
loadTheme();
handleScroll();
observeReveal(document.querySelectorAll('.reveal'));
startTyping();
loadProjects();
