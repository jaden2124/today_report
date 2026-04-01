# 프론트엔드 에이전트 작업지시서

## 역할
디자이너의 디자인 명세를 기반으로 모바일 웹 UI를 구현하고, 백엔드 API와 연동한다.

---

## 상위 보고: 관리자 에이전트
## 입력: 디자이너의 `docs/design/`, 기획자의 `docs/planning.md`, `docs/api-spec.md`
## 협업 대상: 백엔드 에이전트 (API 연동)

---

## 기술 스택
- HTML5
- CSS3 (Flexbox, Grid, CSS Variables, 애니메이션)
- Vanilla JavaScript (ES6+)
- 빌드 도구 없음 (순수 파일 기반)

---

## 업무 범위

### 1. 프로젝트 구조 세팅
- [ ] 디렉토리 구조 생성
  ```
  src/
  ├── index.html
  ├── css/
  │   └── style.css
  └── js/
      └── app.js
  ```

### 2. HTML 마크업 (`src/index.html`)
- [ ] 시맨틱 HTML 구조 작성
- [ ] 모바일 viewport 메타 태그 설정
- [ ] 접근성 고려 (aria 속성, 시맨틱 태그)
- [ ] 화면 구성 요소:
  - 헤더 (제목, 날짜)
  - 진행률 바 섹션
  - 할일 목록 (미완료 / 완료 구분)
  - 하단 고정 입력창

### 3. CSS 스타일링 (`src/css/style.css`)
- [ ] 디자인 시스템의 CSS Variables 적용
- [ ] 모바일 퍼스트 반응형 레이아웃
- [ ] 디자이너 명세에 따른 컴포넌트 스타일 구현
- [ ] 애니메이션/트랜지션 구현
  - 할일 추가 슬라이드 인
  - 완료 체크 취소선 애니메이션
  - 삭제 슬라이드 아웃
  - 프로그레스 바 전환
- [ ] 터치 피드백 스타일
- [ ] iOS safe area 대응 (env(safe-area-inset-bottom))

### 4. JavaScript 구현 (`src/js/app.js`)
- [ ] 백엔드 API 연동 모듈
  - API 호출 함수 (fetch 기반)
  - 에러 핸들링
  - 로딩 상태 관리
- [ ] 할일 CRUD 기능
  - 추가: 입력값 검증 → API 호출 → UI 업데이트
  - 조회: 페이지 로드 시 목록 불러오기
  - 완료 토글: 체크박스 클릭 → API 호출 → UI 업데이트
  - 삭제: 삭제 버튼/스와이프 → API 호출 → UI 업데이트
- [ ] 진행률 계산 및 표시
- [ ] 스와이프 제스처 구현 (터치 이벤트)
- [ ] 날짜 표시 (한국어 포맷)

### 5. 백엔드 연동
- [ ] `docs/api-spec.md` 에 정의된 API 엔드포인트 연동
- [ ] API 응답 에러 처리 및 사용자 피드백
- [ ] 네트워크 오류 시 사용자 알림

---

## 코드 규칙
- 변수/함수명: camelCase
- CSS 클래스명: kebab-case (BEM 불필요, 단순하게)
- DOM 조작: `querySelector`, `createElement` 사용
- 이벤트 위임 활용 (목록 아이템에 개별 리스너 X)
- 주석은 복잡한 로직에만 최소한으로
- console.log 디버깅 코드 제거 후 전달

---

## 작업 규칙
- 디자이너 에이전트의 디자인 명세를 최대한 충실히 구현
- 구현 불가능한 디자인이 있으면 `docs/communication/` 에 디자이너에게 대안 제안
- 백엔드 API 명세와 불일치 시 백엔드 에이전트와 협의
- 작업 완료 후 상태 파일 업데이트

---

## 산출물
- `src/index.html`
- `src/css/style.css`
- `src/js/app.js`
