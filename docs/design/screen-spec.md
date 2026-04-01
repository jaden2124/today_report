# 화면 레이아웃 명세 — 오늘 할일 (Today Todo)

---

## 1. 전체 화면 구조

기본 뷰포트: **375px** (iPhone SE/8 기준), 최대 **430px** (iPhone 14 Pro Max)

```
┌──────────────── 375px ────────────────┐
│ [헤더 영역]          height: auto      │  ← position: sticky; top: 0
│  padding: 16px 16px 12px              │
│  ┌ 제목: "오늘 할일" ──────────────┐   │
│  │ font: 24px/1.2 Bold            │   │
│  └────────────────────────────────┘   │
│  ┌ 날짜: "2026년 4월 1일 화요일" ──┐   │
│  │ font: 14px/1.5 Regular         │   │
│  │ margin-top: 4px                │   │
│  └────────────────────────────────┘   │
│  border-bottom: 1px solid #E5E7EB     │
├───────────────────────────────────────┤
│ [진행률 영역]        height: auto      │  ← 할일 0개일 때 숨김
│  padding: 12px 16px                   │
│  ┌ 프로그레스 바 ─────────────────┐   │
│  │ height: 8px, border-radius: 9999px │
│  └────────────────────────────────┘   │
│  ┌ 텍스트: "3/5 완료" ────────────┐   │
│  │ margin-top: 8px                │   │
│  │ font: 14px/1.5 Medium          │   │
│  └────────────────────────────────┘   │
│  border-bottom: 1px solid #E5E7EB     │
├───────────────────────────────────────┤
│ [목록 영역]          flex: 1           │  ← overflow-y: auto (스크롤)
│  padding-bottom: 72px (입력창 높이)    │
│                                       │
│  ┌ 할일 아이템 ──────────────────┐    │
│  │ min-height: 52px               │    │
│  │ padding: 12px 16px             │    │
│  │ gap: 12px (체크박스↔텍스트)    │    │
│  │ border-bottom: 1px solid #E5E7EB│   │
│  └────────────────────────────────┘   │
│                                       │
│  ┌ 구분선: "─ ─ ─ 완료 ─ ─ ─" ──┐    │
│  │ padding: 8px 16px              │    │
│  │ font: 12px Medium              │    │
│  └────────────────────────────────┘   │
│                                       │
│  ┌ 완료 아이템 ──────────────────┐    │
│  │ (미완료와 동일 구조)           │    │
│  │ 텍스트: 취소선, #9CA3AF       │    │
│  └────────────────────────────────┘   │
│                                       │
├───────────────────────────────────────┤
│ [입력 영역]          height: 72px      │  ← position: fixed; bottom: 0
│  padding: 12px 16px                   │
│  gap: 8px                             │
│  background: #FFFFFF                  │
│  border-top: 1px solid #E5E7EB        │
│  box-shadow: 0 -2px 8px rgba(0,0,0,0.05) │
│  ┌──────────────────────┐ ┌─────┐    │
│  │ 입력창               │ │ [+] │    │
│  │ height: 48px          │ │48x48│    │
│  │ flex: 1               │ │     │    │
│  └──────────────────────┘ └─────┘    │
└───────────────────────────────────────┘
```

---

## 2. 레이아웃 CSS 상세

### 2.1 전체 컨테이너

```css
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  background-color: var(--color-bg);
  font-family: var(--font-family);
  -webkit-text-size-adjust: 100%;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh; /* dynamic viewport height — 모바일 주소창 대응 */
  max-width: 430px;
  margin: 0 auto;
  background-color: var(--color-bg);
  position: relative;
}
```

### 2.2 헤더 영역

```css
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: var(--color-surface);
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  flex-shrink: 0;
}
```

- **제목**: `24px`, `bold`, `#111827`
- **날짜**: `14px`, `regular`, `#6B7280`, `margin-top: 4px`

### 2.3 진행률 영역

```css
.progress-section {
  background-color: var(--color-surface);
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
}

/* 할일이 0개일 때 */
.progress-section--hidden {
  display: none;
}
```

- **프로그레스 바**: `height: 8px`, `border-radius: 9999px`
- **텍스트**: `margin-top: 8px`, `14px`, `medium`

### 2.4 목록 영역

