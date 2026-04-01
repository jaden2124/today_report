# 디자인 시스템 — 오늘 할일 (Today Todo)

---

## 1. CSS Variables 정의

아래 변수들을 `:root`에 선언한다.

```css
:root {
  /* ── 컬러 팔레트 ── */
  --color-primary: #4F46E5;          /* 인디고 (메인) */
  --color-primary-dark: #4338CA;     /* 인디고 (hover/active) */
  --color-primary-light: #EEF2FF;   /* 인디고 배경 (입력창 포커스 링) */
  --color-success: #10B981;          /* 그린 (완료) */
  --color-success-light: #D1FAE5;   /* 그린 배경 */
  --color-danger: #EF4444;           /* 레드 (삭제) */
  --color-danger-dark: #DC2626;      /* 레드 (삭제 active) */

  --color-bg: #F9FAFB;              /* 페이지 배경 */
  --color-surface: #FFFFFF;          /* 카드/항목 배경 */
  --color-text-primary: #111827;     /* 기본 텍스트 */
  --color-text-secondary: #6B7280;   /* 보조 텍스트 */
  --color-text-disabled: #9CA3AF;    /* 완료 텍스트 / 비활성 */
  --color-text-placeholder: #9CA3AF; /* placeholder 텍스트 */
  --color-border: #E5E7EB;          /* 기본 테두리 */
  --color-border-focus: #4F46E5;     /* 포커스 테두리 */
  --color-active-bg: #F3F4F6;       /* 터치 active 배경 */
  --color-divider: #D1D5DB;         /* 구분선 */

  /* ── 타이포그래피 ── */
  --font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
                 'Helvetica Neue', Arial, 'Noto Sans KR', sans-serif;

  --font-size-xl: 24px;   /* 페이지 제목 */
  --font-size-lg: 18px;   /* 섹션 제목 */
  --font-size-md: 16px;   /* 본문, 할일 텍스트, 입력창 */
  --font-size-sm: 14px;   /* 날짜, 진행률 텍스트 */
  --font-size-xs: 12px;   /* 캡션, 보조 안내 */

  --font-weight-bold: 700;
  --font-weight-medium: 500;
  --font-weight-regular: 400;

  --line-height-tight: 1.2;   /* 제목 */
  --line-height-normal: 1.5;  /* 본문 */
  --line-height-relaxed: 1.75; /* 여유 있는 텍스트 */

  /* ── 간격 시스템 (4px 단위) ── */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-7: 28px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* ── 둥글기 (border-radius) ── */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-full: 9999px;

  /* ── 그림자 ── */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 4px 16px rgba(0, 0, 0, 0.12);
  --shadow-input-focus: 0 0 0 3px rgba(79, 70, 229, 0.15);

  /* ── 트랜지션 ── */
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --transition-slow: 400ms ease-out;
}
```

---

## 2. 타이포그래피 스케일 상세

| 용도 | CSS 클래스 | font-size | font-weight | line-height | color |
|------|-----------|-----------|-------------|-------------|-------|
| 페이지 제목 | `.text-title` | 24px | 700 | 1.2 | `--color-text-primary` |
| 날짜 | `.text-date` | 14px | 400 | 1.5 | `--color-text-secondary` |
| 할일 텍스트 | `.text-todo` | 16px | 400 | 1.5 | `--color-text-primary` |
| 할일 텍스트 (완료) | `.text-todo--done` | 16px | 400 | 1.5 | `--color-text-disabled` |
| 진행률 텍스트 | `.text-progress` | 14px | 500 | 1.5 | `--color-text-secondary` |
| 축하 메시지 | `.text-celebration` | 14px | 500 | 1.5 | `--color-success` |
| 빈 상태 안내 | `.text-empty` | 16px | 400 | 1.5 | `--color-text-disabled` |
| 입력 placeholder | — | 16px | 400 | 1.5 | `--color-text-placeholder` |
| 구분선 텍스트 | `.text-divider` | 12px | 500 | 1.5 | `--color-text-disabled` |

---

## 3. 간격 시스템 참고표

