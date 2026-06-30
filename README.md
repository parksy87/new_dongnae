# new_dongnae

동네한바퀴 UI 전용 프로젝트입니다. 그누보드 + MySQL 연동을 위한 Next.js 15 목업입니다.

## 실행

```bash
npm install
npm run dev
```

브라우저: http://localhost:3000

## 테스트 계정

| 역할 | ID | 비밀번호 |
|------|-----|----------|
| 일반 | demo | demo |
| 관리자 | admin | admin |

## 빌드

```bash
npm run build
npm start
```

## 주요 기능

- 로그인, 홈, 기록, 랭킹, 마이페이지
- 인증 게시판 (작성 / 상세 / 관리자 승인)
- 문의하기, 공지, 이용약관 / 개인정보

Firebase·Capacitor 없이 UI와 localStorage 목업 데이터만 사용합니다.
