# 모두의 AI 교육노트

`docs/index.html`을 열어 전체 리뉴얼을 확인할 수 있습니다. 콘텐츠 원본은 `data/content.mjs`와 `build.mjs`입니다. 수정 후 `node build.mjs`로 HTML을 다시 생성합니다. 자산과 자바스크립트는 `docs/`에 있습니다. 배포 대상 역시 이 폴더입니다. 미리보기에서는 접수 버튼이 비활성화되어 있습니다.

## 운영 전 적용 및 검증

1. 기존 Supabase 프로젝트에서 테이블, 함수, 역할, 백업을 확인합니다. 이름 충돌이 없고 운영 영향이 확인되면 먼저 테스트 환경에서 `supabase/migrations/202612250001_education_inquiries.sql`을 적용합니다. 기존 테이블은 이 마이그레이션에서 변경하지 않습니다.
2. `supabase functions deploy education-inquiry --project-ref <project-ref> --no-verify-jwt`로 Edge Function을 등록합니다. 웹 문의는 공개 접점이므로 Edge Function이 입력을 검증하고 서비스 역할로 RPC를 호출합니다. 브라우저에는 publishable key만 사용합니다.
3. 개인정보 처리 주체, 보유·파기 기간, 권리 행사 방법을 확정하고 `privacy.html`의 빌드 원본을 갱신합니다. 동의 문구 변경 시 버전 값을 바꿉니다.
4. Supabase Functions Secrets에 아래 변수들을 설정합니다. 서버와 브라우저 설정이 모두 준비되기 전까지 온라인 접수는 비활성 상태로 유지합니다.

| 변수 | 값 |
| --- | --- |
| INQUIRY_ENABLED | 테스트 또는 승인 후 true |
| INQUIRY_CONSENT_VERSION | 게시된 동의 문구 버전 |
| INQUIRY_ALLOWED_ORIGINS | 쉼표로 구분한 승인된 HTTPS origin |
| INQUIRY_HMAC_SECRET | 별도 생성한 강한 서버 전용 비밀 |
| INQUIRY_TRUSTED_IP_HEADER | 사용하려면 서버가 신뢰할 수 있도록 덮어쓰는 단일 IP 헤더를 검증한 후 설정 |
| INQUIRY_NOTIFY_SECRET | 스케줄러 전용으로 별도 생성한 강한 비밀 |
| RESEND_API_KEY | 알림 전송 권한이 있는 키 |
| INQUIRY_NOTIFY_FROM | Resend에서 검증한 발신 주소 |
| INQUIRY_NOTIFY_TO | 운영자 수신 주소 |

Supabase에서 제공하는 `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`는 Edge Function에서만 사용합니다. 1분 간격의 서버 스케줄러로 동일 함수의 `?action=notify`에 POST를 호출하고 `Authorization: Bearer <INQUIRY_NOTIFY_SECRET>`를 전달합니다. 알림에는 접수 번호만 포함됩니다. 운영자는 Supabase Table Editor에서 상태와 메모를 관리할 수 있습니다. 별도 인증 클라이언트에는 서버에서 부여한 `app_metadata.education_inquiry_admin=true` 권한이 필요하며 일반 사용자의 조회와 변경은 허용되지 않습니다.

테스트 환경에서 승인된 origin, 일반 사용자 접근 차단, 동일 요청의 중복 행 방지, 수신함 도착과 실패 재시도를 확인합니다. 열 번 실패한 건은 운영자가 원인을 해결한 뒤 해당 행의 알림 시도 횟수와 재시도 시점을 조정합니다. 보유 정책에 따라 문의 데이터와 오래된 속도 제한 레코드를 정리할 운영 일정을 지정합니다.

미리보기 검토가 끝난 뒤 `docs/config.js`의 endpoint, publishable key, consentVersion을 확인하고 접수를 켭니다. GitHub Pages에서 `renewal` 브랜치의 `/docs` 폴더를 배포 소스로 사용합니다. 배포 후 메인, 프로그램, 기존 사례 앵커, 모바일 연락 버튼과 문의 1건을 확인합니다. 문제 발생 시 Pages를 이전 커밋으로 되돌리고 함수의 `INQUIRY_ENABLED`를 끄면 새 제출을 차단할 수 있습니다.

## 검증

- `node --test inquiry.test.mjs`는 외부 호출을 모의 처리해 입력 검증, CORS, 중복 요청 키, 속도 제한 응답, 알림 실패 재시도를 확인합니다.
- `node verify-preview.mjs`는 Playwright 및 Chromium으로 로컬 페이지를 엽니다. Playwright 경로 또는 Chromium 실행 파일 경로를 지정하려면 각각 `EDUCATION_PLAYWRIGHT`, `EDUCATION_CHROME`을 사용합니다.
- 실환경 Supabase 권한, SQL 및 알림은 프로젝트 접속 후 검증합니다.
