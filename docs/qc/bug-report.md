# QC 버그 리포트 - 오늘 할일 (Today Todo)

**작성일**: 2026-04-01
**QC 담당**: QC 에이전트
**점검 대상**: 프론트엔드 (src/), 백엔드 (server/)

---

## BUG-001: 서버 HTML 이스케이프로 인한 이중 이스케이프 문제

- **심각도**: Critical
- **담당**: backend
- **상태**: Open
- **재현 단계**:
  1. 입력창에 `Tom & Jerry` 입력 후 추가
  2. 목록에서 해당 할일 텍스트 확인
- **기대 결과**: `Tom & Jerry`로 표시됨
- **실제 결과**: `Tom &amp; Jerry`로 표시됨
- **코드 위치**: `server/routes/todos.js` 139행 `text: escapeHtml(text)`
- **원인 분석**: 서버에서 `escapeHtml()`을 적용하여 `&`를 `&amp;`로 변환한 후 저장한다. 프론트엔드에서는 `textContent`로 삽입하므로 브라우저가 자동으로 이스케이프하지 않고 그대로 문자열을 표시한다. 결과적으로 `&amp;`가 화면에 그대로 노출된다.
- **수정 방법**: 프론트엔드가 `textContent`를 사용하여 XSS를 이미 방지하고 있으므로, 서버의 `escapeHtml()` 호출을 제거하고 원본 텍스트를 저장해야 한다. 또는 서버에서 이스케이프한 텍스트를 프론트에서 언이스케이프하는 방법도 있으나, 근본적으로 `textContent` 사용 시 서버 이스케이프는 불필요하다.

---

## BUG-002: 자동 초기화 시 1분 간격 체크 미구현

- **심각도**: Major
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 앱을 열어둔 상태에서 자정(00:00)을 경과시킨다
  2. 화면을 최소화하지 않고(탭이 visible 상태) 자정 이후에 할일을 추가한다
- **기대 결과**: 자정이 지나면 자동으로 날짜 변경 감지되어 화면이 초기화된다
- **실제 결과**: `visibilitychange` 이벤트만 구현되어 있어, 탭이 계속 활성 상태이면 날짜 변경을 감지하지 못한다
- **코드 위치**: `src/js/app.js` 476~485행
- **기획서 근거**: `planning-detail.md` 133행: "1분 간격 체크 또는 visibilitychange 이벤트"
- **수정 방법**: `setInterval`로 1분(60000ms) 간격으로 현재 날짜를 체크하여 날짜가 변경되면 `init()`을 호출하는 로직을 추가한다.

---

## BUG-003: API 오류 시 HTTP 상태 코드 미검증

- **심각도**: Major
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 서버가 500 에러를 반환하는 상황에서 할일 추가를 시도한다
  2. 네트워크 오류(fetch 자체 실패)가 발생하는 상황을 만든다
- **기대 결과**: HTTP 에러 상태 코드(4xx, 5xx)와 네트워크 오류 모두 적절히 처리된다
- **실제 결과**: `apiRequest` 함수에서 `res.ok` 체크 없이 바로 `res.json()`을 호출한다. 서버가 JSON이 아닌 응답(예: HTML 에러 페이지)을 반환하면 `res.json()` 파싱 자체에서 에러가 발생하여 에러 메시지가 부정확해진다.
- **코드 위치**: `src/js/app.js` 51~67행
- **수정 방법**: `res.ok`를 먼저 확인하고, JSON 파싱 실패 시에도 적절한 에러 메시지를 표시하도록 try-catch를 추가한다.

---

## BUG-004: 삭제 시 API 호출이 애니메이션 이후에 실행되어 UX 지연 발생

- **심각도**: Major
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 할일 항목의 삭제 버튼을 클릭한다
  2. slideOut 애니메이션(250ms) + collapsing 트랜지션(200ms) 완료를 기다린다
  3. 그 후에야 서버 API 호출이 시작된다
