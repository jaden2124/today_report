(function () {
  'use strict';

  var API_BASE = '/api/todos';
  var SWIPE_THRESHOLD = 80;

  // DOM 참조
  var headerDate = document.getElementById('header-date');
  var progressSection = document.getElementById('progress-section');
  var progressBarFill = document.getElementById('progress-bar-fill');
  var progressCount = document.getElementById('progress-count');
  var progressCelebration = document.getElementById('progress-celebration');
  var emptyState = document.getElementById('empty-state');
  var listIncomplete = document.getElementById('todo-list-incomplete');
  var listComplete = document.getElementById('todo-list-complete');
  var divider = document.getElementById('divider');
  var inputTodo = document.getElementById('input-todo');
  var inputTime = document.getElementById('input-time');
  var btnAdd = document.getElementById('btn-add');

  var todos = [];
  var processingIds = new Set(); // BUG-005/006: 중복 클릭 방지용

  // ============================================
  // 유틸리티
  // ============================================

  function formatDateKorean(dateStr) {
    var d = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
    var days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + days[d.getDay()];
  }

  function showError(message) {
    var existing = document.querySelector('.toast-error');
    if (existing) existing.remove();

    // BUG-018: 인라인 스타일 대신 CSS 클래스 사용
    var toast = document.createElement('div');
    toast.className = 'toast-error';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(function () {
      if (toast.parentNode) toast.remove();
    }, 3000);
  }

  // ============================================
  // API
  // ============================================

  function apiRequest(method, url, body) {
    var options = {
      method: method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (body) {
      options.body = JSON.stringify(body);
    }
    return fetch(url, options).then(function (res) {
      // BUG-003: HTTP 상태 코드 검증
      if (!res.ok) {
        return res.json().catch(function () {
          throw new Error('서버 오류가 발생했습니다. (HTTP ' + res.status + ')');
        }).then(function (data) {
          throw new Error(data.error ? data.error.message : '서버 오류가 발생했습니다. (HTTP ' + res.status + ')');
        });
      }
      return res.json().then(function (data) {
        if (!data.success) {
          throw new Error(data.error ? data.error.message : '알 수 없는 오류가 발생했습니다.');
        }
        return data.data;
      });
    }).catch(function (err) {
      // BUG-011: 네트워크 오류 시 한국어 메시지
      if (err instanceof TypeError && err.message.indexOf('fetch') !== -1) {
        throw new Error('네트워크 연결을 확인해주세요.');
      }
      throw err;
    });
  }

  function fetchTodos() {
    return apiRequest('GET', API_BASE);
  }

  function createTodo(text, dueTime) {
    return apiRequest('POST', API_BASE, { text: text, dueTime: dueTime || null });
  }

  function toggleTodo(id, completed) {
    return apiRequest('PATCH', API_BASE + '/' + id, { completed: completed });
  }

  function deleteTodoApi(id) {
    return apiRequest('DELETE', API_BASE + '/' + id);
  }

  // ============================================
  // 렌더링
  // ============================================

  function updateProgress() {
    var total = todos.length;
    var completed = todos.filter(function (t) { return t.completed; }).length;
    var progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    if (total === 0) {
      progressSection.classList.add('progress-section--hidden');
      return;
    }

    progressSection.classList.remove('progress-section--hidden');

    progressBarFill.style.width = progress + '%';
    progressBarFill.setAttribute('aria-valuenow', String(progress));

    // 색상 클래스
    progressBarFill.classList.remove('progress-bar-fill--half', 'progress-bar-fill--complete');
    if (progress === 100) {
      progressBarFill.classList.add('progress-bar-fill--complete');
    } else if (progress >= 50) {
      progressBarFill.classList.add('progress-bar-fill--half');
    }

    progressCount.textContent = completed + '/' + total + ' 완료';

    if (progress === 100) {
      progressCelebration.hidden = false;
    } else {
      progressCelebration.hidden = true;
    }
  }

  function createDeleteSvg() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 18 18');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('aria-hidden', 'true');

    var line1 = document.createElementNS(ns, 'line');
    line1.setAttribute('x1', '4');
    line1.setAttribute('y1', '4');
    line1.setAttribute('x2', '14');
    line1.setAttribute('y2', '14');

    var line2 = document.createElementNS(ns, 'line');
    line2.setAttribute('x1', '14');
    line2.setAttribute('y1', '4');
    line2.setAttribute('x2', '4');
    line2.setAttribute('y2', '14');

    svg.appendChild(line1);
    svg.appendChild(line2);
    return svg;
  }

  function createTodoElement(todo, animate) {
    var li = document.createElement('li');
    li.className = 'todo-item';
    li.dataset.id = todo.id;
    if (todo.completed) {
      li.classList.add('todo-item--completed');
    }
    if (animate) {
      li.classList.add('todo-item--entering');
    }

    // 스와이프 배경
    var swipeBg = document.createElement('div');
    swipeBg.className = 'todo-item__swipe-bg';
    swipeBg.textContent = '삭제';
    li.appendChild(swipeBg);

    // 콘텐츠
    var content = document.createElement('div');
    content.className = 'todo-item__content';

    // 체크박스
    var checkbox = document.createElement('div');
    checkbox.className = 'checkbox';
    checkbox.setAttribute('role', 'checkbox');
    checkbox.setAttribute('aria-checked', String(todo.completed));
    checkbox.setAttribute('tabindex', '0');
    if (todo.completed) {
      checkbox.classList.add('checkbox--checked');
    }

    // 텍스트
    var textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = todo.text;

    // 시간 표시
    var timeSpan = null;
    if (todo.dueTime) {
      timeSpan = document.createElement('span');
      timeSpan.className = 'todo-time';
      timeSpan.textContent = todo.dueTime;
    }

    // 삭제 버튼
    var deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.setAttribute('aria-label', '할일 삭제');
    deleteBtn.setAttribute('data-action', 'delete');
    deleteBtn.appendChild(createDeleteSvg());

    content.appendChild(checkbox);
    content.appendChild(textSpan);
    if (timeSpan) {
      content.appendChild(timeSpan);
    }
    content.appendChild(deleteBtn);
    li.appendChild(content);

    // 슬라이드 인 애니메이션 종료 시 클래스 제거
    if (animate) {
      li.addEventListener('animationend', function handler() {
        li.classList.remove('todo-item--entering');
        li.removeEventListener('animationend', handler);
      });
    }

    return li;
  }

  function renderTodos(animateNewId) {
    listIncomplete.textContent = '';
    listComplete.textContent = '';

    var incomplete = todos.filter(function (t) { return !t.completed; });
    var complete = todos.filter(function (t) { return t.completed; });

    // BUG-008: 프론트엔드 정렬 적용 + dueTime 우선 정렬
    incomplete.sort(function (a, b) {
      var aTime = a.dueTime || '';
      var bTime = b.dueTime || '';
      // dueTime이 있는 항목 먼저
      if (aTime && !bTime) return -1;
      if (!aTime && bTime) return 1;
      // 둘 다 dueTime이 있으면 시간 오름차순
      if (aTime && bTime) {
        if (aTime < bTime) return -1;
        if (aTime > bTime) return 1;
      }
      // 둘 다 없거나 시간이 같으면 createdAt 오름차순
      return new Date(a.createdAt) - new Date(b.createdAt);
    });
    complete.sort(function (a, b) {
      return new Date(b.completedAt) - new Date(a.completedAt);
    });

    if (todos.length === 0) {
      emptyState.hidden = false;
      listIncomplete.hidden = true;
      listComplete.hidden = true;
      divider.hidden = true;
    } else {
      emptyState.hidden = true;

      if (incomplete.length > 0) {
        listIncomplete.hidden = false;
        incomplete.forEach(function (todo) {
          var el = createTodoElement(todo, todo.id === animateNewId);
          listIncomplete.appendChild(el);
        });
      } else {
        listIncomplete.hidden = true;
      }

      // BUG-007: 구분선 조건 단순화
      divider.hidden = complete.length === 0;

      if (complete.length > 0) {
        listComplete.hidden = false;
        complete.forEach(function (todo) {
          listComplete.appendChild(createTodoElement(todo, false));
        });
      } else {
        listComplete.hidden = true;
      }
    }

    updateProgress();
  }

  // ============================================
  // CRUD 동작
  // ============================================

  function handleAdd() {
    var text = inputTodo.value.trim();
    if (!text) {
      inputTodo.classList.add('input-todo--error');
      inputTodo.addEventListener('animationend', function handler() {
        inputTodo.classList.remove('input-todo--error');
        inputTodo.removeEventListener('animationend', handler);
      });
      return;
    }

    // SEC-011: JS 레벨 길이 검증
    if (text.length > 100) {
      showError('할일은 100자 이내로 입력해주세요.');
      return;
    }

    var dueTime = inputTime.value || null;

    btnAdd.disabled = true;
    createTodo(text, dueTime).then(function (newTodo) {
      todos.push(newTodo);
      inputTodo.value = '';
      inputTime.value = '';
      renderTodos(newTodo.id);
      inputTodo.focus();
    }).catch(function (err) {
      showError(err.message);
    }).finally(function () {
      btnAdd.disabled = false;
    });
  }

  function handleToggle(id) {
    // BUG-005: 중복 클릭 방지
    if (processingIds.has(id)) return;
    var todo = todos.find(function (t) { return t.id === id; });
    if (!todo) return;

    processingIds.add(id);
    var newCompleted = !todo.completed;

    // 즉시 UI 피드백: 체크박스 비활성화 표시
    var item = document.querySelector('[data-id="' + id + '"]');
    if (item) {
      var checkbox = item.querySelector('.checkbox');
      if (checkbox) checkbox.style.opacity = '0.5';
    }

    toggleTodo(id, newCompleted).then(function (updated) {
      var idx = todos.findIndex(function (t) { return t.id === id; });
      if (idx !== -1) {
        todos[idx] = updated;
      }
      renderTodos();
    }).catch(function (err) {
      showError(err.message);
    }).finally(function () {
      processingIds.delete(id);
    });
  }

  function handleDelete(id) {
    // BUG-006: 중복 삭제 방지
    if (processingIds.has(id)) return;
    var item = document.querySelector('[data-id="' + id + '"]');
    if (!item) return;

    processingIds.add(id);

    // BUG-004: API 호출을 애니메이션과 병렬로 실행
    var apiPromise = deleteTodoApi(id);

    item.classList.add('todo-item--leaving');
    item.addEventListener('animationend', function handler() {
      item.removeEventListener('animationend', handler);
      // 높이 축소
      item.style.maxHeight = item.offsetHeight + 'px';
      // 강제 리플로우
      void item.offsetHeight;
      item.classList.add('todo-item--collapsing');
      item.style.maxHeight = '0';

      // BUG-010: transitionend 특정 속성만 감지 + { once: true }
      item.addEventListener('transitionend', function collapseHandler(e) {
        if (e.propertyName !== 'max-height') return;
        apiPromise.then(function () {
          todos = todos.filter(function (t) { return t.id !== id; });
          renderTodos();
        }).catch(function (err) {
          showError(err.message);
          // BUG-004: API 실패 시 롤백 (항목 다시 표시)
          renderTodos();
        }).finally(function () {
          processingIds.delete(id);
        });
      }, { once: true });
    });
  }

  // ============================================
  // 이벤트 위임
  // ============================================

  function setupListEventDelegation(listEl) {
    listEl.addEventListener('click', function (e) {
      var target = e.target;

      // 삭제 버튼
      var deleteBtn = target.closest('[data-action="delete"]');
      if (deleteBtn) {
        var item = deleteBtn.closest('.todo-item');
        if (item) handleDelete(item.dataset.id);
        return;
      }

      // 체크박스 또는 텍스트 클릭 -> 토글
      var content = target.closest('.todo-item__content');
      if (content) {
        var todoItem = content.closest('.todo-item');
        if (todoItem) handleToggle(todoItem.dataset.id);
      }
    });

    // 키보드 접근성 (체크박스에서 Enter/Space)
    listEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var checkbox = e.target.closest('.checkbox');
        if (checkbox) {
          e.preventDefault();
          var todoItem = checkbox.closest('.todo-item');
          if (todoItem) handleToggle(todoItem.dataset.id);
        }
      }
    });
  }

  // ============================================
  // 스와이프 제스처
  // ============================================

  function setupSwipeGesture(listEl) {
    var startX = 0;
    var startY = 0;
    var isSwiping = false;
    var currentItem = null;
    var currentContent = null;
    var maxSwipe = 0;

    listEl.addEventListener('touchstart', function (e) {
      var content = e.target.closest('.todo-item__content');
      if (!content) return;

      var touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      isSwiping = false;
      currentItem = content.closest('.todo-item');
      currentContent = content;
      maxSwipe = currentItem.offsetWidth * 0.8;

      // 이전 스냅백 트랜지션 제거
      currentContent.classList.remove('todo-item__content--snapback');
      currentContent.style.transform = '';
    }, { passive: true });

    listEl.addEventListener('touchmove', function (e) {
      if (!currentContent) return;

      var touch = e.touches[0];
      var deltaX = touch.clientX - startX;
      var deltaY = touch.clientY - startY;

      // 처음 방향 판단
      if (!isSwiping && Math.abs(deltaY) > Math.abs(deltaX)) {
        // 수직 스크롤
        currentContent = null;
        currentItem = null;
        return;
      }

      // 좌측 스와이프만
      if (deltaX < 0) {
        isSwiping = true;
        e.preventDefault();
        var moveX = Math.max(deltaX, -maxSwipe);
        currentContent.style.transform = 'translateX(' + moveX + 'px)';
      }
    }, { passive: false });

    listEl.addEventListener('touchend', function () {
      if (!currentContent || !currentItem) return;

      if (isSwiping) {
        var matrix = new DOMMatrix(getComputedStyle(currentContent).transform);
        var currentX = matrix.m41;

        if (Math.abs(currentX) >= SWIPE_THRESHOLD) {
          // 삭제 실행
          handleDelete(currentItem.dataset.id);
        } else {
          // 스냅백
          currentContent.classList.add('todo-item__content--snapback');
          currentContent.style.transform = 'translateX(0)';
        }
      }

      isSwiping = false;
      currentContent = null;
      currentItem = null;
    }, { passive: true });
  }

  // ============================================
  // 입력 이벤트
  // ============================================

  btnAdd.addEventListener('click', handleAdd);

  inputTodo.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  });

  // ============================================
  // 날짜 표시 & 초기 로딩
  // ============================================

  function init() {
    headerDate.textContent = formatDateKorean();

    fetchTodos().then(function (data) {
      headerDate.textContent = formatDateKorean(data.date);
      todos = data.todos || [];
      renderTodos();
    }).catch(function (err) {
      showError('할일 목록을 불러오지 못했습니다.');
      renderTodos();
    });
  }

  // 이벤트 위임 & 스와이프 설정
  setupListEventDelegation(listIncomplete);
  setupListEventDelegation(listComplete);
  setupSwipeGesture(listIncomplete);
  setupSwipeGesture(listComplete);

  // 날짜 변경 감지 (visibility change)
  var currentDateStr = new Date().toISOString().slice(0, 10);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      var now = new Date().toISOString().slice(0, 10);
      if (now !== currentDateStr) {
        currentDateStr = now;
        init();
      }
    }
  });

  // BUG-002: 1분 간격 날짜 변경 체크
  setInterval(function () {
    var now = new Date().toISOString().slice(0, 10);
    if (now !== currentDateStr) {
      currentDateStr = now;
      init();
    }
  }, 60000);

  // BUG-015: visualViewport API를 이용한 키보드 대응
  if (window.visualViewport) {
    var inputSection = document.querySelector('.input-section');
    window.visualViewport.addEventListener('resize', function () {
      var offsetBottom = window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop;
      if (offsetBottom > 0) {
        inputSection.style.bottom = offsetBottom + 'px';
      } else {
        inputSection.style.bottom = '0';
      }
    });
    window.visualViewport.addEventListener('scroll', function () {
      var offsetBottom = window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop;
      if (offsetBottom > 0) {
        inputSection.style.bottom = offsetBottom + 'px';
      } else {
        inputSection.style.bottom = '0';
      }
    });
  }

  // 시작
  init();
})();
