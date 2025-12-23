# 카카오톡 웹 클론

카카오톡과 유사한 기능을 제공하는 웹 애플리케이션입니다.

## 주요 기능

- 사용자 인증 (회원가입, 로그인)
- 친구 관리 (친구 추가, 친구 요청 수락)
- 실시간 채팅 (1:1 대화)
- 채팅방 목록
- 메시지 히스토리

## 기술 스택

### 백엔드
- Node.js + Express + TypeScript
- Socket.io (실시간 통신)
- SQLite (데이터베이스)
- JWT (인증)

### 프론트엔드
- React + TypeScript
- Vite
- Tailwind CSS
- Socket.io Client
- React Router

## 설치 및 실행

### 백엔드

```bash
cd backend
npm install
npm run dev
```

백엔드는 포트 3001에서 실행됩니다.

### 프론트엔드

```bash
cd frontend
npm install
npm run dev
```

프론트엔드는 포트 3000에서 실행됩니다.

## 환경 변수

백엔드 `.env` 파일 생성:

```
PORT=3001
JWT_SECRET=your-secret-key-change-this-in-production
DB_PATH=./database.sqlite
```

## 사용 방법

1. 회원가입 또는 로그인
2. 사용자 검색으로 친구 추가
3. 친구 요청 수락
4. 친구와 채팅 시작