- **기대 결과**: 삭제 API 호출은 즉시 실행되고, 애니메이션은 병렬로 진행된다
- **실제 결과**: `handleDelete` 함수에서 `animationend` -> `transitionend` 이후에 `deleteTodoApi(id)`를 호출하므로 최소 450ms 이상 지연 후 서버 요청이 시작된다. API 실패 시 항목이 이미 시각적으로 사라진 상태여서 복구가 어색하다.
- **코드 위치**: `src/js/app.js` 299~324행
- **수정 방법**: 삭제 API 호출을 애니메이션 시작과 동시에 병렬로 실행한다. API가 실패하면 항목을 다시 표시하는 롤백 로직을 추가한다.

---

## BUG-005: 빠른 연속 클릭 방지 미구현 (완료 토글)

- **심각도**: Major
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 할일 항목의 체크박스를 빠르게 2~3회 연속 클릭한다
- **기대 결과**: 첫 번째 클릭만 처리되고 나머지는 무시되거나, 각 요청이 순차적으로 처리된다
- **실제 결과**: `handleToggle`에서 중복 클릭 방지가 없어 여러 PATCH 요청이 동시에 발생한다. 이로 인해 race condition이 발생하여 서버 상태와 클라이언트 상태가 불일치할 수 있다.
- **코드 위치**: `src/js/app.js` 283~297행
- **기획서 근거**: `qc.md` 60행, `planning-detail.md`: "빠른 연속 클릭 (더블 클릭 방지)"
- **수정 방법**: 항목별로 처리 중 플래그를 두거나, 토글 진행 중인 ID를 Set으로 관리하여 중복 요청을 방지한다.

---

## BUG-006: 빠른 연속 삭제 클릭 시 동일 항목 중복 삭제 요청

- **심각도**: Major
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 할일 항목의 삭제 버튼을 빠르게 2회 클릭한다
- **기대 결과**: 첫 번째 클릭만 처리된다
- **실제 결과**: `handleDelete`에서 DOM 쿼리 `querySelector('[data-id=...]')`로 항목을 찾는데, 첫 번째 클릭 시 애니메이션만 시작되고 DOM에서 아직 제거되지 않았으므로 두 번째 클릭에서도 같은 항목을 찾아 중복 처리가 시작된다. `pointer-events: none`은 `todo-item--leaving` 클래스에 있지만, 삭제 버튼 클릭은 `todo-item__content`에서 발생하므로 해당 클래스가 부모인 `todo-item`(li)에 적용되어도 이벤트 전파를 완전히 막지 못할 수 있다.
- **코드 위치**: `src/js/app.js` 299~324행, `src/css/style.css` 563~565행
- **수정 방법**: `handleDelete` 시작 시 항목에 `data-deleting` 속성을 추가하고, 함수 시작 부분에서 이미 삭제 중인 항목인지 확인하는 가드를 추가한다.

---

## BUG-007: 전체 완료 상태에서 구분선 표시 로직 불일치

- **심각도**: Minor
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 할일 3개를 추가한다
  2. 3개 모두 완료 처리한다
  3. 구분선이 표시되는지 확인한다
- **기대 결과**: 기획서에 따르면 전체 완료 시에도 구분선이 표시된다 (planning-detail.md 236행: "구분선: 표시 (상단에 미완료 항목 없음)")
- **실제 결과**: 코드에서 `incomplete.length === 0 && complete.length > 0`일 때 `divider.hidden = false`로 구분선을 표시하므로 이 부분은 맞다. 다만 구분선 표시 로직이 두 번째 조건으로 분리되어 있어 코드 가독성은 떨어지지만 동작은 정상이다.
- **코드 위치**: `src/js/app.js` 234~239행
- **참고**: 이 항목은 동작 자체는 정상이나, 코드 정리가 필요하다. 조건을 `complete.length > 0`으로 통합 가능하다.
- **수정 방법**: 구분선 표시 조건을 `divider.hidden = complete.length === 0;`으로 단순화한다.

