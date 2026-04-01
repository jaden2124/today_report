# 보안 점검 리포트

- **점검일**: 2026-04-01
- **점검 대상**: 오늘 할일 (Today Todo) 앱
- **점검 범위**: 프론트엔드(`src/`), 백엔드(`server/`)
- **점검자**: 보안 에이전트

---

## 요약

| 위험도 | 건수 |
|--------|------|
| Critical | 1 |
| High | 2 |
| Medium | 4 |
| Low | 2 |
| Info | 4 |
| **합계** | **13** |

---

## SEC-001: CORS 전체 허용 (와일드카드)

- **위험도**: Critical
- **분류**: 설정미비
- **담당**: backend
- **상태**: Open
- **설명**: `server/index.js:9`에서 `app.use(cors())`로 CORS를 아무 옵션 없이 사용하고 있다. 이는 모든 오리진(`*`)에서의 요청을 허용하는 것으로, 공격자가 악성 웹사이트에서 사용자의 브라우저를 통해 API를 호출할 수 있다.
- **영향**: CSRF와 결합하여 사용자의 할일 데이터 조회/변조/삭제가 가능하다. 악성 사이트가 사용자 모르게 API를 호출하여 데이터를 탈취하거나 전체 삭제할 수 있다.
- **권장 조치**:
  - 허용할 오리진을 명시적으로 지정한다.
  ```js
  // server/index.js
  app.use(cors({
    origin: process.env.ALLOWED_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type']
  }));
  ```
- **참조 코드 위치**: `server/index.js:9`

---

## SEC-002: 요청 본문 크기 제한 없음

- **위험도**: High
- **분류**: 설정미비
- **담당**: backend
- **상태**: Open
- **설명**: `express.json()` 미들웨어에 `limit` 옵션이 설정되어 있지 않다. 기본값은 100KB이지만 명시적으로 설정하지 않으면 의도치 않게 큰 요청이 들어올 수 있으며, 악의적으로 대용량 JSON을 보내 서버 메모리를 소모시킬 수 있다.
- **영향**: 대용량 요청으로 인한 서버 메모리 소모, DoS 공격 가능성.
- **권장 조치**:
  ```js
  // server/index.js
  app.use(express.json({ limit: '10kb' }));
  ```
- **참조 코드 위치**: `server/index.js:10`

---

## SEC-003: Rate Limiting 미적용

- **위험도**: High
- **분류**: 설정미비
- **담당**: backend
- **상태**: Open
- **설명**: API 엔드포인트에 Rate Limiting이 전혀 적용되어 있지 않다. 공격자가 무제한으로 요청을 보내 서버 리소스를 소모시키거나, 대량의 할일을 생성하여 파일 시스템을 채울 수 있다.
- **영향**: DoS 공격에 취약. 대량 POST 요청으로 todos.json 파일 크기 무한 증가, 파일 시스템 I/O 병목 발생.
- **권장 조치**:
  ```js
  // server/index.js
  const rateLimit = require('express-rate-limit');

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15분
    max: 100, // 15분당 100회
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.'
      }
    }
  });

  app.use('/api/', limiter);
  ```
  ```bash
  npm install express-rate-limit
  ```
- **참조 코드 위치**: `server/index.js` (전체)

---

## SEC-004: HTTP 보안 헤더 미설정

- **위험도**: Medium
- **분류**: 설정미비
- **담당**: backend
- **상태**: Open
- **설명**: 응답에 보안 관련 HTTP 헤더가 전혀 설정되어 있지 않다. `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`, `X-XSS-Protection`, `Strict-Transport-Security` 등이 모두 누락되어 있다.
- **영향**:
  - MIME 타입 스니핑을 통한 XSS 공격 가능
  - 클릭재킹(Clickjacking) 공격에 노출
  - CSP 미설정으로 인라인 스크립트 삽입 가능
- **권장 조치**:
  ```js
  // server/index.js - helmet 패키지 사용 권장
  const helmet = require('helmet');
  app.use(helmet());

  // 또는 수동 설정:
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'");
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  ```
  ```bash
  npm install helmet
  ```
- **참조 코드 위치**: `server/index.js` (전체)

---

## SEC-005: 서버 측 할일 개수 제한 없음

- **위험도**: Medium
- **분류**: 설정미비
- **담당**: backend
- **상태**: Open
- **설명**: POST `/api/todos` 엔드포인트에 하루당 생성 가능한 할일 개수 제한이 없다. Rate Limiting 없이 사용 시 공격자가 수만 개의 할일을 생성하여 `todos.json` 파일 크기를 비정상적으로 증가시킬 수 있다.
- **영향**: 파일 시스템 공간 고갈, 파일 읽기/쓰기 성능 저하, 서버 불안정.
- **권장 조치**:
  ```js
  // server/routes/todos.js - POST 핸들러 내부
  if (data.todos.length >= 50) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'TODO_LIMIT_EXCEEDED',
        message: '할일은 하루에 최대 50개까지 추가할 수 있습니다.'
      }
    });
  }
  ```
- **참조 코드 위치**: `server/routes/todos.js:100-152`

