/* ==========================================================================
   main.js — 포트폴리오의 모든 인터랙션

   모든 기능이 같은 흐름을 따릅니다.

     ① 이벤트(event)  →  ② 상태(state) 변경  →  ③ 화면 그리기(render)

   - state      : 화면을 결정하는 데이터. 아래 state 객체 한 곳에 모읍니다.
   - setXxx()   : 상태를 바꾸는 통로. 바꾼 뒤 반드시 renderXxx()를 부릅니다.
   - renderXxx(): 현재 상태를 읽어 DOM에 반영만 합니다.

   React의 useState + 렌더링은 이 패턴을 자동으로 해 주는 것입니다.
   ========================================================================== */

/* ---------- 0. 상수 (README에 적은 기준값) ---------- */
const THEME_KEY = 'theme';
const NAV_SCROLLED_THRESHOLD = 60; // px: 이만큼 내려가면 네비게이션 배경 변경
const SCROLL_TOP_THRESHOLD = 300; // px: 이만큼 내려가면 '맨 위로' 버튼 표시
const REVEAL_THRESHOLD = 0.2; // 요소가 20% 보이면 등장 애니메이션
const CACHE_TTL = 10 * 60 * 1000; // GitHub 응답을 10분 동안 재사용 (레이트 리밋 보호)
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const params = new URLSearchParams(window.location.search);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. 상태 ---------- */
const state = {
  theme: document.documentElement.dataset.theme || 'light',
  menuOpen: false,
  projects: { status: 'idle', items: [], error: '' }, // idle | loading | success | empty | error
  filter: 'all',
  form: { errors: {}, touched: {}, status: 'idle' }, // idle | invalid | submitting | success | error
};

/* ---------- 2. DOM 요소 선택 ---------- */
const root = document.documentElement;
const header = document.querySelector('.site-header');
const navToggle = document.querySelector('.nav__toggle');
const navMenu = document.querySelector('#nav-menu');
const themeToggle = document.querySelector('.theme-toggle');
const scrollTopButton = document.querySelector('.scroll-top');
const filterBar = document.querySelector('#project-filters');
const projectsStatus = document.querySelector('#projects-status');
const projectsGrid = document.querySelector('#projects-grid');
const contactForm = document.querySelector('#contact-form');
const submitButton = contactForm.querySelector('button[type="submit"]');
const formStatus = document.querySelector('#form-status');
const messageCount = document.querySelector('#message-count');
const typingText = document.querySelector('#typing-text');
const typingScreenReader = document.querySelector('#typing-sr');

/* ---------- 3. 작은 도구 함수 ---------- */
// GitHub 데이터를 innerHTML에 넣기 전에 특수문자를 바꿔 HTML 주입(XSS)을 막습니다.
const escapeHTML = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

const isHttpUrl = (url) => /^https?:\/\//i.test(url ?? '');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const scrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

/* 상태 화면과 카드에 쓰는 SVG 아이콘 (이모지 대신 같은 선 굵기로 직접 그린 아이콘) */
const ICONS = {
  alert: '<svg viewBox="0 0 24 24"><path d="M12 3.5 2.5 20h19z" /><path d="M12 10v4.5M12 17.2v.3" /></svg>',
  empty: '<svg viewBox="0 0 24 24"><path d="M3 13.5 5.5 5h13l2.5 8.5V19H3z" /><path d="M3 13.5h5l1.5 2.5h5l1.5-2.5h5" /></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" /></svg>',
  fork: '<svg viewBox="0 0 24 24"><circle cx="6" cy="5" r="2" /><circle cx="18" cy="5" r="2" /><circle cx="12" cy="19" r="2" /><path d="M6 7v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7M12 12v5" /></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>',
};

/* ==========================================================================
   흐름 1. 다크 모드: 클릭 → state.theme 변경(+저장) → 전체 테마 변경
   ========================================================================== */
const renderTheme = () => {
  const isDark = state.theme === 'dark';
  root.dataset.theme = state.theme; // [data-theme="dark"]의 CSS 변수들이 적용됨
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
};

const setTheme = (theme, { save = true } = {}) => {
  state.theme = theme;
  if (save) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      /* 저장 불가 환경에서는 이번 방문 동안만 유지 */
    }
  }
  renderTheme();
};

themeToggle.addEventListener('click', () => {
  setTheme(state.theme === 'dark' ? 'light' : 'dark');
});