---

## BUG-008: 완료 정렬 규칙 - 프론트엔드에서 정렬하지 않고 서버 응답에 의존

- **심각도**: Minor
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 여러 할일을 추가한다
  2. 일부를 완료 처리한다
  3. 완료 토글 후 `renderTodos()`가 호출될 때 정렬 순서를 확인한다
- **기대 결과**: 완료 항목은 `completedAt` 내림차순(최근 완료가 위), 미완료 항목은 `createdAt` 오름차순
- **실제 결과**: `renderTodos()`에서 `todos` 배열을 그대로 `filter`만 하고 정렬하지 않는다. 최초 로드 시 서버에서 정렬된 데이터를 받지만, `handleAdd`에서 `todos.push(newTodo)`로 추가하거나 `handleToggle`에서 배열을 업데이트한 후에는 서버 정렬이 적용되지 않은 상태로 렌더링된다.
- **코드 위치**: `src/js/app.js` 209~253행
- **수정 방법**: `renderTodos()` 내에서 `incomplete`를 `createdAt` 오름차순, `complete`를 `completedAt` 내림차순으로 정렬한 후 렌더링한다.

---

## BUG-009: FLIP 애니메이션 미구현 (완료/미완료 토글 시 항목 이동)

- **심각도**: Minor
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 미완료 할일을 완료 처리한다
  2. 항목이 완료 영역으로 이동하는 과정을 확인한다
- **기대 결과**: 항목이 현재 위치에서 완료 영역으로 부드럽게 이동하는 FLIP 애니메이션이 적용된다 (interaction-spec.md 366~387행)
- **실제 결과**: `renderTodos()`가 전체 목록을 다시 렌더링(`textContent = ''` 후 재생성)하므로 이동 애니메이션 없이 즉시 재배치된다. `.todo-item--moving` CSS 클래스는 정의되어 있으나 JS에서 사용되지 않는다.
- **코드 위치**: `src/js/app.js` 209~253행, `src/css/style.css` 578~580행
- **수정 방법**: FLIP 기법을 구현하거나, 최소한 토글 시 대상 항목에 slideIn 애니메이션을 적용하여 시각적 피드백을 제공한다.

---

## BUG-010: 삭제 시 collapsing 트랜지션에서 transitionend가 여러 번 발생 가능

- **심각도**: Major
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 할일 항목을 삭제한다
  2. collapsing 트랜지션 중에 `max-height`, `padding`, `border-bottom-width` 3개 속성이 동시에 전환된다
- **기대 결과**: `transitionend` 핸들러가 1회만 실행된다
- **실제 결과**: `transitionend` 이벤트가 속성별로 발생하므로(최대 3회), `deleteTodoApi`가 3회 호출될 수 있다. `removeEventListener`가 첫 번째 호출에서 실행되지만, 이벤트가 동시에 큐잉되어 있으면 제거 전에 여러 번 발생할 수 있다.
- **코드 위치**: `src/js/app.js` 313~323행
- **수정 방법**: `transitionend` 핸들러에서 `{ once: true }`를 사용하거나, 특정 속성(예: `e.propertyName === 'max-height'`)만 처리하도록 필터링한다.

---

## BUG-011: 네트워크 오류 시 fetch 자체 실패에 대한 처리 부재

- **심각도**: Minor
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 네트워크 연결을 끊는다
  2. 할일 추가/삭제/토글을 시도한다
- **기대 결과**: "네트워크 연결을 확인해주세요" 등의 적절한 에러 메시지가 표시된다
- **실제 결과**: `apiRequest`에서 `fetch` 자체가 실패하면(TypeError: Failed to fetch), catch 블록의 `err.message`가 브라우저 기본 에러 메시지(영어)를 표시한다.
- **코드 위치**: `src/js/app.js` 51~67행
- **수정 방법**: `fetch` 호출을 try-catch로 감싸고, 네트워크 오류인 경우 한국어 에러 메시지를 표시한다.