---

## SEC-006: 이중 이스케이프 문제 (Double Encoding)

- **위험도**: Medium
- **분류**: XSS
- **담당**: backend
- **상태**: Open
- **설명**: `server/routes/todos.js:139`에서 `escapeHtml(text)`로 서버 측에서 HTML 이스케이프를 수행한다. 그런데 프론트엔드 `src/js/app.js:184`에서는 `textSpan.textContent = todo.text`로 `textContent`를 사용하여 이미 안전하게 텍스트를 삽입하고 있다. 결과적으로 사용자가 `&`를 입력하면 `&amp;`로 저장되고, 화면에는 `&amp;`가 그대로 표시되는 이중 이스케이프 문제가 발생한다.
- **영향**: 사용자가 `<`, `>`, `&`, `"`, `'` 등의 문자가 포함된 할일을 입력하면 의도하지 않은 문자(`&amp;`, `&lt;` 등)가 화면에 표시된다. 데이터 무결성 문제.
- **권장 조치**:
  - 프론트엔드에서 `textContent`를 사용하므로 서버 측 `escapeHtml`은 불필요하다. 단, `innerHTML`을 사용하는 곳이 없는 것을 확인한 뒤 제거해야 한다.
  ```js
  // server/routes/todos.js - POST 핸들러에서 escapeHtml 제거
  const todo = {
    id: uuidv4(),
    text: text,  // escapeHtml 제거
    completed: false,
    createdAt: new Date().toISOString(),
    completedAt: null
  };
  ```
  - 또는, 서버에서 이스케이프를 유지하려면 프론트엔드에서 디코딩 로직을 추가해야 한다. 전자가 더 깔끔한 방법이다.
- **참조 코드 위치**: `server/routes/todos.js:139`, `src/js/app.js:184`

---

## SEC-007: Prototype Pollution 가능성

- **위험도**: Medium
- **분류**: Injection
- **담당**: backend
- **상태**: Open
- **설명**: PATCH `/api/todos/:id` 엔드포인트에서 `req.body.completed` 값을 직접 `todo.completed`에 할당한다. `req.body`에 `__proto__`, `constructor`, `prototype` 등의 키가 포함될 경우 Prototype Pollution 공격이 가능할 수 있다. Express의 `express.json()`은 기본적으로 `JSON.parse`를 사용하므로 직접적 `__proto__` 오염은 어렵지만, 방어적으로 허용 필드만 추출하는 것이 안전하다.
- **영향**: 잠재적으로 Object prototype이 오염되어 예측 불가능한 동작 발생 가능.
- **권장 조치**:
  ```js
  // server/routes/todos.js - PATCH 핸들러
  const { completed } = req.body;
  if (typeof completed !== 'boolean') {
    return res.status(400).json({ /* ... */ });
  }
  // 이미 구조분해 할당으로 필요한 값만 추출하므로 안전
  // 추가로 Object.keys 검증 가능:
  const allowedKeys = ['completed'];
  const bodyKeys = Object.keys(req.body);
  if (bodyKeys.some(k => !allowedKeys.includes(k))) {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_REQUEST', message: '허용되지 않은 필드가 포함되어 있습니다.' }
    });
  }
  ```
- **참조 코드 위치**: `server/routes/todos.js:155-189`

---

## SEC-008: 정적 파일 서빙 범위 점검

- **위험도**: Low
- **분류**: 정보노출
- **담당**: backend
- **상태**: Open
- **설명**: `express.static(path.join(__dirname, '..', 'src'))`로 `src/` 디렉토리 전체를 정적 파일로 서빙한다. 현재 `src/` 디렉토리에는 HTML, CSS, JS만 존재하여 서버 코드(`server/`)는 노출되지 않는다. 그러나 `src/` 디렉토리에 설정 파일이나 소스맵 등이 추가될 경우 노출 위험이 있다.
- **영향**: `src/` 디렉토리에 민감한 파일이 추가될 경우 의도치 않게 외부에 노출될 수 있다.
- **권장 조치**:
  - `.dotfiles` 옵션을 `'deny'`로 설정하여 숨김 파일 접근을 차단한다.
  ```js
  app.use(express.static(path.join(__dirname, '..', 'src'), {
    dotfiles: 'deny',
    index: 'index.html'
  }));
  ```
- **참조 코드 위치**: `server/index.js:18`

---

## SEC-009: 파일 기반 데이터 저장의 동시성 문제

- **위험도**: Low
- **분류**: 기타
- **담당**: backend
- **상태**: Open
- **설명**: `readData()`와 `writeData()`가 동기 파일 I/O(`readFileSync`, `writeFileSync`)를 사용한다. 동시에 여러 요청이 들어올 경우 Race Condition이 발생하여 데이터가 유실될 수 있다. 예를 들어 두 요청이 동시에 `readData()`를 호출하면 이전 쓰기 결과가 덮어씌워질 수 있다.
- **영향**: 동시 요청 시 데이터 유실 가능. 운영 환경에서 여러 사용자가 동시 접근 시 문제 발생.
- **권장 조치**:
  - 파일 잠금(file locking) 메커니즘을 적용하거나, 메모리 내 큐를 사용하여 직렬화한다.
  - 프로덕션에서는 SQLite 또는 다른 DB 사용을 권장한다.
  ```js
  // proper-lockfile 패키지 활용 예시
  const lockfile = require('proper-lockfile');

  async function safeWriteData(data) {
    const release = await lockfile.lock(DATA_FILE);
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } finally {
      await release();
    }
  }
  ```
