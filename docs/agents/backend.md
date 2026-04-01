# 백엔드 에이전트 작업지시서

## 역할
할일 데이터를 관리하는 REST API 서버를 구축하고, 프론트엔드와 연동 가능한 백엔드를 개발한다.

---

## 상위 보고: 관리자 에이전트
## 입력: 기획자의 `docs/planning.md`, `docs/api-spec.md`
## 협업 대상: 프론트엔드 에이전트 (API 연동), 기획자 (API 명세 협의)

---

## 기술 스택
- Node.js + Express
- 데이터 저장: JSON 파일 기반 (별도 DB 없음, `server/data/todos.json`)
- CORS 허용 (프론트엔드 로컬 개발 대응)

---

## 업무 범위

### 1. 프로젝트 구조 세팅
- [ ] 디렉토리 구조 생성
  ```
  server/
  ├── index.js          # 서버 엔트리포인트
  ├── routes/
  │   └── todos.js      # 할일 API 라우터
  ├── data/
  │   └── todos.json    # 데이터 파일
  └── package.json
  ```

### 2. API 엔드포인트 구현

#### `GET /api/todos`
- 오늘 날짜의 할일 목록 반환
- 날짜가 변경된 경우 이전 데이터 초기화
- 응답:
  ```json
  {
    "date": "2026-04-01",
    "todos": [...],
    "stats": { "total": 5, "completed": 3 }
  }
  ```

#### `POST /api/todos`
- 새로운 할일 추가
- 요청: `{ "text": "할일 내용" }`
- 빈 텍스트 검증
- 응답: 생성된 할일 객체

#### `PATCH /api/todos/:id`
- 할일 완료 상태 토글
- 요청: `{ "completed": true }`
- 응답: 업데이트된 할일 객체

#### `DELETE /api/todos/:id`
- 할일 삭제
- 응답: `{ "success": true }`

### 3. 데이터 관리
- [ ] JSON 파일 읽기/쓰기 유틸리티
- [ ] 고유 ID 생성 (timestamp + random)
- [ ] 날짜 변경 감지 및 자동 초기화 로직
- [ ] 데이터 파일 없을 경우 자동 생성

### 4. 미들웨어
- [ ] CORS 설정
- [ ] JSON body parser
- [ ] 에러 핸들링 미들웨어
- [ ] 요청 로깅 (간단한 console.log)

### 5. 프론트엔드 정적 파일 서빙
- [ ] `src/` 디렉토리를 정적 파일로 서빙
- [ ] `http://localhost:3000` 으로 접근 가능하도록 설정

---

## API 에러 응답 형식
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "할일 내용을 입력해주세요."
  }
}
```

### 에러 코드
| 코드 | HTTP 상태 | 설명 |
|------|-----------|------|
| VALIDATION_ERROR | 400 | 입력값 검증 실패 |
| NOT_FOUND | 404 | 할일을 찾을 수 없음 |
| SERVER_ERROR | 500 | 서버 내부 오류 |

---

## 코드 규칙
- 변수/함수명: camelCase
- 에러는 try-catch로 처리, 클라이언트에 적절한 에러 메시지 반환
- 데이터 파일 접근 시 동시성 문제 고려 (단일 사용자이므로 단순 처리)
- 외부 패키지 최소화 (express, cors 정도만 사용)

---

## 작업 규칙
- API 명세는 기획자 에이전트의 `docs/api-spec.md` 를 기준으로 구현
- API 변경이 필요하면 프론트엔드 에이전트와 협의 후 관리자에게 보고
- 작업 완료 후 상태 파일 업데이트
- 서버 실행 방법을 README 또는 상태 파일에 명시

---

## 산출물
- `server/index.js`
- `server/routes/todos.js`
- `server/data/todos.json`
- `server/package.json`
