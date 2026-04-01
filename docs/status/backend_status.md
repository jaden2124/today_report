# 백엔드 에이전트 작업 상태

| 항목 | 상태 |
|------|------|
| 최종 업데이트 | 2026-04-01 |
| 전체 진행률 | 100% |
| 현재 단계 | QC/보안 이슈 수정 완료 |

---

## QC/보안 이슈 수정 내역

### Critical
- [x] **BUG-001 / SEC-006**: 이중 이스케이프 제거 — `escapeHtml()` 함수 및 호출 제거, 원본 텍스트 그대로 저장
- [x] **SEC-001**: CORS 설정 강화 — 와일드카드(`*`) 대신 `http://localhost:3000`으로 제한

### High
- [x] **SEC-002**: 요청 본문 크기 제한 — `express.json({ limit: '1kb' })` 설정
- [x] **SEC-003**: Rate Limiting 적용 — `express-rate-limit` 패키지 설치, 분당 100회 제한

### Major
- [x] **BUG-012**: data 디렉토리 자동 생성 — `writeData()`에서 디렉토리 존재 여부 확인 후 자동 생성
- [x] **BUG-019**: writeData 에러 핸들링 — 모든 라우트 핸들러를 try-catch로 감싸서 에러를 `next(err)`로 전달

### Medium
- [x] **SEC-004**: HTTP 보안 헤더 설정 — `helmet` 패키지 설치 및 적용 (CSP 포함)
- [x] **SEC-005**: 할일 개수 제한 — 하루 최대 100개 제한
- [x] **SEC-007**: Prototype Pollution 방어 — `__proto__`, `constructor`, `prototype` 키 필터링

### Low
- [x] **SEC-008**: 정적 파일 dotfiles 차단 — `express.static`에 `dotfiles: 'deny'` 옵션 추가
- [x] **SEC-010**: X-Powered-By 헤더 제거 — `app.disable('x-powered-by')` + helmet 적용

---

## 완료된 작업

### 1. 프로젝트 세팅
- [x] `server/package.json` 생성 (express, cors, uuid, helmet, express-rate-limit 의존성)
- [x] `npm install` 완료

### 2. 서버 개발
- [x] `server/index.js` — Express 서버 엔트리포인트
  - helmet 보안 헤더 미들웨어
  - CORS 미들웨어 (오리진 제한)
  - JSON body parser (1kb 제한)
  - Rate Limiting (분당 100회)
  - 요청 로깅 미들웨어
  - 에러 핸들링 미들웨어
  - 정적 파일 서빙 (`src/` 디렉토리, dotfiles 차단)
  - X-Powered-By 헤더 비활성화
  - 포트 3000 (환경 변수 `PORT`로 변경 가능)

- [x] `server/routes/todos.js` — 할일 API 라우터
  - `GET /api/todos` — 할일 목록 조회 (date 쿼리 파라미터 지원, 날짜 변경 시 자동 초기화)
  - `POST /api/todos` — 할일 추가 (text 검증, 100개 제한, Prototype Pollution 방어)
  - `PATCH /api/todos/:id` — 완료 상태 토글 (Prototype Pollution 방어)
  - `DELETE /api/todos/:id` — 할일 개별 삭제
  - `DELETE /api/todos` — 전체 할일 삭제
  - 모든 핸들러에 try-catch 에러 핸들링 적용

- [x] `server/data/todos.json` — 초기 빈 데이터 파일 (디렉토리 자동 생성)

### 3. API 명세 준수
- [x] 응답 형식: `{ success, data }` 또는 `{ success, error: { code, message } }`
- [x] 에러 코드: EMPTY_TEXT, TEXT_TOO_LONG, INVALID_REQUEST, INVALID_DATE_FORMAT, TODO_NOT_FOUND, TODO_LIMIT_EXCEEDED, RATE_LIMIT_EXCEEDED, INTERNAL_ERROR
- [x] 데이터 모델: id(UUID v4), text, completed, createdAt, completedAt
- [x] 정렬: 미완료(createdAt 오름차순) → 완료(completedAt 내림차순)
- [x] summary 객체: total, completed, progress
- [x] trim 처리 (escapeHtml 제거 — 프론트엔드 textContent가 XSS 방지)

---

## 서버 실행 방법

```bash
cd server
npm start
```

서버가 `http://localhost:3000`에서 실행됩니다.

---

## 산출물

| 파일 | 설명 |
|------|------|
| `server/index.js` | Express 서버 엔트리포인트 |
| `server/routes/todos.js` | 할일 API 라우터 |
| `server/data/todos.json` | 데이터 저장 파일 |
| `server/package.json` | 프로젝트 설정 및 의존성 |
