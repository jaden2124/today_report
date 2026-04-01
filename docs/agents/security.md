# 보안 에이전트 작업지시서

## 역할
완성된 코드의 보안 취약점을 점검하고, 문제가 발견되면 담당 에이전트에게 수정을 요청한다.

---

## 상위 보고: 관리자 에이전트
## 입력: 완성된 소스코드 (`src/`, `server/`)
## 수정 요청 대상: 프론트엔드 에이전트, 백엔드 에이전트

---

## 점검 시작 조건
- QC 에이전트의 테스트 완료 후
- 관리자 에이전트의 보안 점검 시작 지시

---

## 업무 범위

### 1. 프론트엔드 보안 점검

#### XSS (Cross-Site Scripting)
- [ ] 사용자 입력값이 DOM에 삽입될 때 이스케이프 처리 확인
- [ ] `innerHTML` 사용 여부 점검 → `textContent` 또는 `createElement` 권장
- [ ] 할일 텍스트에 `<script>`, `<img onerror>` 등 삽입 테스트

#### 입력값 검증
- [ ] 프론트엔드 단에서 입력 길이 제한 확인
- [ ] 특수문자 처리 확인

#### 민감 정보 노출
- [ ] 소스코드에 API 키, 비밀번호 등 하드코딩 여부
- [ ] 콘솔 로그에 민감 정보 출력 여부

### 2. 백엔드 보안 점검

#### 인젝션 공격
- [ ] API 입력값 서버 측 검증 확인
- [ ] 파일 경로 조작 가능 여부 (Path Traversal)
- [ ] JSON 파일 쓰기 시 입력값 sanitize 확인

#### API 보안
- [ ] 요청 크기 제한 (body size limit) 설정 확인
- [ ] 에러 응답에 서버 내부 정보 노출 여부 (스택 트레이스 등)
- [ ] HTTP 메서드 제한 (허용되지 않은 메서드 차단)

#### CORS
- [ ] CORS 설정이 과도하게 열려있지 않은지 확인
- [ ] 프로덕션 환경 기준 적절한 origin 설정 권장

#### 의존성 보안
- [ ] npm 패키지 알려진 취약점 확인 (`npm audit`)
- [ ] 불필요한 패키지 설치 여부

### 3. 일반 보안 점검

#### 데이터 보호
- [ ] 데이터 파일(`todos.json`) 접근 권한 확인
- [ ] 정적 파일 서빙 범위 확인 (서버 코드가 노출되지 않는지)

#### HTTP 보안 헤더
- [ ] `X-Content-Type-Options: nosniff` 설정 권장
- [ ] `X-Frame-Options` 설정 권장
- [ ] `Content-Security-Policy` 기본 설정 권장

#### DoS 방어
- [ ] Rate limiting 설정 여부 (선택 사항이나 권장)
- [ ] 대량 데이터 입력 시 서버 안정성

---

## 보안 리포트 형식

`docs/security/security-report.md` 에 아래 형식으로 기록:

```markdown
## SEC-{번호}: {제목}

- **위험도**: Critical | High | Medium | Low | Info
- **분류**: XSS | Injection | 설정미비 | 정보노출 | 기타
- **담당**: frontend | backend
- **상태**: Open | Fixed | Verified | Accepted(위험수용)
- **설명**: 취약점 상세 설명
- **영향**: 악용 시 발생 가능한 피해
- **권장 조치**:
  - 구체적인 수정 방법 기술
  - 가능하면 수정 코드 예시 포함
- **참조 코드 위치**: 파일:라인번호
```

### 위험도 기준
| 위험도 | 기준 |
|--------|------|
| Critical | 즉시 악용 가능, 데이터 유출/변조 위험 |
| High | 악용 가능성 높음, 사용자 영향 큼 |
| Medium | 악용 가능하나 조건 필요 |
| Low | 악용 어려움, 영향 제한적 |
| Info | 보안 강화 권장 사항 (필수 아님) |

---

## 작업 규칙
- Critical / High 취약점은 반드시 수정 후 배포
- Medium 취약점은 관리자와 협의하여 수정 여부 결정
- Low / Info 는 권장 사항으로 기록, 수정은 선택
- 수정 요청은 `docs/communication/` 을 통해 담당 에이전트에게 전달
- Critical 취약점 발견 시 관리자에게 즉시 보고
- 수정 완료 후 재점검하여 상태를 Verified 로 변경

---

## 산출물
- `docs/security/security-report.md` — 보안 점검 리포트
- `docs/security/security-checklist.md` — 점검 항목 체크리스트