// 보너스: 사용자가 직접 고른 적이 없다면 운영체제 다크 모드 변경을 따라갑니다.
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ({ matches }) => {
  if (localStorage.getItem(THEME_KEY)) return;
  setTheme(matches ? 'dark' : 'light', { save: false });
});

/* ==========================================================================
   흐름 2. 햄버거 메뉴: 클릭 → state.menuOpen 변경 → .active 토글
   ========================================================================== */
const renderMenu = () => {
  navMenu.classList.toggle('active', state.menuOpen);
  navToggle.classList.toggle('active', state.menuOpen);
  navToggle.setAttribute('aria-expanded', String(state.menuOpen));
  navToggle.setAttribute('aria-label', state.menuOpen ? '메뉴 닫기' : '메뉴 열기');
};

const setMenuOpen = (open) => {
  state.menuOpen = open;
  renderMenu();
};

navToggle.addEventListener('click', () => setMenuOpen(!state.menuOpen));

document.addEventListener('keydown', ({ key }) => {
  if (key === 'Escape' && state.menuOpen) {
    setMenuOpen(false);
    navToggle.focus();
  }
});

// 태블릿 크기 이상으로 커지면 열려 있던 모바일 메뉴를 닫습니다.
window.matchMedia('(min-width: 768px)').addEventListener('change', ({ matches }) => {
  if (matches) setMenuOpen(false);
});

/* ==========================================================================
   부드러운 스크롤: 앵커 클릭 → 기본 이동 막기 → 해당 섹션으로 부드럽게
   ========================================================================== */
document.querySelectorAll('a[href^="#"]:not(.skip-link)').forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    const target = targetId.length > 1 ? document.querySelector(targetId) : null;
    if (!target) return;

    event.preventDefault(); // 브라우저의 "순간 이동"을 막고
    target.scrollIntoView({ behavior: scrollBehavior, block: 'start' }); // 직접 부드럽게 이동
    history.replaceState(null, '', targetId);
    setMenuOpen(false); // 모바일에서 메뉴를 누르면 메뉴는 닫기
  });
});

/* ==========================================================================
   스크롤: 네비게이션 배경(60px) + 스크롤 탑 버튼(300px)
   ========================================================================== */
const handleScroll = () => {
  const { scrollY } = window;
  header.classList.toggle('scrolled', scrollY > NAV_SCROLLED_THRESHOLD);
  scrollTopButton.classList.toggle('visible', scrollY > SCROLL_TOP_THRESHOLD);
};

window.addEventListener('scroll', handleScroll, { passive: true });

scrollTopButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: scrollBehavior });
});

/* ==========================================================================
   스크롤 애니메이션: Intersection Observer (threshold 0.2)
   ========================================================================== */
const revealObserver =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries, observer) => {
          entries.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            target.classList.add('visible');
            observer.unobserve(target); // 한 번 나타나면 더 볼 필요 없음
          });
        },
        { threshold: REVEAL_THRESHOLD },
      )
    : null;

const observeReveal = (elements) => {
  elements.forEach((element) => {
    if (revealObserver) revealObserver.observe(element);
    else element.classList.add('visible');
  });
};

/* ==========================================================================
   보너스: Hero 타이핑 효과
   ========================================================================== */
