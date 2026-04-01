const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_FILE = path.join(__dirname, '..', 'data', 'todos.json');
const MAX_TODOS = 100;

// Prototype Pollution 방어 - 위험한 키 필터링 (SEC-007)
const DANGEROUS_KEYS = ['__proto__', 'constructor', 'prototype'];

function hasDangerousKeys(obj) {
  if (typeof obj !== 'object' || obj === null) return false;
  for (const key of Object.keys(obj)) {
    if (DANGEROUS_KEYS.includes(key)) return true;
  }
  return false;
}

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return { date: '', todos: [] };
  }
}

// data 디렉토리 자동 생성 및 에러 핸들링 (BUG-012, BUG-019)
function writeData(data) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function getTodayDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isValidDateFormat(str) {
  return /^\d{4}-\d{2}-\d{2}$/.test(str) && !isNaN(Date.parse(str));
}

function ensureTodayData(data, date) {
  if (data.date !== date) {
    data.date = date;
    data.todos = [];
    writeData(data);
  }
  return data;
}

function buildSummary(todos) {
  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, progress };
}

function isValidDueTime(timeStr) {
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return false;
  const [h, m] = timeStr.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

function sortTodos(todos) {
  const incomplete = todos
    .filter(t => !t.completed)
    .sort((a, b) => {
      const aHasTime = a.dueTime != null;
      const bHasTime = b.dueTime != null;
      if (aHasTime && !bHasTime) return -1;
      if (!aHasTime && bHasTime) return 1;
      if (aHasTime && bHasTime) return a.dueTime.localeCompare(b.dueTime);
      return new Date(a.createdAt) - new Date(b.createdAt);
    });
  const complete = todos
    .filter(t => t.completed)
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
  return [...incomplete, ...complete];
}

// GET /api/todos
router.get('/', (req, res, next) => {
  try {
    const dateParam = req.query.date;
    const date = dateParam || getTodayDate();

    if (dateParam && !isValidDateFormat(dateParam)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_DATE_FORMAT',
          message: '날짜 형식이 올바르지 않습니다. (YYYY-MM-DD)'
        }
      });
    }

    let data = readData();
    data = ensureTodayData(data, date);

    const sorted = sortTodos(data.todos);

    res.json({
      success: true,
      data: {
        date: data.date,
        todos: sorted,
        summary: buildSummary(data.todos)
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/todos
router.post('/', (req, res, next) => {
  try {
    // Prototype Pollution 방어 (SEC-007)
    if (hasDangerousKeys(req.body)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: '허용되지 않은 필드가 포함되어 있습니다.'
        }
      });
    }

    if (req.body.text === undefined || req.body.text === null) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: '요청 형식이 올바르지 않습니다.'
        }
      });
    }

    const text = String(req.body.text).trim();

    if (text.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'EMPTY_TEXT',
          message: '할일 내용을 입력해주세요.'
        }
      });
    }

    if (text.length > 100) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'TEXT_TOO_LONG',
          message: '할일 내용은 100자 이내로 입력해주세요.'
        }
      });
    }

    const dueTime = req.body.dueTime !== undefined ? req.body.dueTime : null;
    if (dueTime !== null && !isValidDueTime(dueTime)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_TIME_FORMAT',
          message: '시간 형식이 올바르지 않습니다. (HH:MM)'
        }
      });
    }

    const today = getTodayDate();
    let data = readData();
    data = ensureTodayData(data, today);

    // 할일 개수 제한 (SEC-005)
    if (data.todos.length >= MAX_TODOS) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'TODO_LIMIT_EXCEEDED',
          message: `할일은 하루에 최대 ${MAX_TODOS}개까지 추가할 수 있습니다.`
        }
      });
    }

    // escapeHtml 제거 - 프론트엔드가 textContent로 렌더링하므로 불필요 (BUG-001, SEC-006)
    const todo = {
      id: uuidv4(),
      text: text,
      completed: false,
      dueTime: dueTime,
      createdAt: new Date().toISOString(),
      completedAt: null
    };

    data.todos.push(todo);
    writeData(data);

    res.status(201).json({
      success: true,
      data: todo
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/todos/:id
router.patch('/:id', (req, res, next) => {
  try {
    // Prototype Pollution 방어 (SEC-007)
    if (hasDangerousKeys(req.body)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: '허용되지 않은 필드가 포함되어 있습니다.'
        }
      });
    }

    const hasCompleted = req.body.completed !== undefined;
    const hasDueTime = req.body.dueTime !== undefined;

    if (!hasCompleted && !hasDueTime) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: '요청 형식이 올바르지 않습니다.'
        }
      });
    }

    if (hasCompleted && typeof req.body.completed !== 'boolean') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: '요청 형식이 올바르지 않습니다.'
        }
      });
    }

    if (hasDueTime && req.body.dueTime !== null && !isValidDueTime(req.body.dueTime)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_TIME_FORMAT',
          message: '시간 형식이 올바르지 않습니다. (HH:MM)'
        }
      });
    }

    const today = getTodayDate();
    let data = readData();
    data = ensureTodayData(data, today);

    const todo = data.todos.find(t => t.id === req.params.id);
    if (!todo) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'TODO_NOT_FOUND',
          message: '해당 할일을 찾을 수 없습니다.'
        }
      });
    }

    if (hasCompleted) {
      todo.completed = req.body.completed;
      todo.completedAt = req.body.completed ? new Date().toISOString() : null;
    }
    if (hasDueTime) {
      todo.dueTime = req.body.dueTime;
    }
    writeData(data);

    res.json({
      success: true,
      data: todo
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/todos/:id
router.delete('/:id', (req, res, next) => {
  try {
    const today = getTodayDate();
    let data = readData();
    data = ensureTodayData(data, today);

    const index = data.todos.findIndex(t => t.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'TODO_NOT_FOUND',
          message: '해당 할일을 찾을 수 없습니다.'
        }
      });
    }

    const deleted = data.todos.splice(index, 1)[0];
    writeData(data);

    res.json({
      success: true,
      data: {
        id: deleted.id,
        message: '할일이 삭제되었습니다.'
      }
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/todos (전체 삭제)
router.delete('/', (req, res, next) => {
  try {
    const today = getTodayDate();
    let data = readData();
    data = ensureTodayData(data, today);

    const deletedCount = data.todos.length;
    data.todos = [];
    writeData(data);

    res.json({
      success: true,
      data: {
        message: '오늘의 할일이 모두 삭제되었습니다.',
        deletedCount
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
