# 인터랙션 / 애니메이션 명세 — 오늘 할일 (Today Todo)

---

## 1. 애니메이션 총괄표

| 이름 | 대상 | CSS 속성 | Duration | Easing | 설명 |
|------|------|----------|----------|--------|------|
| 슬라이드 인 | 새 할일 항목 | `transform`, `opacity` | 300ms | `ease-out` | 좌측에서 나타남 |
| 슬라이드 아웃 | 삭제 항목 | `transform`, `opacity` | 250ms | `ease-in` | 좌측으로 사라짐 |
| 취소선 그리기 | 완료 텍스트 `::after` | `width` | 200ms | `ease-in-out` | 좌→우 취소선 |
| 취소선 제거 | 미완료 복원 텍스트 | `width` | 150ms | `ease-in` | 취소선 제거 |
| 위치 이동 | 완료/미완료 토글 | `transform` (JS 연동) | 300ms | `ease-in-out` | 항목 영역 이동 |
| 진행률 바 | `.progress-bar-fill` | `width`, `background-color` | 400ms | `ease-out` | 너비/색상 전환 |
| 체크마크 | `.checkbox::after` | `transform`, `opacity` | 200ms | `ease-in-out` | 체크 표시 |
| 흔들림 | 입력창 | `transform` (translateX) | 300ms | `ease` | 빈 입력 경고 |
| 축하 펄스 | 프로그레스 바 | `box-shadow` | 500ms | `ease-out` | 100% 완료 시 |
| 버튼 축소 | 추가 버튼 active | `transform` (scale) | 150ms | `ease` | 터치 피드백 |
| 삭제 버튼 축소 | 삭제 버튼 active | `transform` (scale) | 100ms | `ease` | 터치 피드백 |
| 항목 높이 축소 | 삭제 후 빈 공간 | `max-height`, `padding`, `margin` | 200ms | `ease-in` | 빈 공간 제거 |

---

## 2. 애니메이션 상세 CSS

### 2.1 슬라이드 인 (할일 추가)

새 할일이 추가될 때 목록에 나타나는 애니메이션.

```css
@keyframes slideIn {
  0% {
    transform: translateX(-30px);
    opacity: 0;
  }
  100% {
    transform: translateX(0);
    opacity: 1;
  }
}

.todo-item--entering {
  animation: slideIn 300ms ease-out forwards;
}
```

### 2.2 슬라이드 아웃 (삭제)

삭제 시 항목이 사라지는 애니메이션. 애니메이션 완료 후 DOM에서 제거한다.

```css
@keyframes slideOut {
  0% {
    transform: translateX(0);
    opacity: 1;
  }
  100% {
    transform: translateX(-100%);
    opacity: 0;
  }
}

.todo-item--leaving {
  animation: slideOut 250ms ease-in forwards;
  pointer-events: none; /* 애니메이션 중 터치 방지 */
}

/* 삭제 후 빈 공간 축소 */
.todo-item--collapsing {
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
  border-bottom-width: 0;
  overflow: hidden;
  transition: max-height 200ms ease-in,
              padding 200ms ease-in,
              border-bottom-width 200ms ease-in;
}
```

### 2.3 취소선 애니메이션

`text-decoration`은 애니메이션이 제한적이므로, `::after` 의사요소로 구현한다.

```css
.todo-text {
  position: relative;
}

/* 취소선 (좌→우 그리기) */
@keyframes strikethrough {
  0% { width: 0; }
  100% { width: 100%; }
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

/* 미완료로 복원 시 취소선 제거 */
@keyframes strikethrough-reverse {
  0% { width: 100%; }
  100% { width: 0; }
}

.todo-item--uncompleting .todo-text::after {
  animation: strikethrough-reverse 150ms ease-in forwards;
}
```

### 2.4 체크박스 애니메이션

```css
@keyframes checkmark-in {
  0% {
    opacity: 0;
    transform: rotate(45deg) scale(0);
  }
  50% {
    opacity: 1;
    transform: rotate(45deg) scale(1.2);
  }
  100% {
    opacity: 1;
    transform: rotate(45deg) scale(1);
  }
}

.checkbox--checked::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 7px;
  width: 6px;
  height: 12px;
  border: solid #FFFFFF;
  border-width: 0 2px 2px 0;
  animation: checkmark-in 200ms ease-in-out forwards;
}
```

### 2.5 진행률 바 전환

```css
.progress-bar-fill {
  transition: width 400ms ease-out,
              background-color 400ms ease-out;
}

/* 100% 완료 시 펄스 이펙트 */
@keyframes pulse-glow {
  0% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(16, 185, 129, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
  }
}

.progress-bar-fill--complete {
  background-color: var(--color-success);
  animation: pulse-glow 500ms ease-out;
}
```

### 2.6 입력창 흔들림 (빈 입력 경고)

```css
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}

.input-todo--error {
  border-color: var(--color-danger);
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
  animation: shake 300ms ease;
}
```

흔들림 종료 후 `animationend` 이벤트를 감지하여 `.input-todo--error` 클래스를 제거한다.

---

## 3. 스와이프 제스처 동작 상세

### 3.1 구조

각 할일 아이템은 2계층으로 구성한다.

```html
<div class="todo-item">
  <!-- 배경 (빨간색 삭제 표시) -->
  <div class="todo-item__swipe-bg">
    삭제
  </div>
  <!-- 전경 (실제 콘텐츠, 이 요소가 스와이프로 이동) -->
  <div class="todo-item__content">
    <div class="checkbox"></div>
    <span class="todo-text">할일 텍스트</span>
    <button class="btn-delete">X</button>
  </div>
</div>
```