---

## BUG-012: 서버 데이터 파일 디렉토리 자동 생성 미구현

- **심각도**: Major
- **담당**: backend
- **상태**: Open
- **재현 단계**:
  1. `server/data/` 디렉토리가 없는 상태에서 서버를 시작한다
  2. 할일 추가를 시도한다
- **기대 결과**: 디렉토리가 자동 생성되고 데이터가 저장된다
- **실제 결과**: `writeData()`에서 `fs.writeFileSync`가 `ENOENT` 에러를 발생시킨다. `readData()`는 try-catch로 보호되지만, `writeData()`는 예외 처리가 없다.
- **코드 위치**: `server/routes/todos.js` 18~20행
- **수정 방법**: `writeData()` 실행 전 `fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true })`로 디렉토리를 보장한다. 또는 서버 시작 시 디렉토리 존재를 확인한다.

---

## BUG-013: 서버에서 HTML 이스케이프된 텍스트의 길이 검증 불일치

- **심각도**: Minor
- **담당**: backend
- **상태**: Open
- **재현 단계**:
  1. 95자의 텍스트에 `&`를 5개 포함하여 입력한다 (총 100자 이내)
  2. 서버에서 `escapeHtml` 적용 후 `&` -> `&amp;`로 변환되어 저장 길이가 100자 초과
- **기대 결과**: 사용자가 입력한 원본 텍스트 기준으로 100자 제한이 적용된다
- **실제 결과**: 서버에서 trim 후 길이 체크 -> escapeHtml 순서이므로 실제 저장되는 텍스트는 100자를 초과할 수 있다. (BUG-001 수정으로 escapeHtml을 제거하면 이 문제도 해결됨)
- **코드 위치**: `server/routes/todos.js` 111~139행
- **수정 방법**: BUG-001 수정과 함께 `escapeHtml()`을 제거하면 해결된다.

---

## BUG-014: 기획서 데이터 저장 방식 불일치 (LocalStorage vs 서버 API)

- **심각도**: Minor
- **담당**: frontend, backend
- **상태**: Open
- **재현 단계**: N/A (설계 불일치)
- **기대 결과**: 기획서(planning.md)에는 "LocalStorage (서버 없이 브라우저 로컬 저장)"이라고 명시되어 있다
- **실제 결과**: 실제 구현은 Node.js + Express 서버 API + 파일 시스템(JSON) 기반으로 동작한다. API 명세서(api-spec.md)에 서버 API가 정의되어 있으므로 의도된 변경으로 보인다.
- **코드 위치**: 전체
- **수정 방법**: 기획서(planning.md)의 데이터 저장 방식을 "Node.js + Express 서버 (JSON 파일 저장)"으로 업데이트하여 문서 정합성을 맞춘다. 기능적 버그는 아님.

---

## BUG-015: visualViewport API를 이용한 키보드 대응 미구현

- **심각도**: Minor
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. iOS Safari에서 하단 입력창을 탭하여 키보드를 올린다
  2. 키보드가 입력창을 가리는지 확인한다
- **기대 결과**: screen-spec.md 290~295행에 따르면, `visualViewport` API를 활용하여 입력창이 키보드 위에 올바르게 위치하도록 JS에서 처리해야 한다
- **실제 결과**: `visualViewport` 관련 코드가 JS에 없다. `position: fixed; bottom: 0`과 `100dvh`에 의존하고 있다.
- **코드 위치**: `src/js/app.js` (미구현)
- **수정 방법**: `visualViewport.resize` 이벤트를 감지하여 입력 영역의 `bottom` 값을 조정하는 로직을 추가한다. 일부 브라우저(특히 구형 iOS Safari)에서는 `100dvh`만으로 불충분할 수 있다.

