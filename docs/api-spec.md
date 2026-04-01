# 오늘 할일 관리 - API 명세서

## 개요

| 항목 | 내용 |
|------|------|
| 기반 기술 | Node.js + Express |
| 데이터 형식 | JSON |
| Base URL | `/api` |
| 인증 | 없음 (단일 사용자 앱) |
| API 버전 | v1 |

---

## 1. 데이터 모델

### 1.1 Todo 객체

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| `id` | `string` | O | 고유 식별자 (UUID v4) |
| `text` | `string` | O | 할일 내용 (1~100자) |
| `completed` | `boolean` | O | 완료 여부 (기본값: `false`) |
| `createdAt` | `string` (ISO 8601) | O | 생성 일시 |
| `completedAt` | `string` (ISO 8601) \| `null` | O | 완료 일시 (미완료 시 `null`) |

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "text": "장보기",
  "completed": false,
  "createdAt": "2026-04-01T09:00:00.000Z",
  "completedAt": null
}
```

### 1.2 TodoList 응답 객체

| 필드 | 타입 | 설명 |
|------|------|------|
| `date` | `string` (YYYY-MM-DD) | 해당 날짜 |
| `todos` | `Todo[]` | 할일 목록 |
| `summary` | `object` | 요약 정보 |
| `summary.total` | `number` | 전체 항목 수 |
| `summary.completed` | `number` | 완료 항목 수 |
| `summary.progress` | `number` | 진행률 (0~100) |

```json
{
  "date": "2026-04-01",
  "todos": [],
  "summary": {
    "total": 5,
    "completed": 3,
    "progress": 60
  }
}
```

---

## 2. API 엔드포인트

### 2.1 할일 목록 조회

오늘 날짜의 할일 목록을 조회한다.

```
GET /api/todos
```

#### 쿼리 파라미터
| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| `date` | `string` (YYYY-MM-DD) | X | 조회 날짜 (기본값: 오늘) |

#### 성공 응답 `200 OK`

```json
{
  "success": true,
  "data": {
    "date": "2026-04-01",
    "todos": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "text": "장보기",
        "completed": false,
        "createdAt": "2026-04-01T09:00:00.000Z",
        "completedAt": null
      },
      {
        "id": "550e8400-e29b-41d4-a716-446655440001",
        "text": "이메일 확인",
        "completed": true,
        "createdAt": "2026-04-01T08:30:00.000Z",
        "completedAt": "2026-04-01T10:15:00.000Z"
      }
    ],
    "summary": {
      "total": 2,
      "completed": 1,
      "progress": 50
    }
  }
}
```

#### 정렬 규칙
- 미완료 항목 (`completed: false`)이 먼저 표시, `createdAt` 오름차순
- 완료 항목 (`completed: true`)이 이후 표시, `completedAt` 내림차순

---

### 2.2 할일 추가

새로운 할일을 추가한다.

```
POST /api/todos
```

#### 요청 본문
| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| `text` | `string` | O | 할일 내용 (1~100자) |

```json
{
  "text": "장보기"
}
```

#### 성공 응답 `201 Created`

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "text": "장보기",
    "completed": false,
    "createdAt": "2026-04-01T09:00:00.000Z",
    "completedAt": null
  }
}
```

#### 에러 응답

| 상태 코드 | 에러 코드 | 조건 |
|-----------|-----------|------|
| `400` | `EMPTY_TEXT` | `text`가 비어있거나 공백만 있는 경우 |
| `400` | `TEXT_TOO_LONG` | `text`가 100자를 초과하는 경우 |
| `400` | `INVALID_REQUEST` | `text` 필드가 없는 경우 |

---

### 2.3 할일 수정 (완료 토글)

할일의 완료 상태를 변경한다.

```
PATCH /api/todos/:id
```

#### URL 파라미터
| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `id` | `string` | 할일 고유 ID |

#### 요청 본문
| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| `completed` | `boolean` | O | 변경할 완료 상태 |

```json
{
  "completed": true
}
```

#### 성공 응답 `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "text": "장보기",
    "completed": true,
    "createdAt": "2026-04-01T09:00:00.000Z",
    "completedAt": "2026-04-01T14:30:00.000Z"
  }
}
```

#### 동작 상세
- `completed: true`로 변경 시 → `completedAt`을 현재 시각으로 설정
- `completed: false`로 변경 시 → `completedAt`을 `null`로 설정

#### 에러 응답

| 상태 코드 | 에러 코드 | 조건 |
|-----------|-----------|------|
| `400` | `INVALID_REQUEST` | `completed` 필드가 없거나 boolean이 아닌 경우 |
| `404` | `TODO_NOT_FOUND` | 해당 ID의 할일이 존재하지 않는 경우 |

---

### 2.4 할일 삭제

할일을 삭제한다.

```
DELETE /api/todos/:id
```

#### URL 파라미터
| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `id` | `string` | 할일 고유 ID |

#### 성공 응답 `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "message": "할일이 삭제되었습니다."
  }
}
```

#### 에러 응답

| 상태 코드 | 에러 코드 | 조건 |
|-----------|-----------|------|
| `404` | `TODO_NOT_FOUND` | 해당 ID의 할일이 존재하지 않는 경우 |

---

### 2.5 전체 할일 삭제 (일일 초기화)

오늘 날짜의 모든 할일을 삭제한다.

```
DELETE /api/todos
```

#### 성공 응답 `200 OK`

```json
{
  "success": true,
  "data": {
    "message": "오늘의 할일이 모두 삭제되었습니다.",
    "deletedCount": 5
  }
}
```

---

## 3. 공통 에러 응답 형식

모든 에러 응답은 다음 형식을 따른다.

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "사용자에게 표시할 에러 메시지"
  }
}
```

### 3.1 에러 코드 전체 목록

| HTTP 상태 | 에러 코드 | 메시지 |
|-----------|-----------|--------|
| `400` | `EMPTY_TEXT` | 할일 내용을 입력해주세요. |
| `400` | `TEXT_TOO_LONG` | 할일 내용은 100자 이내로 입력해주세요. |
| `400` | `INVALID_REQUEST` | 요청 형식이 올바르지 않습니다. |
| `400` | `INVALID_DATE_FORMAT` | 날짜 형식이 올바르지 않습니다. (YYYY-MM-DD) |
| `404` | `TODO_NOT_FOUND` | 해당 할일을 찾을 수 없습니다. |
| `500` | `INTERNAL_ERROR` | 서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요. |

---

## 4. 공통 사항

### 4.1 요청 헤더
```
Content-Type: application/json
```

### 4.2 응답 헤더
```
Content-Type: application/json; charset=utf-8
```

### 4.3 CORS 설정
- 개발 환경: 모든 Origin 허용 (`*`)
- 운영 환경: 특정 도메인만 허용

### 4.4 데이터 검증 규칙
| 필드 | 규칙 |
|------|------|
| `text` | 문자열, 1~100자, 앞뒤 공백 자동 제거(trim), HTML 태그 이스케이프 |
| `completed` | boolean (`true` / `false`) |
| `date` | 문자열, `YYYY-MM-DD` 형식 |
| `id` | 문자열, UUID v4 형식 |

### 4.5 서버 포트
- 기본 포트: `3000`
- 환경 변수 `PORT`로 변경 가능