### 3.2 터치 이벤트 처리 흐름

```
touchstart
  → startX, startY 기록
  → isSwiping = false

touchmove
  → deltaX = currentX - startX
  → deltaY = currentY - startY
  → if |deltaY| > |deltaX| → 스크롤로 판단, 스와이프 취소
  → if deltaX < 0 (좌측 스와이프)
      → isSwiping = true
      → e.preventDefault() (스크롤 방지)
      → content.style.transform = `translateX(${deltaX}px)`
      → 빨간 배경 노출 (deltaX에 비례)

touchend
  → if isSwiping
      → if |deltaX| >= 80px → 삭제 실행
          → slideOut 애니메이션 → DOM 제거
      → if |deltaX| < 80px → 스냅백
          → content.style.transition = 'transform 300ms ease'
          → content.style.transform = 'translateX(0)'
```

### 3.3 스와이프 시각 피드백

```css
/* 스와이프 배경: 항상 존재하지만 콘텐츠에 의해 가려짐 */
.todo-item__swipe-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--color-danger);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 20px;
  color: #FFFFFF;
  font-size: 14px;
  font-weight: 500;
}

/* 콘텐츠 레이어 */
.todo-item__content {
  position: relative;
  z-index: 1;
  background-color: var(--color-surface);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  will-change: transform;
}

/* 스냅백 트랜지션 */
.todo-item__content--snapback {
  transition: transform 300ms ease;
}
```

### 3.4 스와이프 임계치

| 조건 | 값 | 동작 |
|------|----|------|
| 스와이프 최소 거리 | 80px | 이 이상 스와이프해야 삭제 실행 |
| 스크롤 판별 기준 | `|deltaY| > |deltaX|` | 수직이 더 크면 스크롤 |
| 스냅백 시간 | 300ms | ease 이징 |
| 최대 스와이프 거리 | 화면 너비의 80% | 이 이상은 이동 불가 |

---

## 4. 터치 피드백 상세

### 4.1 할일 항목 탭

```css
.todo-item:active {
  background-color: var(--color-active-bg); /* #F3F4F6 */
}

/* iOS에서 기본 하이라이트 제거 */
.todo-item {
  -webkit-tap-highlight-color: transparent;
}
```

### 4.2 추가 버튼 탭

```css
.btn-add:active {
  background-color: var(--color-primary-dark); /* #4338CA */
  transform: scale(0.95);
}
```

### 4.3 삭제 버튼 탭

```css
.btn-delete:active {
  color: var(--color-danger-dark); /* #DC2626 */
  transform: scale(0.9);
}
```

### 4.4 입력창 포커스

```css
.input-todo:focus {
  border-color: var(--color-border-focus); /* #4F46E5 */
  box-shadow: var(--shadow-input-focus); /* 0 0 0 3px rgba(79,70,229,0.15) */
}
```

---

## 5. 트랜지션 명세 총괄

### 5.1 CSS transition 속성 목록

| 요소 | 속성 | Duration | Easing | 트리거 |
|------|------|----------|--------|--------|
| 입력창 테두리 | `border-color`, `box-shadow` | 150ms | ease | focus/blur |
| 추가 버튼 배경 | `background-color`, `transform` | 150ms | ease | active |
| 삭제 버튼 색상 | `color`, `transform` | 100ms | ease | active |
| 할일 항목 배경 | `background-color` | 150ms | ease | active |
| 체크박스 배경/테두리 | `background-color`, `border-color` | 200ms | ease-in-out | 상태 토글 |
| 프로그레스 바 너비 | `width` | 400ms | ease-out | 완료 변경 |
| 프로그레스 바 색상 | `background-color` | 400ms | ease-out | 진행률 단계 변경 |
| 스와이프 스냅백 | `transform` | 300ms | ease | touchend |

### 5.2 CSS animation 목록

| 이름 | Duration | Easing | 반복 | fill-mode |
|------|----------|--------|------|-----------|
| `slideIn` | 300ms | ease-out | 1회 | forwards |
| `slideOut` | 250ms | ease-in | 1회 | forwards |
| `strikethrough` | 200ms | ease-in-out | 1회 | forwards |
| `strikethrough-reverse` | 150ms | ease-in | 1회 | forwards |
| `checkmark-in` | 200ms | ease-in-out | 1회 | forwards |
| `shake` | 300ms | ease | 1회 | (none) |
| `pulse-glow` | 500ms | ease-out | 1회 | (none) |

---

## 6. 항목 이동 애니메이션 (완료/미완료 토글)

항목이 미완료 영역에서 완료 영역으로(또는 반대로) 이동할 때 부드럽게 보이도록 처리한다.
CSS만으로는 DOM 위치 변경에 따른 이동 애니메이션이 제한적이므로, **FLIP 기법**(First, Last, Invert, Play)을 JS에서 구현한다.

### 6.1 FLIP 처리 흐름

```
1. [First] 현재 모든 항목의 위치(getBoundingClientRect) 기록
2. [Last] DOM 순서 변경 (완료/미완료 영역 이동)
3. [Invert] 새 위치 - 이전 위치 차이 계산, transform으로 이전 위치에 배치
4. [Play] requestAnimationFrame에서 transform 제거 → 새 위치로 이동
```

### 6.2 이동 트랜지션

```css
.todo-item--moving {
  transition: transform 300ms ease-in-out;
}
```

---

## 7. 접근성 관련 모션 대응

사용자가 모션 감소를 선호할 때 모든 애니메이션을 비활성화한다.

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```