---

## BUG-016: 미완료로 복원 시 취소선 제거 애니메이션 클래스 미적용

- **심각도**: Minor
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 완료된 할일을 다시 클릭하여 미완료로 복원한다
  2. 취소선이 제거되는 애니메이션을 확인한다
- **기대 결과**: `strikethrough-reverse` 애니메이션이 적용되어 취소선이 서서히 사라진다 (interaction-spec.md 106~115행)
- **실제 결과**: `handleToggle`이 `renderTodos()`를 호출하여 전체 목록을 다시 렌더링하므로, `.todo-item--uncompleting` 클래스가 적용되지 않는다. CSS에는 `.todo-item--uncompleting .todo-text::after` 스타일이 정의되어 있지만 JS에서 사용하지 않는다.
- **코드 위치**: `src/js/app.js` 283~297행, `src/css/style.css` 370~372행
- **수정 방법**: 토글 시 전체 재렌더링 대신, 해당 항목에 `.todo-item--uncompleting` 클래스를 추가하고 애니메이션 완료 후 DOM을 재배치하는 방식으로 변경한다.

---

## BUG-017: 삭제 버튼 터치 영역 44px 미달 가능성

- **심각도**: Cosmetic
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 모바일에서 삭제 버튼(X)을 탭한다
- **기대 결과**: Apple HIG 기준 최소 44x44px 터치 영역이 확보되어야 한다 (planning-detail.md 354행)
- **실제 결과**: `.btn-delete`는 `width: 32px; height: 32px; padding: 6px`으로 설정. 패딩을 포함해도 실제 터치 영역은 `32px`(padding은 내부). screen-spec.md에서는 "32px 아이콘 + 패딩으로 44px 확보 (padding 6px 추가)"라고 명시했으나, `box-sizing: border-box` 적용 시 padding이 32px 안에 포함되므로 실제 터치 영역은 32px이다.
- **코드 위치**: `src/css/style.css` 375~392행
- **수정 방법**: `.btn-delete`의 크기를 `width: 44px; height: 44px`로 변경하거나, 별도 터치 패딩 영역을 추가한다.

---

## BUG-018: toast 에러 메시지에 대한 CSS 클래스 미정의

- **심각도**: Cosmetic
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 서버 에러가 발생한다
  2. toast 에러 메시지가 표시된다
- **기대 결과**: 디자인 시스템에 정의된 스타일이 적용된다
- **실제 결과**: `showError` 함수에서 인라인 스타일(`style.cssText`)로 직접 스타일을 적용한다. CSS 파일에 `.toast-error` 클래스가 없어 디자인 시스템과의 일관성이 떨어진다.
- **코드 위치**: `src/js/app.js` 33~45행
- **수정 방법**: `src/css/style.css`에 `.toast-error` 클래스를 추가하고, JS에서 인라인 스타일 대신 클래스를 사용한다.

---

## BUG-019: 서버 writeData에 에러 처리 없음

- **심각도**: Major
- **담당**: backend
- **상태**: Open
- **재현 단계**:
  1. 디스크 공간이 부족하거나 파일 권한이 없는 상태에서 할일을 추가한다
- **기대 결과**: 적절한 500 에러가 클라이언트에 반환된다
- **실제 결과**: `writeData` 함수에 try-catch가 없어, `fs.writeFileSync` 에러가 Express의 글로벌 에러 핸들러까지 전파되지만, 라우터에서 해당 에러를 잡지 않으므로 UnhandledError가 발생할 수 있다.
- **코드 위치**: `server/routes/todos.js` 18~20행
- **수정 방법**: `writeData`에 try-catch를 추가하거나, 각 라우트 핸들러를 try-catch로 감싸서 에러를 `next(err)`로 전달한다.

---

## BUG-020: GET /api/todos에서 date 쿼리 파라미터와 자동 초기화 로직 충돌

