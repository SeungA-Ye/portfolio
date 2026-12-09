# 🧑‍💻 나를 소개하는 포트폴리오 웹사이트

외부 라이브러리 없이 **순수 HTML · CSS · JavaScript**로 처음부터 만든 반응형 포트폴리오입니다.
"사용자 이벤트 → 상태 변경 → 화면 업데이트" 흐름을 직접 구현하는 것을 목표로 했습니다.

- **배포 URL**: https://seunga-ye.github.io/portfolio/
- **저장소 URL**: https://github.com/SeungA-Ye/portfolio

## 📸 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
| --- | --- | --- |
| ![데스크톱 화면](screenshots/desktop.png) | ![모바일 화면](screenshots/mobile.png) | ![다크 모드 화면](screenshots/dark.png) |

## 🧭 페이지 구성

과제 필수 섹션(Hero, About, Skills, Projects, Contact, Footer)에 제 이야기를 담은 섹션 3개를 더했습니다.

| 섹션 | 내용 |
| --- | --- |
| Hero | 인사말, 타이핑 효과, CTA 버튼 2개, 나의 성장 장부 |
| Work | 대표 프로젝트 '책벌레 토리' 소개와 앱 화면 (추가) |
| About | 자기소개, 프로필 이미지 |
| Skills | 할 수 있는 일과 기술 목록 |
| Career | 걸어온 길: 학습, 활동, 사업, 창업 교육, 전공 (추가) |
| Projects | GitHub API로 불러온 저장소 카드, 언어별 필터 |
| Fit | 함께 일한다면: 잘하는 것과 배우는 중인 것 (추가) |
| Contact | 문의 폼 (이름, 이메일, 메시지), 이메일과 SNS |
| Footer | 저작권, 소셜 링크 |

## 🛠 사용 기술

- HTML5 (시맨틱 마크업), CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리), JavaScript (ES6+)
- GitHub REST API (`fetch` + `async/await`)
- Google Fonts (Noto Sans KR, Gowun Batang, JetBrains Mono)
- 개발 환경: VS Code + Live Server, 배포: GitHub Pages

## 📁 폴더 구조

```
├── index.html          # 메인 페이지 (시맨틱 구조)
├── css/
│   └── style.css       # 모바일 퍼스트 스타일, 라이트/다크 변수
├── js/
│   ├── theme-init.js   # 저장된 테마 또는 시스템 설정으로 테마 결정
│   ├── config.js       # GitHub 아이디, 타이핑 문구 등 설정
│   └── main.js         # 모든 인터랙션 (이벤트 → 상태 → 렌더링)
├── images/             # 프로필 이미지, 파비콘, 앱 화면(tori/)
├── screenshots/        # README용 스크린샷
└── README.md
```

## ✨ 기능

| 기능 | 설명 | 기준값 |
| --- | --- | --- |
| 반응형 레이아웃 | 모바일 퍼스트, 브레이크포인트 768px(태블릿) · 1024px(데스크톱) | |
| 햄버거 메뉴 | 768px 미만에서 버튼으로 메뉴 열기/닫기 (`classList.toggle('active')`), Esc로 닫기 | |
| 부드러운 스크롤 | 메뉴 클릭 시 `preventDefault()` 후 `scrollIntoView({ behavior: 'smooth' })` | |
| 네비게이션 배경 변경 | 스크롤하면 헤더에 배경 + 블러 | **60px** |
| 스크롤 탑 버튼 | 스크롤하면 나타나고, 클릭하면 맨 위로 | **300px** |
| 스크롤 애니메이션 | Intersection Observer로 요소가 보일 때 등장 | **threshold 0.2** |
| 다크 모드 | 토글 + `localStorage` 저장 (새로고침 후 유지) | |
| GitHub 프로젝트 | API로 저장소를 불러와 카드 렌더링, 로딩/에러/빈 상태 UI, 재시도 버튼 | 10분 캐시 |
| 폼 유효성 검사 | 필수값 · 이메일 형식 · 글자 수 검사, 입력칸 아래 에러 문구 | |
| 설명 접기/펼치기 | 긴 설명은 `<details>` / `<summary>`로 접어 두고 누르면 펼침 (JS 없이 동작) | |

### 보너스

- ✅ 언어별 프로젝트 필터 (`array.filter()`)
- ✅ Hero 타이핑 효과
- ✅ 시스템 다크 모드 감지 (CSS `prefers-color-scheme` 미디어 쿼리 + JS `matchMedia`)
- ✅ Formspree 실제 전송 (`js/config.js`의 `formspreeEndpoint`를 채우면 동작, 비우면 데모 모드)

## 🔁 "상태 → 렌더링" 흐름

`main.js`는 모든 화면 데이터를 `state` 객체 하나에 모으고, **`setXxx()`로 상태를 바꾼 뒤 `renderXxx()`로 화면을 그리는** 규칙을 지킵니다. React의 `useState`와 렌더링이 하는 일을 손으로 해 본 것입니다.

