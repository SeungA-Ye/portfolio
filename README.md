# 🧑‍💻 나를 소개하는 포트폴리오 웹사이트

외부 라이브러리 없이 **순수 HTML · CSS · JavaScript**로 처음부터 만든 반응형 포트폴리오입니다.
화면을 예쁘게 꾸미는 것보다 **"사용자 이벤트 → 상태 변경 → 화면 업데이트"** 흐름을 직접 구현하고 설명할 수 있게 만드는 것을 목표로 했습니다.

- **배포 URL**: https://seunga-ye.github.io/portfolio/
- **저장소 URL**: https://github.com/SeungA-Ye/portfolio

## 📸 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
| --- | --- | --- |
| ![데스크톱 화면](screenshots/desktop.png) | ![모바일 화면](screenshots/mobile.png) | ![다크 모드 화면](screenshots/dark.png) |

## 🧭 페이지 구성

| 섹션 | 내용 |
| --- | --- |
| Hero | 인사말, 타이핑 효과, CTA 버튼 2개 |
| About | 자기소개, 프로필 이미지 |
| Skills | 기술 스택 목록 (분류별) |
| Projects | GitHub API로 불러온 저장소 카드, 언어별 필터 |
| Contact | 문의 폼 (이름, 이메일, 메시지) |
| Footer | 저작권, 소셜 링크 |

## 🛠 사용 기술

- HTML5 (시맨틱 마크업), CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리), JavaScript (ES6+)
- GitHub REST API (`fetch` + `async/await`)
- Google Fonts (Noto Sans KR, Gowun Batang)
- 개발 환경: VS Code + Live Server, 배포: GitHub Pages

## 📁 폴더 구조

```
├── index.html          # 메인 페이지 (시맨틱 구조)
├── css/
│   └── style.css       # 모바일 퍼스트 스타일, 라이트/다크 변수
├── js/
│   └── main.js         # 모든 동작 (이벤트 → 상태 → 렌더링)
├── images/             # 프로필 이미지, 파비콘
├── screenshots/        # README용 스크린샷
└── README.md
```

## ✨ 기능

| 기능 | 설명 | 기준값 |
| --- | --- | --- |
| 반응형 레이아웃 | 모바일 퍼스트, 브레이크포인트 768px(태블릿) · 1024px(데스크톱) | |
| 햄버거 메뉴 | 768px 미만에서 버튼으로 메뉴 열기/닫기 (`classList.toggle('active')`) | |
| 부드러운 스크롤 | 메뉴 클릭 시 `preventDefault()` 후 `scrollIntoView({ behavior: 'smooth' })` | |
| 네비게이션 배경 변경 | 스크롤하면 헤더에 배경색 | **60px** |
| 스크롤 탑 버튼 | 스크롤하면 나타나고, 클릭하면 맨 위로 | **300px** |
| 스크롤 애니메이션 | Intersection Observer로 요소가 보일 때 등장 | **threshold 0.2** |
| 다크 모드 | 토글 + `localStorage` 저장 (새로고침 후 유지) | |
| GitHub 프로젝트 | API로 저장소를 불러와 카드 렌더링, 로딩/에러/빈 상태 UI, 재시도 버튼 | |
| 폼 유효성 검사 | 필수값 · 이메일 형식 검사, 입력칸 아래 에러 문구 | |

### 보너스

- ✅ 언어별 프로젝트 필터 (`array.filter()`)
- ✅ Hero 타이핑 효과
- ✅ 시스템 다크 모드 감지 (`matchMedia('(prefers-color-scheme: dark)')`, 저장된 설정이 없을 때만)
- ✅ Formspree 전송 준비 (`js/main.js`의 `FORMSPREE_ENDPOINT`에 주소를 넣으면 실제 전송, 비워 두면 전송한 것으로만 처리)

## 🔁 "상태 → 렌더링" 흐름

`main.js`는 화면을 결정하는 데이터를 `state` 객체 하나에 모으고, **상태를 바꾼 뒤 `renderXxx()`로 화면을 다시 그리는** 규칙을 지킵니다. React의 `useState`와 렌더링이 자동으로 해 주는 일을 손으로 해 본 것입니다.

