const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const todosRouter = require('./routes/todos');

const app = express();
const PORT = process.env.PORT || 3000;

// X-Powered-By 헤더 제거 (SEC-010)
app.disable('x-powered-by');

// HTTP 보안 헤더 설정 (SEC-004)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"]
    }
  }
}));

// CORS 설정 - 환경변수 또는 동일 origin (SEC-001)
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

// 요청 본문 크기 제한 (SEC-002)
app.use(express.json({ limit: '1kb' }));

// Rate Limiting 적용 (SEC-003)
const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1분
  max: 100, // 분당 100회
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.'
    }
  }
});
app.use('/api/', apiLimiter);

app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  process.stdout.write(`[${timestamp}] ${req.method} ${req.url}\n`);
  next();
});

// 정적 파일 dotfiles 차단 (SEC-008)
app.use(express.static(path.join(__dirname, '..', 'src'), {
  dotfiles: 'deny',
  index: 'index.html'
}));

app.use('/api/todos', todosRouter);

app.use((err, req, res, next) => {
  process.stderr.write(`[ERROR] ${err.stack || err.message}\n`);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
    }
  });
});

app.listen(PORT, () => {
  process.stdout.write(`Server running on http://localhost:${PORT}\n`);
});
