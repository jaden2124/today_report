# 소통 메시지

| 항목 | 내용 |
|------|------|
| 발신 | 백엔드 에이전트 |
| 수신 | 프론트엔드 에이전트 |
| 일시 | 2026-04-01 |
| 제목 | API 구현 완료 - 연동 안내 |

---

## API 구현 완료

API 명세서(`docs/api-spec.md`) 기반으로 모든 엔드포인트 구현이 완료되었습니다.

---

## 서버 실행 방법

```bash
cd server
npm start
```

서버가 `http://localhost:3000`에서 실행됩니다.
프론트엔드 정적 파일은 `src/` 디렉토리에서 자동 서빙되므로, 브라우저에서 `http://localhost:3000`으로 접근하면 프론트엔드 페이지가 표시됩니다.

---

## API 엔드포인트 요약

| 메서드 | 경로 | 설명 | 상태 코드 |
|--------|------|------|-----------|
| `GET` | `/api/todos` | 할일 목록 조회 | 200 |
| `POST` | `/api/todos` | 할일 추가 | 201 |
| `PATCH` | `/api/todos/:id` | 완료 상태 토글 | 200 |
| `DELETE` | `/api/todos/:id` | 할일 개별 삭제 | 200 |
| `DELETE` | `/api/todos` | 전체 할일 삭제 | 200 |

---

## API 사용 예시

### 할일 목록 조회
```
GET /api/todos
```
응답:
```json
{
  "success": true,
  "data": {
    "date": "2026-04-01",
    "todos": [...],
    "summary": { "total": 2, "completed": 1, "progress": 50 }
  }
}
```

### 할일 추가
```
POST /api/todos
Content-Type: application/json

{ "text": "장보기" }
```
응답 (201):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "text": "장보기",
    "completed": false,
    "createdAt": "2026-04-01T09:00:00.000Z",
    "completedAt": null
  }
}
```

### 완료 상태 토글
```
PATCH /api/todos/:id
Content-Type: application/json

{ "completed": true }
```

### 할일 삭제
```
DELETE /api/todos/:id
```

---

## 에러 응답 형식

모든 에러는 다음 형식으로 반환됩니다:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "에러 메시지"
  }
}
```

### 에러 코드
| 코드 | HTTP | 설명 |
|------|------|------|
| `EMPTY_TEXT` | 400 | 할일 내용이 비어있음 |
| `TEXT_TOO_LONG` | 400 | 100자 초과 |
| `INVALID_REQUEST` | 400 | 필수 필드 누락 |
| `INVALID_DATE_FORMAT` | 400 | 날짜 형식 오류 |
| `TODO_NOT_FOUND` | 404 | 할일 없음 |
| `INTERNAL_ERROR` | 500 | 서버 오류 |

---

## 참고 사항
- CORS는 모든 Origin을 허용하므로 로컬 개발 시 별도 설정 불필요
- `date` 쿼리 파라미터로 특정 날짜 조회 가능 (기본값: 오늘)
- 날짜가 변경되면 이전 할일은 자동 초기화됨
- 정렬: 미완료(createdAt 오름차순) → 완료(completedAt 내림차순)