- **참조 코드 위치**: `server/routes/todos.js:9-20`

---

## SEC-010: X-Powered-By 헤더 노출

- **위험도**: Info
- **분류**: 정보노출
- **담당**: backend
- **상태**: Open
- **설명**: Express는 기본적으로 `X-Powered-By: Express` 헤더를 응답에 포함한다. 이를 통해 공격자가 서버 프레임워크를 파악하고, 알려진 취약점을 대상으로 공격할 수 있다.
- **영향**: 서버 기술 스택 노출로 인한 표적 공격 가능성 증가.
- **권장 조치**:
  ```js
  // server/index.js
  app.disable('x-powered-by');
  // 또는 helmet 사용 시 자동 비활성화
  ```
- **참조 코드 위치**: `server/index.js` (전체)

---

## SEC-011: 프론트엔드 입력값 추가 검증 부재

- **위험도**: Info
- **분류**: 기타
- **담당**: frontend
- **상태**: Open
- **설명**: 프론트엔드에서 `maxlength="100"` 속성으로 길이를 제한하고, `trim()` 후 빈 문자열 체크를 수행한다. 그러나 DevTools에서 `maxlength`를 제거하면 100자 초과 입력이 가능하다. 서버 측에서 100자 제한이 있으므로(`server/routes/todos.js:123`) 보안상 큰 문제는 아니지만, UX 관점에서 프론트엔드에도 JavaScript 레벨의 길이 검증이 있으면 좋다.
- **영향**: 프론트엔드 검증만 믿고 서버 검증을 누락하는 실수를 방지하기 위한 방어 계층 추가.
- **권장 조치**:
  ```js
  // src/js/app.js - handleAdd 함수 내부
  function handleAdd() {
    var text = inputTodo.value.trim();
    if (!text) { /* ... */ return; }
    if (text.length > 100) {
      showError('할일은 100자 이내로 입력해주세요.');
      return;
    }
    // ... 기존 로직
  }
  ```
- **참조 코드 위치**: `src/js/app.js:259-281`

---

## SEC-012: 콘솔 로그에 요청 URL 전체 출력

- **위험도**: Info
- **분류**: 정보노출
- **담당**: backend
- **상태**: Open
- **설명**: `server/index.js:14`에서 모든 요청의 메서드와 URL을 stdout에 출력한다. 현재는 민감 정보(인증 토큰, 비밀번호 등)가 URL에 포함되지 않으므로 즉각적 위험은 없으나, 향후 인증 기능이 추가될 경우 쿼리 파라미터로 전달되는 토큰이 로그에 기록될 수 있다.
- **영향**: 향후 기능 확장 시 민감 정보가 로그에 기록될 가능성.
- **권장 조치**:
  - 프로덕션 환경에서는 로그 레벨 관리 라이브러리(예: `winston`, `pino`)를 사용하고, 민감 데이터 마스킹을 적용한다.
- **참조 코드 위치**: `server/index.js:12-16`

---

## SEC-013: npm 의존성 취약점

- **위험도**: Info
- **분류**: 기타
- **담당**: backend
- **상태**: Open
- **설명**: `npm audit` 실행 결과 현재 알려진 취약점은 **0건**으로 확인되었다. (`found 0 vulnerabilities`)
- **영향**: 현재는 안전하나, 의존성 업데이트 시 주기적으로 `npm audit`을 실행해야 한다.
- **권장 조치**:
  - CI/CD 파이프라인에 `npm audit` 단계를 추가한다.
  - `package-lock.json`을 버전 관리에 포함한다.
- **참조 코드 위치**: `server/package.json`

---

## 전체 요약

### 즉시 조치 필요 (Critical/High)
1. **SEC-001**: CORS 와일드카드 허용 - 오리진 제한 필수
2. **SEC-002**: 요청 본문 크기 제한 - `express.json({ limit })` 설정
3. **SEC-003**: Rate Limiting 미적용 - `express-rate-limit` 도입

### 수정 권장 (Medium)
4. **SEC-004**: HTTP 보안 헤더 - `helmet` 패키지 도입
5. **SEC-005**: 할일 개수 제한 - 서버 측 최대 개수 검증
6. **SEC-006**: 이중 이스케이프 - `escapeHtml` 제거 또는 프론트엔드 디코딩
7. **SEC-007**: Prototype Pollution - 허용 필드 화이트리스트

### 개선 권장 (Low/Info)
8. **SEC-008** ~ **SEC-013**: 정적 파일 설정, 동시성, 헤더 노출, 입력 검증, 로그 관리, 의존성 모니터링