const startTyping = (phrases) => {
  if (!typingText || phrases.length === 0) return;

  typingScreenReader.textContent = phrases.join(' ');
  if (prefersReducedMotion) {
    typingText.textContent = phrases[0];
    return;
  }

  let phraseIndex = 0;
  let charCount = 0;
  let deleting = false;

  const tick = () => {
    const chars = Array.from(phrases[phraseIndex]); // 이모지도 한 글자로 세기
    charCount += deleting ? -1 : 1;
    typingText.textContent = chars.slice(0, charCount).join('');

    let delay = deleting ? 40 : 90;
    if (!deleting && charCount === chars.length) {
      deleting = true;
      delay = 1800; // 다 쓴 뒤 잠깐 멈춤
    } else if (deleting && charCount === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  };

  typingText.textContent = '';
  tick();
};

/* ==========================================================================
   흐름 3. GitHub 프로젝트: API 호출 → loading/success/empty/error → 섹션 렌더링
   흐름 4. 언어 필터: 버튼 클릭 → state.filter 변경 → 카드 목록 변경
   ========================================================================== */

// GitHub 응답에서 필요한 값만 구조분해 할당으로 꺼내 카드용 객체로 바꿉니다.
const toProject = ({ name, description, html_url, homepage, language, stargazers_count, forks_count, pushed_at }) => ({
  name,
  description,
  url: html_url,
  homepage,
  language,
  stars: stargazers_count,
  forks: forks_count,
  updatedAt: pushed_at,
});

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' });

const createProjectCard = ({ name, description, url, homepage, language, stars, forks, updatedAt }) => `
  <article class="project-card reveal">
    <div class="project-card__top">
      <h4 class="project-card__title">${escapeHTML(name)}</h4>
      ${language ? `<span class="lang" data-lang="${escapeHTML(language)}">${escapeHTML(language)}</span>` : ''}
    </div>
    <p class="project-card__desc">${description ? escapeHTML(description) : '아직 설명이 없는 저장소예요.'}</p>
    <ul class="project-card__meta">
      <li><span class="meta-icon" aria-hidden="true">${ICONS.star}</span>스타 ${stars}</li>
      <li><span class="meta-icon" aria-hidden="true">${ICONS.fork}</span>포크 ${forks}</li>
      <li><span class="meta-icon" aria-hidden="true">${ICONS.clock}</span><time datetime="${escapeHTML(updatedAt)}">${formatDate(updatedAt)}</time></li>
    </ul>
    <div class="project-card__links">
      <a class="project-card__link" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">코드 보기 →</a>
      ${isHttpUrl(homepage) ? `<a class="project-card__link" href="${escapeHTML(homepage)}" target="_blank" rel="noopener noreferrer">사이트 보기 ↗</a>` : ''}
    </div>
  </article>`;

// 필터 버튼: 저장소 데이터에 있는 언어만 골라 만듭니다.
const renderFilters = () => {
  const { items } = state.projects;
  const languages = [...new Set(items.map(({ language }) => language).filter(Boolean))];

  // 언어가 2개 이상일 때만 필터가 의미가 있어요.
  filterBar.hidden = languages.length < 2;

  const countOf = (lang) => (lang === 'all' ? items.length : items.filter(({ language }) => language === lang).length);

  filterBar.innerHTML = ['all', ...languages]
    .map(
      (lang) => `
      <button type="button" class="filter-btn" data-filter="${escapeHTML(lang)}" aria-pressed="false">
        ${lang === 'all' ? '전체' : escapeHTML(lang)}
        <span class="filter-btn__count">${countOf(lang)}</span>
      </button>`,
    )
    .join('');

  renderFilterState();
};

// 필터 상태가 바뀌면 버튼을 다시 만들지 않고 클래스만 바꿉니다. (키보드 포커스 유지)
const renderFilterState = () => {
  filterBar.querySelectorAll('.filter-btn').forEach((button) => {
    const isActive = button.dataset.filter === state.filter;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
};

const renderProjectList = () => {
  const { items } = state.projects;
  const visibleItems = state.filter === 'all' ? items : items.filter(({ language }) => language === state.filter);
  const label = state.filter === 'all' ? '전체' : state.filter;

  projectsStatus.innerHTML = `<p class="projects__summary">${escapeHTML(label)} 저장소 <strong>${visibleItems.length}</strong>개 · 최근 업데이트순</p>`;
  projectsGrid.innerHTML = visibleItems.map(createProjectCard).join('');
  observeReveal(projectsGrid.querySelectorAll('.reveal'));
};

const renderProjects = () => {
  const { status, error } = state.projects;
  projectsGrid.setAttribute('aria-busy', String(status === 'loading'));

  if (status !== 'success') {
    filterBar.hidden = true;
    projectsGrid.innerHTML = '';
  }

  if (status === 'loading') {
    projectsStatus.innerHTML = `
      <div class="state state--loading">
        <span class="spinner" aria-hidden="true"></span>
        <p class="state__title">프로젝트를 불러오는 중...</p>
      </div>`;
  } else if (status === 'error') {
    projectsStatus.innerHTML = `
      <div class="state state--error" role="alert">
        <span class="state__icon" aria-hidden="true">${ICONS.alert}</span>
        <p class="state__title">프로젝트를 불러올 수 없습니다.</p>
        <p class="state__detail">${escapeHTML(error)}</p>
        <button type="button" class="btn btn--primary" data-action="retry">다시 시도</button>
      </div>`;
  } else if (status === 'empty') {
    projectsStatus.innerHTML = `
      <div class="state state--empty">
        <span class="state__icon" aria-hidden="true">${ICONS.empty}</span>
        <p class="state__title">표시할 프로젝트가 없습니다.</p>
        <p class="state__detail">GitHub에 공개 저장소를 만들면 이곳에 자동으로 나타나요.</p>
      </div>`;
  } else if (status === 'success') {
    renderFilters();
    renderProjectList();
  }
};

const setProjects = (patch) => {
  state.projects = { ...state.projects, ...patch };
  renderProjects();
};

const setFilter = (filter) => {
  state.filter = filter;
  renderFilterState();
  renderProjectList();
};

// HTTP 상태 코드를 사람이 읽을 수 있는 설명으로 바꿉니다.
const describeError = (error, username) => {
  if (error.status === 403 || error.status === 429) {
    const minutes = error.resetAt ? Math.max(1, Math.ceil((error.resetAt * 1000 - Date.now()) / 60000)) : null;
    return `GitHub API 요청 한도(시간당 60회)를 넘었어요. ${minutes ? `약 ${minutes}분 뒤` : '잠시 후'} 다시 시도해 주세요.`;
  }
  if (error.status === 404) {
    return `GitHub 사용자 '${username}'을(를) 찾을 수 없어요. js/config.js의 githubUsername을 확인해 주세요.`;
  }
  if (error.status) return `GitHub 서버가 응답하지 않아요. (HTTP ${error.status})`;
  return '네트워크 연결을 확인한 뒤 다시 시도해 주세요.';
};

const readCache = (key) => {
  try {
    const cached = JSON.parse(sessionStorage.getItem(key));
    return cached && Date.now() - cached.savedAt < CACHE_TTL ? cached.items : null;
  } catch (error) {
    return null;
  }
};

const writeCache = (key, items) => {
  try {
    sessionStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), items }));
  } catch (error) {
    /* 캐시는 없어도 동작에 지장 없음 */
  }
};

