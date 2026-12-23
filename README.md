# 책갈피

책 제목, 저자, 독서 상태, 별점과 감상을 관리하는 개인 독서 기록 SPA입니다. React 상태와 이벤트가 검색, 미리보기, 저장 결과에 반영됩니다.

- **배포 사이트** [책갈피 열기](https://codyssey-reading-1-2-7b31a.web.app)
- **실제 배포 검증** [CRUD 실행 화면과 결과](docs/live-verification.md)

## 실행 방법

Node.js 20 이상과 pnpm을 사용합니다.

~~~bash
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
~~~

Windows PowerShell에서는 Copy-Item .env.example .env를 사용합니다. Firebase 콘솔에서 웹 앱을 등록하고 .env의 네 가지 Firebase 값을 채운 뒤 개발 서버를 다시 시작합니다. Firebase Authentication에서 익명 로그인을 활성화하고 Cloud Firestore 데이터베이스를 생성해야 합니다. 환경변수가 없으면 데이터 화면에 설정 오류가 표시됩니다.

~~~bash
pnpm test
pnpm build
pnpm preview
~~~

## 기술 스택

React 18, React Router 6, Vite 6, JavaScript, CSS, Firebase Authentication, Cloud Firestore, Firebase Hosting을 사용합니다.

## 화면과 라우팅

| 경로 | 페이지 | 역할 |
| --- | --- | --- |
| / | Home | 기록 수, 읽는 중, 완독 수와 최근 기록 |
| /books | Books | 원격 목록, 검색과 상태 필터 |
| /books/new | NewBook | 입력 검증 후 등록, 상세로 이동 |
| /books/:id | BookDetail | ID로 상세 조회, 수정 및 삭제 |
| /books/:id/edit | EditBook | 기존 값 조회 후 수정, 상세로 이동 |
| /about | About | 서비스 및 저장 방식 안내 |
| * | NotFound | 잘못된 주소 안내 |

App의 Routes가 주소에 맞는 페이지를 선택합니다. Layout의 NavLink로 주요 화면을 이동하며 Outlet에 선택된 페이지가 표시됩니다. Firebase Hosting은 모든 경로를 index.html로 재작성해 상세 주소 직접 접속과 새로고침을 지원합니다.

## CRUD와 데이터 흐름

목록에서 카드를 선택하면 ID가 포함된 상세 주소로 이동합니다. 새 기록 폼은 검증을 통과하면 createBook을 호출하고 반환된 ID의 상세로 이동합니다. 상세의 수정 버튼은 기존 값을 폼에 채우며 updateBook 성공 후 상세로 돌아갑니다. 삭제는 확인 후 deleteBook을 호출하고 성공하면 목록으로 이동합니다. 실패하면 현재 화면에 오류를 표시합니다. Firestore의 구독이 변경 사항을 반영합니다.

## 폴더와 컴포넌트

| 위치 | 책임과 예시 |
| --- | --- |
| src/pages | 라우트별 화면과 이동을 담당합니다. Books, BookDetail, BookEditor |
| src/components | props로 표시와 동작을 바꾸는 UI와 공통 레이아웃입니다. UI, BookForm, Layout, Icons |
| src/hooks | 조회 구독과 정리를 담당합니다. useBooks, useBook |
| src/lib | Firebase 초기화, 원격 쓰기, 검증과 필터 유틸입니다. firebase, bookRepository, books |

| 재사용 컴포넌트 | 주요 props | 사용 화면 |
| --- | --- | --- |
| Button | variant, onClick | 폼, 상세, 오류 |
| ActionLink | to, variant, icon | 홈, 목록, 상세 |
| PageHeading | eyebrow, title, description | 목록, 상세, 편집, 소개 |
| LoadingState | label | 홈, 목록, 상세, 수정 |
| ErrorState | message, onRetry | 홈, 목록, 상세, 수정 |
| EmptyState | title, description, children | 목록, 상세, 404 |
| StatusBadge | status | 카드, 폼 미리보기, 상세 |
| BookCard | book | 홈, 목록 |
| BookList | books | 홈, 목록 |
| SearchField | value, onChange | 목록 |
| StatusFilter | value, options, onChange | 목록 |
| Field | label, id, error, hint | 등록, 수정 |
| BookForm | initial, onSubmit, onCancel | 등록, 수정 |
| Icon | name, size | 공통 메뉴와 링크 |

## 상태와 렌더링

| 이벤트 | 상태 변화 | 화면 변화 |
| --- | --- | --- |
| 검색어 입력 또는 상태 선택 | Books의 query, status 변경 | useMemo가 필터 결과를 계산하고 카드와 개수를 갱신 |
| 폼 입력 | BookForm의 values 변경 | 제어 입력과 미리보기 갱신 |
| 저장 클릭 | 검증 오류 또는 busy 변경 | 필드 오류 또는 저장 중 버튼 표시, 성공 시 상세로 이동하고 알림 표시 |
| 삭제 확인 | busy 변경 후 원격 삭제 | 완료 시 목록 이동과 알림 표시 |
| 재시도 클릭 | 훅의 attempt 증가 | 로딩 화면 후 원격 구독 재시작 |

state는 사용하는 컴포넌트 가까이에 둡니다. 검색어는 목록 화면, 입력값과 검증 오류는 폼, 구독 결과는 조회 훅이 소유합니다. props는 부모가 자식에게 값과 이벤트 함수를 전달하는 데 사용합니다. 예를 들어 Books는 SearchField에 value와 onChange를 전달하고 입력 이벤트를 받은 뒤 상태를 바꿉니다. 알림은 Layout의 Context를 통해 여러 페이지에서 공유합니다.

useRemoteBooks의 useEffect는 마운트 후 인증을 기다리고 Firestore를 구독합니다. 의존성 [id, detail, attempt]에서 상세 ID나 재시도 값이 바뀌면 이전 구독을 해제하고 새 구독을 시작합니다. 화면을 떠날 때도 구독과 타이머를 정리합니다. 목록은 최신 수정 순서로 조회하며 상세는 문서 ID를 사용합니다.

## 비동기 상태

| 화면 | 로딩 | 성공 및 빈 상태 | 실패 |
| --- | --- | --- | --- |
| 홈 | 공통 스피너 | 현황과 최근 카드, 기록 없으면 첫 기록 안내 | 오류와 재시도 |
| 목록 | 공통 스피너 | 카드, 빈 목록, 검색 결과 없음 구분 | 오류와 재시도 |
| 상세 및 수정 | 공통 스피너 | 문서 표시, 없는 ID 안내 | 오류와 재시도 |
| 등록 및 수정 | 저장 중 버튼 비활성화 | 저장 후 상세 이동 | 입력 유지와 오류 표시 |
| 삭제 | 삭제 중 버튼 비활성화 | 목록 이동 | 상세에 오류 표시 |

서버 확인 전 캐시만 있는 조회는 성공으로 표시하지 않습니다. 15초 안에 서버 응답이 없으면 오류와 재시도를 제공합니다.

## Firebase 선택과 연동

Firebase는 익명 인증, Firestore 실시간 구독, Hosting의 SPA 재작성 설정을 함께 제공하므로 별도 서버 없이 한 서비스의 흐름을 구현하기에 적합했습니다. Supabase의 관계형 SQL도 유용하지만 이 서비스는 사용자별 단일 문서 컬렉션만 필요합니다.

연동 시 인증 완료 전에 문서를 읽으면 권한 오류가 발생할 수 있어 ensureSession에서 인증을 먼저 완료합니다. 사용자별 users/{uid}/books/{id} 경로와 Firestore 규칙으로 다른 사용자의 접근을 차단합니다. 서버 타임스탬프는 저장 시 설정하고 수정 시 생성 시간을 보존합니다. 익명 ID는 브라우저에 연결되므로 브라우저 데이터를 지우거나 기기를 바꾸면 이전 기록을 찾을 수 없습니다.

## 배포와 보안

Firebase 프로젝트를 선택한 후 환경변수를 설정하고 다음 명령을 실행합니다.

~~~bash
pnpm build
firebase deploy --only auth,firestore:rules,hosting --project YOUR_PROJECT_ID
~~~

.env와 .env.*는 Git에서 제외합니다. .env.example에는 빈 값만 제공합니다. Firebase 웹 설정은 빌드 시 클라이언트에 포함되므로 접근 제어는 Firestore 규칙으로 적용합니다. 배포 환경에는 별도로 환경변수를 설정해야 합니다. 익명 로그인과 Firestore 설정도 필요합니다.

## 점검 항목

- 목록이 비었을 때 안내, 제목과 저자 필수 검증, 저장 중 버튼 비활성화
- 등록 후 상세 이동, 수정 후 내용 반영, 삭제 확인 후 목록 복귀
- 검색과 상태 필터, 없는 ID와 잘못된 주소, 상세 새로고침
- 연결 실패 시 오류 표시와 재시도, 다른 사용자 문서 접근 거부

## 자동 검증

단위 테스트는 검증, 정규화, 검색과 날짜 처리를 확인합니다. Firebase Emulator Suite와 Java 25 이상을 준비하면 원격 규칙과 브라우저 흐름도 로컬에서 검증할 수 있습니다. 브라우저 검증에는 Playwright Chromium을 설치하거나 CHROME_PATH에 Chrome 실행 파일 경로를 지정합니다.

~~~bash
pnpm dlx firebase-tools@16.0.0 emulators:exec --project demo-codyssey-reading --only auth,firestore "node --test integration/firestore.test.js"
pnpm dlx firebase-tools@16.0.0 emulators:exec --project demo-codyssey-reading --only auth,firestore "node integration/browser-check.mjs"
~~~
