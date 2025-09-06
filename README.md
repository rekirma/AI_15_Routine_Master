# AI Routine Master

바쁜 직장인을 위한 AI 맞춤형 루틴 스케줄러

## 개요
바쁜 20‧30‧40대 직장인이 출퇴근 전·후 남는 시간을 활용해 개인 목표(운동, 학습 등)를 꾸준히 달성하도록 돕는 무료 웹서비스입니다.

## 주요 기능
- 필수 루틴 등록 및 관리
- AI 기반 자동 일정 생성
- 실행 여부 체크 및 트래킹
- 미달성 예측 및 새 플랜 제안
- 알림 및 푸시 시스템
- 틈새 루틴 추천

## 기술 스택
- **Frontend**: React + Vite, PWA 지원
- **Backend**: Node.js (Express)
- **AI Service**: Python FastAPI, OpenAI API
- **Database**: SQLite (개발), PostgreSQL (프로덕션)
- **Deployment**: Render / Railway

## 프로젝트 구조
```
├── frontend/          # React + Vite 프론트엔드
├── backend/           # Node.js Express 백엔드
├── ai-service/        # Python FastAPI AI 서비스
└── docs/             # 문서
```

## 설치 및 실행

### 전체 의존성 설치
```bash
npm run install:all
```

### 개발 서버 실행
```bash
npm run dev
```

### 개별 서비스 실행
```bash
# 프론트엔드만
npm run dev:frontend

# 백엔드만
npm run dev:backend

# AI 서비스만
npm run dev:ai-service
```

## API 엔드포인트
- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- AI Service: http://localhost:8001

## 라이선스
MIT License