```css
.todo-list-container {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding-bottom: 72px; /* 하단 입력창과 겹치지 않도록 */
}
```

### 2.5 할일 아이템 레이아웃 상세

```
┌─ 16px ─┬─ 24px ─┬─ 12px ─┬─── flex:1 ───┬─ 12px ─┬─ 32px ─┬─ 16px ─┐
│ padding │checkbox │  gap   │   텍스트      │  gap   │ 삭제btn│padding │
│  left   │ 24x24  │        │              │        │ 32x32  │ right  │
└─────────┴────────┴────────┴──────────────┴────────┴────────┴────────┘
                         min-height: 52px
```

- 체크박스 터치 영역: 체크박스 24px + 좌우 패딩으로 44px 이상 확보
- 삭제 버튼 터치 영역: 32px 아이콘 + 패딩으로 44px 확보 (padding 6px 추가)

### 2.6 입력 영역

```css
.input-section {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  max-width: 430px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: var(--color-surface);
  border-top: 1px solid var(--color-border);
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
  z-index: 100;
  /* safe area 대응 (노치 디바이스) */
  padding-bottom: max(12px, env(safe-area-inset-bottom));
}
```

---

## 3. 상태별 화면

### 3.1 빈 목록 상태

| 요소 | 표시 여부 | 비고 |
|------|----------|------|
| 헤더 | O | 제목 + 날짜 |
| 진행률 바 | X | `display: none` |
| 빈 상태 일러스트 | O | 중앙 정렬, SVG 80x80 |
| 안내 텍스트 | O | "할일을 추가해보세요", 16px, `#9CA3AF` |
| 입력창 | O | 하단 고정 |

```css
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 64px 16px;
}
```

### 3.2 항목 있는 상태 (미완료만 / 혼합)

| 요소 | 표시 여부 | 비고 |
|------|----------|------|
| 헤더 | O | |
| 진행률 바 | O | |
| 미완료 항목 | O | 기본 스타일 |
| 구분선 | 조건부 | 미완료 >= 1 AND 완료 >= 1 일 때만 |
| 완료 항목 | 조건부 | 취소선 + 흐린 스타일 |
| 입력창 | O | |

### 3.3 전체 완료 상태

| 요소 | 표시 여부 | 비고 |
|------|----------|------|
| 헤더 | O | |
| 진행률 바 | O | 100% 그린, "모두 완료!" 표시 |
| 구분선 | O | 최상단 |
| 완료 항목들 | O | 전부 취소선 스타일 |
| 입력창 | O | |

---

## 4. 반응형 브레이크포인트

이 앱은 모바일 퍼스트 단일 화면이므로 복잡한 브레이크포인트가 불필요하다.
`max-width: 430px`로 컨테이너를 제한하고, 그 이상의 화면에서는 가운데 정렬한다.

```css
/* 기본: 375px 기준 */
.app {
  max-width: 430px;
  margin: 0 auto;
}

/* 태블릿/데스크톱에서 볼 때 */
@media (min-width: 431px) {
  body {
    background-color: #E5E7EB; /* 앱 바깥 영역 구분 */
  }
  .app {
    box-shadow: var(--shadow-lg);
    border-left: 1px solid var(--color-border);
    border-right: 1px solid var(--color-border);
    min-height: 100vh;
  }
}

/* 작은 화면 대응 (320px) */
@media (max-width: 359px) {
  .header {
    padding: 12px 12px 8px;
  }
  .header__title {
    font-size: 20px;
  }
  .todo-item {
    padding: 10px 12px;
  }
  .input-section {
    padding: 10px 12px;
  }
}
```

---

## 5. Safe Area 대응

```css
/* iOS 노치, 홈 인디케이터 대응 */
.app {
  padding-top: env(safe-area-inset-top);
}

.input-section {
  padding-bottom: max(12px, env(safe-area-inset-bottom));
}
```

---

## 6. 키보드 노출 시 레이아웃

모바일에서 키보드가 올라오면 `100dvh`가 자동 조정된다.
추가로 `visualViewport` API를 활용하여 입력창이 키보드 위에 올바르게 위치하도록 JS에서 처리한다.

```css
/* 키보드 올라올 때 입력창 위치 조정은 JS에서 처리 */
/* visualViewport.height를 감지하여 input-section의 bottom 값 조정 */
```