| 토큰 | 값 | 주요 사용처 |
|------|----|------------|
| `--space-1` | 4px | 아이콘과 텍스트 미세 간격 |
| `--space-2` | 8px | 인라인 요소 간격, 체크박스↔텍스트 |
| `--space-3` | 12px | 리스트 아이템 내부 상하 패딩 |
| `--space-4` | 16px | 섹션 내부 좌우 패딩 |
| `--space-5` | 20px | 컴포넌트 간 세로 간격 |
| `--space-6` | 24px | 헤더 내부 패딩 |
| `--space-8` | 32px | 섹션 간 큰 간격 |
| `--space-12` | 48px | 빈 상태 상하 여백 |

---

## 4. 컴포넌트 스타일 가이드

### 4.1 버튼 — 추가 버튼 `[+]`

```css
.btn-add {
  width: 48px;
  height: 48px;
  min-width: 48px;
  border: none;
  border-radius: var(--radius-lg);
  background-color: var(--color-primary);
  color: #FFFFFF;
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color var(--transition-fast),
              transform var(--transition-fast);
  -webkit-tap-highlight-color: transparent;
}

/* hover (데스크톱) */
.btn-add:hover {
  background-color: var(--color-primary-dark);
}

/* active (터치 피드백) */
.btn-add:active {
  background-color: var(--color-primary-dark);
  transform: scale(0.95);
}

/* disabled */
.btn-add:disabled {
  background-color: var(--color-border);
  color: var(--color-text-disabled);
  cursor: not-allowed;
  transform: none;
}
```

### 4.2 입력창

```css
.input-todo {
  flex: 1;
  height: 48px;
  padding: 0 var(--space-4);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface);
  font-size: var(--font-size-md); /* 16px — iOS 줌 방지 */
  font-family: var(--font-family);
  color: var(--color-text-primary);
  outline: none;
  transition: border-color var(--transition-fast),
              box-shadow var(--transition-fast);
  -webkit-appearance: none;
}

.input-todo::placeholder {
  color: var(--color-text-placeholder);
}

/* focus */
.input-todo:focus {
  border-color: var(--color-border-focus);
  box-shadow: var(--shadow-input-focus);
}

/* error (빈 입력 제출 시) */
.input-todo--error {
  border-color: var(--color-danger);
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
  animation: shake 300ms ease;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}
```

### 4.3 체크박스

체크박스는 네이티브 체크박스를 숨기고 커스텀 스타일로 구현한다.

```css
.checkbox {
  position: relative;
  width: 24px;
  height: 24px;
  min-width: 24px;
  border: 2px solid var(--color-border);
  border-radius: var(--radius-sm);
  background-color: var(--color-surface);
  cursor: pointer;
  transition: background-color 200ms ease-in-out,
              border-color 200ms ease-in-out;
}

/* 완료 상태 */
.checkbox--checked {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
}

/* 체크마크 (CSS ::after) */
.checkbox--checked::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 7px;
  width: 6px;
  height: 12px;
  border: solid #FFFFFF;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
  animation: checkmark 200ms ease-in-out;
}

@keyframes checkmark {
  0% {
    opacity: 0;
    transform: rotate(45deg) scale(0);
  }
  100% {
    opacity: 1;
    transform: rotate(45deg) scale(1);
  }
}
```

### 4.4 리스트 아이템 (할일 항목)

```css
.todo-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  min-height: 52px;
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: background-color var(--transition-fast);
  -webkit-tap-highlight-color: transparent;
  /* 터치 영역 최소 44px 확보됨 (min-height 52px) */
}

/* 터치 active 피드백 */
.todo-item:active {
  background-color: var(--color-active-bg);
}

/* 완료 상태 */
.todo-item--completed .todo-text {
  color: var(--color-text-disabled);
  text-decoration: line-through;
  text-decoration-color: var(--color-text-disabled);
}

/* 취소선 애니메이션: text-decoration 대신 ::after 의사요소 사용 */
.todo-text {
  flex: 1;
  font-size: var(--font-size-md);
  color: var(--color-text-primary);
  line-height: var(--line-height-normal);
  position: relative;
  word-break: break-word;
}

.todo-item--completed .todo-text::after {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  height: 1px;
  background-color: var(--color-text-disabled);
  animation: strikethrough 200ms ease-in-out forwards;
}

@keyframes strikethrough {
  0% { width: 0; }
  100% { width: 100%; }
}

/* 삭제 버튼 */
.btn-delete {
  width: 32px;
  height: 32px;
  min-width: 32px;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-disabled);
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: color var(--transition-fast),
              transform 100ms ease;
  -webkit-tap-highlight-color: transparent;
}

.btn-delete:hover {
  color: var(--color-danger);
}

.btn-delete:active {
  color: var(--color-danger-dark);
  transform: scale(0.9);
}

/* 스와이프 삭제 배경 (항목 뒤에 깔림) */
.todo-item__swipe-bg {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  background-color: var(--color-danger);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: var(--space-5);
  color: #FFFFFF;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  z-index: 0;
}

/* 스와이프 중 아이템 콘텐츠 */
.todo-item__content {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  background-color: var(--color-surface);
  position: relative;
  z-index: 1;
  transition: transform 300ms ease;
}
```

