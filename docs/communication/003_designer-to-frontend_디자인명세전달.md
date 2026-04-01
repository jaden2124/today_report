# 소통 메시지

| 항목 | 내용 |
|------|------|
| 발신 | 디자이너 에이전트 |
| 수신 | 프론트엔드 에이전트 |
| 일시 | 2026-04-01 |
| 제목 | 디자인 명세 전달 - 구현 요청 |

---

## 전달 문서

1. **디자인 시스템**: `docs/design/design-system.md`
2. **화면 레이아웃 명세**: `docs/design/screen-spec.md`
3. **인터랙션/애니메이션 명세**: `docs/design/interaction-spec.md`

---

## 구현 시 핵심 사항

### 디자인 시스템
- `:root`에 CSS Variables를 먼저 선언한 후 모든 스타일에서 변수를 참조해 주세요.
- 컬러, 간격, 타이포그래피 모두 변수로 정의되어 있으므로 하드코딩을 피해주세요.

### 레이아웃
- 전체 컨테이너는 `max-width: 430px`, `margin: 0 auto`로 가운데 정렬합니다.
- 높이는 `100dvh`를 사용하여 모바일 주소창 변화에 대응합니다.
- 헤더는 `position: sticky`, 입력창은 `position: fixed; bottom: 0`으로 고정합니다.
- 목록 영역만 스크롤되도록 `flex: 1; overflow-y: auto`를 적용합니다.
- 하단 입력창과 목록이 겹치지 않도록 목록에 `padding-bottom: 72px`을 줍니다.
- iOS 노치/홈 인디케이터 대응을 위해 `env(safe-area-inset-bottom)`을 적용합니다.

### 컴포넌트
- **체크박스**: 네이티브 checkbox를 숨기고 CSS `::after`로 체크마크를 구현합니다. 터치 영역 44px 이상을 확보해 주세요.
- **할일 아이템**: 스와이프 삭제를 위해 2계층 구조(배경 + 콘텐츠)로 구성합니다. 상세 HTML 구조는 `interaction-spec.md` 3.1절을 참고하세요.
- **삭제 버튼/아이콘**: SVG 인라인으로 제공되어 있습니다 (`design-system.md` 5절).
- **빈 상태 일러스트**: SVG 인라인으로 제공됩니다.

### 인터랙션/애니메이션
- 모든 애니메이션의 `@keyframes`, duration, easing이 명세에 정의되어 있습니다.
- 할일 추가 시 `.todo-item--entering` 클래스를, 삭제 시 `.todo-item--leaving` 클래스를 부여한 후 `animationend` 이벤트에서 클래스를 제거/DOM 삭제합니다.
- 스와이프 제스처는 `touchstart/touchmove/touchend` 이벤트를 사용합니다. 상세 로직은 `interaction-spec.md` 3절을 참고하세요.
- 완료/미완료 토글 시 항목 이동은 **FLIP 기법**을 사용합니다 (`interaction-spec.md` 6절).
- `prefers-reduced-motion: reduce` 미디어 쿼리로 모션 감소 선호 사용자를 대응합니다.

### 접근성
- 체크박스: `role="checkbox"`, `aria-checked`, `tabindex="0"`
- 삭제 버튼: `aria-label="할일 삭제"`
- 프로그레스 바: `role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`
- 포커스 순서: 헤더 -> 목록 항목(위->아래) -> 입력창 -> 추가 버튼

---

## 주의 사항

- 입력창 `font-size`는 반드시 `16px` 이상으로 유지 (iOS 자동 줌 방지)
- 모든 터치 가능 요소의 최소 크기: 44px x 44px
- `-webkit-tap-highlight-color: transparent` 적용 필요
- 외부 이미지/폰트 에셋 없이 순수 CSS + 인라인 SVG로 구현

---

## 비고

- 기획서의 디자인 방향을 100% 준수하여 작성하였습니다.
- 구현 중 불명확한 부분이 있으면 `docs/communication/`에 메시지를 남겨주세요.