- **심각도**: Minor
- **담당**: backend
- **상태**: Open
- **재현 단계**:
  1. `GET /api/todos?date=2026-03-31` 요청을 보낸다
  2. 현재 저장된 데이터의 date가 `2026-04-01`이다
- **기대 결과**: 2026-03-31의 데이터를 조회한다 (있으면 반환, 없으면 빈 목록)
- **실제 결과**: `ensureTodayData(data, date)` 함수가 호출되어 현재 저장 데이터의 date와 요청 date가 다르면 기존 데이터를 삭제하고 요청한 날짜로 초기화한다. 즉, 과거 날짜로 GET 요청만 해도 오늘 날짜의 데이터가 삭제된다.
- **코드 위치**: `server/routes/todos.js` 70~97행
- **수정 방법**: GET 요청에서는 `ensureTodayData`를 호출하지 않고, 저장된 date와 요청 date가 일치하는 경우에만 데이터를 반환하며 불일치 시 빈 목록을 반환한다 (데이터 삭제 없이).

---

## BUG-021: 체크박스에 aria-checked 속성이 토글 시 업데이트되지 않음

- **심각도**: Minor
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 체크박스를 클릭하여 완료 상태를 토글한다
  2. 접근성 도구로 aria-checked 값을 확인한다
- **기대 결과**: aria-checked가 true/false로 토글된다
- **실제 결과**: `renderTodos()`가 전체 목록을 재생성하므로 새로 만들어진 요소에는 올바른 값이 들어간다. 그러나 재렌더링 방식이기 때문에 스크린리더가 상태 변화를 알림(aria-live)으로 안내하지 못할 수 있다.
- **코드 위치**: `src/js/app.js` 150~207행
- **수정 방법**: 상태 변경 시 전체 재렌더링 대신 해당 요소만 업데이트하거나, `aria-live="polite"` 영역에 상태 변경 메시지를 추가한다.

---

## BUG-022: progress-bar-fill--complete와 progress-bar-fill--half 클래스 간 스타일 충돌

- **심각도**: Cosmetic
- **담당**: frontend
- **상태**: Open
- **재현 단계**:
  1. 50% 이상 완료 상태에서 100% 완료로 변경한다
  2. 프로그레스 바 색상 전환을 확인한다
- **기대 결과**: 100%일 때 단색 그린(`--color-success`)으로 표시된다
- **실제 결과**: 코드에서는 `classList.remove`로 이전 클래스를 제거하므로 동작은 정상이나, `progress-bar-fill--complete` 클래스에서 `background-color`를 사용하는 반면 `progress-bar-fill--half`는 `background`(shorthand)를 사용한다. shorthand와 longhand 간 우선순위 문제가 발생할 수 있다.
- **코드 위치**: `src/css/style.css` 169~176행
- **수정 방법**: `progress-bar-fill--complete`에서도 `background`(shorthand)를 사용하여 일관성을 맞춘다: `background: var(--color-success);`

---

## BUG-023: 서버에서 동시 요청 시 파일 읽기/쓰기 경합 조건

- **심각도**: Minor
- **담당**: backend
- **상태**: Open
- **재현 단계**:
  1. 두 개의 요청이 동시에 들어온다 (예: 빠른 연속 삭제)
  2. 첫 번째 요청이 readData 후 writeData 전에, 두 번째 요청이 readData를 실행한다
- **기대 결과**: 두 요청 모두 정상적으로 처리된다
- **실제 결과**: `readData`와 `writeData`가 동기 함수(`readFileSync/writeFileSync`)이므로 Node.js의 단일 스레드에서는 동시 실행이 불가능하다. 그러나 향후 비동기로 전환 시 경합 조건이 발생할 수 있다. 현재는 문제없음.
- **코드 위치**: `server/routes/todos.js` 9~20행
- **수정 방법**: 현재는 문제없으나, 참고 사항으로 기록한다.