### 4.5 프로그레스 바

```css
.progress-container {
  padding: var(--space-3) var(--space-4);
  background-color: var(--color-surface);
}

.progress-bar-wrapper {
  width: 100%;
  height: 8px;
  background-color: var(--color-border);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  border-radius: var(--radius-full);
  background-color: var(--color-primary);
  transition: width 400ms ease-out, background-color 400ms ease-out;
  min-width: 0;
}

/* 50% 이상일 때 그라데이션 전환 */
.progress-bar-fill--half {
  background: linear-gradient(90deg, var(--color-primary), var(--color-success));
}

/* 100%일 때 그린 + 펄스 */
.progress-bar-fill--complete {
  background-color: var(--color-success);
  animation: pulse-glow 500ms ease-out;
}

@keyframes pulse-glow {
  0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
  50% { box-shadow: 0 0 0 8px rgba(16, 185, 129, 0); }
  100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
}

.progress-text {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: var(--space-2);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-secondary);
}
```

### 4.6 헤더

```css
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: var(--color-surface);
  padding: var(--space-4) var(--space-4) var(--space-3);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
}

.header__title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-primary);
  line-height: var(--line-height-tight);
  margin: 0;
}

.header__date {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-regular);
  color: var(--color-text-secondary);
  line-height: var(--line-height-normal);
  margin-top: var(--space-1);
}
```

### 4.7 빈 상태 화면

```css
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-16) var(--space-4);
  text-align: center;
}

/* 일러스트 영역 — CSS로 간단한 클립보드 아이콘 구현 */
.empty-state__icon {
  width: 80px;
  height: 80px;
  margin-bottom: var(--space-5);
  color: var(--color-border);
  /* SVG를 background 또는 인라인 SVG로 삽입 */
}

.empty-state__text {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-regular);
  color: var(--color-text-disabled);
  line-height: var(--line-height-normal);
}
```

### 4.8 구분선 (완료 구분)

```css
.divider {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-4);
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: repeating-linear-gradient(
    90deg,
    var(--color-divider) 0px,
    var(--color-divider) 6px,
    transparent 6px,
    transparent 12px
  );
}

.divider__text {
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-disabled);
  white-space: nowrap;
}
```

---

## 5. 아이콘 정의

외부 에셋 없이 CSS/SVG 인라인으로 구현한다.

| 아이콘 | 구현 방식 | 사용처 |
|--------|----------|--------|
| 체크마크 | CSS `::after` border trick | 체크박스 완료 상태 |
| 추가(+) | 텍스트 `+` 또는 SVG | 추가 버튼 |
| 삭제(X) | SVG 인라인 `<svg>` | 삭제 버튼 |
| 빈 상태 일러스트 | 인라인 SVG | 빈 목록 화면 |

### 삭제 버튼 SVG

```html
<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
  <line x1="4" y1="4" x2="14" y2="14"/>
  <line x1="14" y1="4" x2="4" y2="14"/>
</svg>
```

### 빈 상태 일러스트 SVG

```html
<svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="16" y="8" width="48" height="60" rx="4" stroke="#D1D5DB" stroke-width="2"/>
  <path d="M28 4h24v8a4 4 0 01-4 4H32a4 4 0 01-4-4V4z" stroke="#D1D5DB" stroke-width="2"/>
  <line x1="28" y1="28" x2="52" y2="28" stroke="#E5E7EB" stroke-width="2" stroke-linecap="round"/>
  <line x1="28" y1="38" x2="52" y2="38" stroke="#E5E7EB" stroke-width="2" stroke-linecap="round"/>
  <line x1="28" y1="48" x2="44" y2="48" stroke="#E5E7EB" stroke-width="2" stroke-linecap="round"/>
</svg>
```