// 테스트용: ?demo=loading | error | empty 로 각 상태 화면을 바로 볼 수 있어요.
const showDemoState = (demo) => {
  const demoStates = {
    loading: { status: 'loading' },
    error: { status: 'error', error: 'GitHub API 요청 한도(시간당 60회)를 넘었어요. 잠시 후 다시 시도해 주세요. (데모)' },
    empty: { status: 'empty', items: [] },
  };
  setProjects(demoStates[demo] ?? demoStates.loading);
};

const loadProjects = async ({ force = false } = {}) => {
  const demo = params.get('demo');
  if (demo) {
    showDemoState(demo);
    return;
  }

  // 테스트용: ?user=octocat 처럼 다른 아이디로 잠깐 확인해 볼 수 있어요.
  const username = params.get('user') || CONFIG.githubUsername;
  const cacheKey = `github-repos:${username}`;

  const cached = force ? null : readCache(cacheKey);
  if (cached) {
    setProjects({ status: cached.length > 0 ? 'success' : 'empty', items: cached, error: '' });
    return;
  }

  setProjects({ status: 'loading', error: '' });

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=100`,
      { headers: { Accept: 'application/vnd.github+json' } },
    );

    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}`);
      error.status = response.status;
      error.resetAt = Number(response.headers.get('x-ratelimit-reset')) || null;
      throw error;
    }

    const repos = await response.json();
    const projects = repos
      .filter(({ fork }) => !(CONFIG.excludeForks && fork))
      .map(toProject)
      .slice(0, CONFIG.maxProjects);

    writeCache(cacheKey, projects);
    state.filter = 'all';
    setProjects({ status: projects.length > 0 ? 'success' : 'empty', items: projects });
  } catch (error) {
    setProjects({ status: 'error', error: describeError(error, username) });
  }
};

// 이벤트 위임: 나중에 innerHTML로 생기는 버튼도 부모 하나에서 클릭을 받습니다.
filterBar.addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (button) setFilter(button.dataset.filter);
});

projectsStatus.addEventListener('click', (event) => {
  if (event.target.closest('[data-action="retry"]')) loadProjects({ force: true });
});

/* ==========================================================================
   흐름 5. 문의 폼: 입력 → 유효성 상태 변경 → 에러 문구 표시/숨김
   ========================================================================== */
