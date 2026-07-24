# new_dongnae — 동네한바퀴

그누보드5 + Cafe24 API + Next.js 15 모바일 웹앱

## 실행 (로컬)

```bash
npm install
npm run dev
```

- `npm run dev` 실행 시 Cafe24 API 자동 동기화(`predev`)
- 브라우저: http://localhost:3000

## 테스트 계정 (그누보드 회원)

| 역할 | ID | 비밀번호 |
|------|-----|----------|
| 관리자 | admin | (`.env.local` 참고) |

## Vercel 배포

### 1. GitHub push

```bash
git add .
git commit -m "feat: 그누보드 API 연동 및 Vercel 배포 준비"
git push origin main
```

### 2. Vercel 프로젝트 연결

1. https://vercel.com → **Add New Project**
2. `parksy87/new_dongnae` 저장소 import
3. **Environment Variables** 추가:

| Name | Value |
|------|--------|
| `NEXT_PUBLIC_API_URL` | `https://psyr7805db.mycafe24.com/bbs/api` |

4. Deploy

### 3. Cafe24 CORS

`*.vercel.app` 도메인은 API에서 자동 허용됩니다.  
커스텀 도메인 사용 시 `server/cafe24/api/config.php`의 `cors_origins`에 URL을 추가한 뒤:

```bash
npm run sync:force
```

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 + API 동기화 |
| `npm run sync` | Cafe24 PHP 업로드·연동 확인 |
| `npm run sync:force` | API 강제 재업로드 |
| `npm run test:api` | API 연동 테스트 |

## 주요 기능

- 로그인, 홈, 기록, 랭킹, 마이페이지
- 운동 인증 (작성 / 관리자 승인)
- 공지, 문의하기
- 프로필·배지·출석 통계 (승인된 인증 기준)

## API (Cafe24 `/bbs/api/`)

`login`, `me`, `verify`, `notice`, `inquiry`, `ranking`, `profile`