| # | 이벤트 | 상태 변경 | 화면 업데이트 |
| --- | --- | --- | --- |
| 1 | 테마 버튼 `click` | `state.theme` (+ localStorage) | `<html data-theme>` 변경 → CSS 변수 전체 교체 |
| 2 | 햄버거 `click` | `state.menuOpen` | 메뉴·버튼에 `.active` 토글, `aria-expanded` 갱신 |
| 3 | 페이지 로드 / 재시도 `click` | `state.projects.status`: loading → success / empty / error | 스피너, 카드 목록, 빈 상태, 에러 + 재시도 버튼 |
| 4 | 필터 버튼 `click` | `state.filter` | 버튼 활성 표시 + 카드 목록 다시 그림 |
| 5 | 폼 `input` / `submit` | `state.form.errors`, `state.form.status` | 에러 문구 표시/숨김, `.is-invalid`, 전송 결과 문구 |

## 🧪 상태별 화면 확인 (테스트용 주소)

GitHub API는 인증 없이 **시간당 60회**만 호출할 수 있어서, 같은 결과는 10분간 `sessionStorage`에 저장해 다시 씁니다. 각 상태는 주소 뒤에 붙여서 바로 확인할 수 있습니다.

- `?demo=loading` 로딩 상태 · `?demo=error` 에러 상태 · `?demo=empty` 빈 상태
- `?user=octocat` 다른 GitHub 아이디로 잠깐 확인

403(레이트 리밋)·404(없는 아이디)·네트워크 오류는 각각 다른 설명과 함께 에러 상태 UI로 표시됩니다.

## ▶️ 실행 방법

1. VS Code에서 폴더를 열고 **Live Server** 확장을 설치합니다. (추천 확장으로 뜹니다)
2. `index.html`에서 우클릭 → **Open with Live Server**

## 🚀 배포 (GitHub Pages)

1. GitHub 저장소 `portfolio`에 이 폴더를 push
2. 저장소 **Settings → Pages → Build and deployment**에서 Source: `Deploy from a branch`, Branch: `main` / `/(root)` 선택
3. `main`에 push하면 1~2분 뒤 https://seunga-ye.github.io/portfolio/ 에 반영됩니다.

## 📝 코드 규칙

- `var` 없이 `const` / `let`만 사용
- HTML에 `onclick` 없음: 모든 이벤트는 `addEventListener`
- 인라인 스타일(`style="..."`) 없음: 상태는 클래스(`.active`, `.visible`, `.scrolled`, `.is-invalid`)로 표현하고 `classList.add / remove / toggle`로 바꿉니다
- JS 파일 3개는 모두 `defer`로 연결합니다. `theme-init.js`가 가장 먼저 실행되어 테마를 정하고, 그 전의 첫 화면은 CSS의 `prefers-color-scheme` 미디어 쿼리가 시스템 다크 모드를 따르게 해서 하얀 화면이 번쩍이는 것을 줄였습니다.
- GitHub 데이터는 `innerHTML`에 넣기 전 `escapeHTML()`로 특수문자를 바꿔 XSS를 막습니다.

## 💡 배운 점 정리

- **시맨틱 태그**: `header / nav / main / section / article / footer`는 의미를 담고 있어서 스크린 리더와 검색 엔진이 구조를 이해합니다. 페이지 전체에 한 번 나오는 영역은 `header/main/footer`, 제목이 있는 큰 주제 묶음은 `section`, 따로 떼어도 의미가 통하는 카드(기술 카드, 프로젝트 카드)는 `article`로 나눴습니다.
- **Flexbox vs Grid**: Flexbox는 **한 방향(행 또는 열)** 정렬에 강해 네비게이션(로고 ↔ 메뉴), 버튼 묶음, 칩 목록에 썼습니다. Grid는 **행과 열 두 방향**을 함께 다뤄 프로젝트 카드(`repeat(auto-fit, minmax(...))`)와 About 2단 배치에 썼습니다.
- **DOM과 이벤트**: `querySelector`로 요소를 찾고 → `addEventListener`로 이벤트를 걸고 → 핸들러에서 상태를 바꾸고 → `textContent / innerHTML / classList`로 화면을 바꿉니다. 나중에 생기는 버튼(필터, 재시도)은 부모에 이벤트를 거는 **이벤트 위임**으로 처리했습니다.
- **ES6+**: 화살표 함수로 콜백을 짧게, 구조분해 할당으로 API 응답에서 필요한 값만 꺼내고(`({ name, html_url, ... }) => ...`), `map`으로 데이터를 카드 HTML로, `filter`로 포크 제외·언어 필터, `forEach`로 요소 순회를 했습니다.
- **비동기**: `fetch`는 Promise를 돌려주므로 `await`로 기다리고, `response.ok`가 아니면 직접 에러를 던져 `try/catch`의 `catch`에서 에러 상태로 바꿉니다. `fetch`는 404·403에도 에러를 던지지 않는다는 점이 중요했습니다.