const validators = {
  name: (value) => {
    if (!value) return '이름을 입력해 주세요.';
    if (value.length < 2) return '이름은 2글자 이상 입력해 주세요.';
    return '';
  },
  email: (value) => {
    if (!value) return '이메일을 입력해 주세요.';
    if (!EMAIL_PATTERN.test(value)) return '이메일 형식이 올바르지 않아요. (예: hello@example.com)';
    return '';
  },
  message: (value) => {
    if (!value) return '메시지를 입력해 주세요.';
    if (value.length < 10) return `메시지를 10자 이상 입력해 주세요. (지금 ${value.length}자)`;
    return '';
  },
};

const fieldNames = Object.keys(validators);
const getValue = (name) => contactForm.elements[name].value.trim();

const renderFieldError = (name) => {
  const field = contactForm.elements[name];
  const message = state.form.errors[name] || '';
  document.querySelector(`#${name}-error`).textContent = message;
  // 에러가 있으면 빨간 테두리 클래스를 붙이고, 없으면 뗍니다.
  if (message) field.classList.add('is-invalid');
  else field.classList.remove('is-invalid');
  field.setAttribute('aria-invalid', String(Boolean(message)));
};

const setFieldError = (name, message) => {
  state.form.errors = { ...state.form.errors, [name]: message };
  renderFieldError(name);
};

const FORM_MESSAGES = {
  idle: '',
  invalid: '입력 내용을 다시 확인해 주세요.',
  submitting: '',
  success: CONFIG.formspreeEndpoint
    ? '메시지가 전송되었습니다. 곧 답장 드릴게요!'
    : '메시지가 전송되었습니다! (데모 모드: 실제 메일은 발송되지 않아요)',
  error: '전송에 실패했어요. 잠시 후 다시 시도해 주세요.',
};

const renderFormStatus = () => {
  const { status } = state.form;
  formStatus.textContent = FORM_MESSAGES[status];
  formStatus.dataset.status = status;
  submitButton.disabled = status === 'submitting';
  submitButton.textContent = status === 'submitting' ? '보내는 중...' : '메시지 보내기';
};

const setFormStatus = (status) => {
  state.form.status = status;
  renderFormStatus();
};

const renderCounter = () => {
  messageCount.textContent = `${contactForm.elements.message.value.length} / 500`;
};

// input: 글자를 칠 때마다 (이미 한 번 검사한 칸이면) 즉시 다시 검사
contactForm.addEventListener('input', ({ target }) => {
  const { name } = target;
  if (!validators[name]) return;
  if (name === 'message') renderCounter();
  if (state.form.touched[name]) setFieldError(name, validators[name](getValue(name)));
  if (state.form.status !== 'idle' && state.form.status !== 'submitting') setFormStatus('idle');
});

// focusout: 무언가 입력하고 칸을 벗어나면 그때부터 검사 시작
contactForm.addEventListener('focusout', ({ target }) => {
  const { name } = target;
  if (!validators[name] || !getValue(name)) return;
  state.form.touched = { ...state.form.touched, [name]: true };
  setFieldError(name, validators[name](getValue(name)));
});

const sendMessage = async (data) => {
  if (!CONFIG.formspreeEndpoint) {
    await wait(700); // 데모 모드: 전송하는 척만 합니다.
    return;
  }
  const response = await fetch(CONFIG.formspreeEndpoint, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
};

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault(); // 페이지 새로고침(기본 제출)을 막습니다.

  fieldNames.forEach((name) => {
    state.form.touched = { ...state.form.touched, [name]: true };
    setFieldError(name, validators[name](getValue(name)));
  });

  const firstInvalid = fieldNames.find((name) => state.form.errors[name]);
  if (firstInvalid) {
    setFormStatus('invalid');
    contactForm.elements[firstInvalid].focus();
    return;
  }

  setFormStatus('submitting');
  try {
    const [name, email, message] = fieldNames.map(getValue); // 배열 구조분해 할당
    await sendMessage({ name, email, message });
    contactForm.reset();
    state.form.touched = {};
    renderCounter();
    setFormStatus('success');
  } catch (error) {
    setFormStatus('error');
  }
});

/* ==========================================================================
   시작
   ========================================================================== */
const init = () => {
  document.querySelector('#year').textContent = new Date().getFullYear();
  document.querySelectorAll('[data-github-link]').forEach((link) => {
    link.href = `https://github.com/${encodeURIComponent(CONFIG.githubUsername)}`;
  });

  renderTheme();
  renderMenu();
  handleScroll();
  renderCounter();
  observeReveal(document.querySelectorAll('.reveal'));
  startTyping(CONFIG.typingPhrases);
  loadProjects();
};

init();