| # | 이벤트 | 상태 변경 | 화면 업데이트 |
| --- | --- | --- | --- |
| 1 | 테마 버튼 `click` | `state.theme` (+ localStorage) | `<html data-theme>` 변경 → CSS 변수 전체 교체 |
| 2 | 햄버거 `click` | `state.menuOpen` | 메뉴·버튼에 `.active` 붙이기/떼기 |
| 3 | 페이지 로드 / 재시도 `click` | `state.projects.status`: loading → success / empty / error | 스피너, 카드 목록, 빈 상태, 에러 + 재시도 버튼 |
| 4 | 필터 버튼 `click` | `state.filter` | 버튼 활성 표시 + 카드 목록 다시 그림 |
| 5 | 폼 `input` / `submit` | 칸별 검사 결과 | 에러 문구 표시/숨김, `.is-invalid`, 전송 결과 문구 |

## ⚠️ GitHub API 주의사항

인증 없이 호출하면 **시간당 60회**로 제한됩니다. 한도를 넘으면 GitHub가 403을 돌려주고, `response.ok`가 `false`가 되어 에러 상태("프로젝트를 불러올 수 없습니다" + 다시 시도 버튼)가 표시됩니다. 짧은 시간에 새로고침을 반복하지 않도록 주의했습니다.

## ▶️ 실행 방법

1. VS Code에서 폴더를 열고 **Live Server** 확장을 설치합니다.
2. `index.html`에서 우클릭 → **Open with Live Server**

## 🚀 배포 (GitHub Pages)

1. GitHub 저장소 `portfolio`에 이 폴더를 push
2. 저장소 **Settings → Pages**에서 Source: `Deploy from a branch`, Branch: `main` / `/(root)` 선택
3. `main`에 push하면 1~2분 뒤 https://seunga-ye.github.io/portfolio/ 에 반영됩니다.

## 📝 코드 규칙

- `var` 없이 `const` / `let`만 사용
- HTML에 `onclick` 없음: 모든 이벤트는 `addEventListener`
- 인라인 스타일(`style="..."`) 없음: 상태는 클래스(`.active`, `.visible`, `.scrolled`, `.is-invalid`)로 표현하고 `classList.add / remove / toggle`로 바꿉니다
- JS 파일은 `defer`로 연결해 HTML을 다 읽은 뒤 실행합니다
- GitHub 데이터는 `innerHTML`에 넣기 전 `escapeHTML()`로 `<` `>` 같은 기호를 글자로 바꿔, 저장소 설명이 HTML 태그로 해석되지 않게 합니다

## 💡 배운 점 정리

- **시맨틱 태그**: `header / nav / main / section / article / footer`는 이름만 봐도 역할을 알 수 있어서 사람과 스크린 리더, 검색 엔진이 구조를 이해하기 쉽습니다. 페이지에 한 번 나오는 큰 영역은 `header / main / footer`, 제목이 있는 주제 묶음은 `section`, 따로 떼어도 의미가 통하는 카드(기술 묶음, 프로젝트 카드)는 `article`로 나눴습니다.
- **Flexbox vs Grid**: Flexbox는 **한 방향(가로 또는 세로)** 정렬에 강해서 네비게이션(로고 ↔ 메뉴), 버튼 묶음, 기술 목록에 썼습니다. Grid는 **가로와 세로를 함께** 다뤄서 프로젝트 카드(`repeat(auto-fit, minmax(...))`)와 About 2단 배치에 썼습니다.
- **DOM과 이벤트**: `querySelector`로 요소를 찾고 → `addEventListener`로 이벤트를 연결하고 → 이벤트가 일어나면 상태를 바꾸고 → `textContent / innerHTML / classList`로 화면을 바꿉니다. 필터 버튼처럼 나중에 생기는 버튼은 부모 요소에 이벤트를 한 번만 거는 **이벤트 위임**으로 처리했습니다.
- **ES6+**: 화살표 함수로 함수를 짧게 쓰고, 구조분해 할당으로 API 응답에서 필요한 값만 꺼냈습니다(`({ name, html_url, language }) => ...`). `map`으로 데이터를 카드 HTML로 바꾸고, `filter`로 포크 제외와 언어 필터를 만들고, `forEach`로 요소를 하나씩 돌았습니다.
- **비동기**: `fetch`는 응답을 기다려야 하므로 `await`를 씁니다. `fetch`는 403·404 응답이 와도 스스로 에러를 내지 않기 때문에, `response.ok`가 아니면 직접 `throw`해서 `catch`에서 에러 상태로 바꿨습니다.
