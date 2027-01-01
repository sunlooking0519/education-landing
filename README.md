# 모두의 AI 교육노트

`docs/index.html`을 열어 전체 리뉴얼을 확인할 수 있습니다. 콘텐츠 원본은 `data/content.mjs`와 `build.mjs`입니다. 수정 후 `node build.mjs`로 HTML을 다시 생성합니다. 자산과 자바스크립트는 `docs/`에 있습니다. 배포 대상 역시 이 폴더입니다. 미리보기에서는 접수 버튼이 비활성화되어 있습니다.

## 운영 전 적용 및 검증

1. 기존 Supabase 프로젝트에서 마이그레이션 이력, 테이블, 함수, 역할, 백업을 확인합니다. 테스트 환경에서 `supabase/migrations/`의 미적용 마이그레이션을 순서대로 적용합니다. 최초 마이그레이션은 전용 테이블과 RPC를 만들며, 후속 마이그레이션은 그 전용 테이블에 동의 시각과 알림 실패 상태를 추가합니다. 기존 프로젝트에 같은 이름의 테이블이 있다면 정의를 먼저 대조합니다.
2. `supabase functions deploy education-inquiry --project-ref <project-ref> --no-verify-jwt`로 Edge Function을 등록합니다. 웹 문의는 공개 접점이므로 Edge Function이 입력을 검증하고 서비스 역할로 RPC를 호출합니다. 브라우저에는 publishable key만 사용합니다.
3. 개인정보 처리 주체와 연락처, 보유 기간과 기산일, 파기 방법과 담당자, 권리 행사 경로를 확정합니다. 승인 후 `data/privacy.mjs`의 `approvedPrivacy`에 `version`, `controller`, `retention`, `rights`, `effectiveDate`를 입력하고 HTML을 다시 빌드합니다. 서버와 공개 설정에 같은 동의 버전을 사용합니다. 페이지 문안 버전과 프런트 설정이 맞을 때만 폼이 활성화됩니다.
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
| INQUIRY_OPERATOR_URL | 권한 있는 담당자에게만 열리는 Supabase Table Editor HTTPS 주소 |

Supabase에서 제공하는 `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`는 Edge Function에서만 사용합니다. 1분 간격의 서버 스케줄러로 동일 함수의 `?action=notify`에 POST를 호출하고 `Authorization: Bearer <INQUIRY_NOTIFY_SECRET>`를 전달합니다. 알림에는 접수 번호만 포함됩니다. 운영자는 Supabase Table Editor에서 상태와 메모를 관리할 수 있습니다. 별도 인증 클라이언트에는 서버에서 부여한 `app_metadata.education_inquiry_admin=true` 권한이 필요하며 일반 사용자의 조회와 변경은 허용되지 않습니다.

테스트 환경에서는 가상 접수 정보와 지정된 테스트 수신함을 사용합니다. 화면의 접수번호를 Table Editor의 `education_inquiries.id`와 대조하고, `consent_at` 및 `consent_version`을 확인합니다. 알림에서 같은 번호와 Table Editor 링크를 확인하고 수신 화면에서는 개인 정보와 수신 주소를 가립니다.

담당자는 Table Editor에서 `education_inquiries`를 열어 접수번호로 검색하고 `status`와 `internal_note`를 관리합니다. `notified_at`이 비어 있고 `notification_failure`가 설정된 건은 발송 오류 또는 미확정 건입니다. 스케줄러가 5분 임대 만료 후 재시도합니다. 10회 초과 건은 발신 설정과 수신 상태를 확인한 뒤, 아직 발송 확인이 없는 행의 `notify_attempts`를 0으로, `notify_after`를 현재 시각으로 조정합니다. 운영자가 확인할 때 접수 원문을 메신저나 이메일로 전달하지 않습니다. 보유 정책에 따라 문의 데이터와 오래된 속도 제한 레코드를 정리할 운영 일정을 지정합니다.

미리보기 검토가 끝난 뒤 `docs/config.js`의 endpoint, publishable key, consentVersion을 확인하고 접수를 켭니다. GitHub Pages의 기존 리포지터리에서 현재 배포 설정을 확인한 뒤 `docs/` 내용만 배포합니다. 배포 후 메인, 프로그램, 기존 사례 앵커, 모바일 연락 버튼과 문의 1건을 확인합니다. 문제 발생 시 Pages를 이전 커밋으로 되돌리고 함수의 `INQUIRY_ENABLED`를 끄면 새 제출을 차단할 수 있습니다.

## 검증

- `node --test inquiry.test.mjs`는 외부 호출을 모의 처리해 입력 검증, CORS, 중복 요청 키, 속도 제한 응답, 알림 실패 재시도를 확인합니다.
- `node --test inquiry-db.test.mjs`는 PGlite PostgreSQL에서 SQL 마이그레이션, 실제 중복 저장 차단, 접수·동의 시각, 역할별 접근 권한과 알림 대기열을 검증합니다. 패키지를 임시 위치에 설치한 경우 `EDUCATION_PGLITE`에 해당 모듈 경로를 설정합니다.
- `node verify-preview.mjs`는 Playwright 및 Chromium으로 로컬 페이지를 엽니다. Playwright 경로 또는 Chromium 실행 파일 경로를 지정하려면 각각 `EDUCATION_PLAYWRIGHT`, `EDUCATION_CHROME`을 사용합니다.
- 실환경 Supabase 권한, SQL 및 알림은 프로젝트 접속 후 검증합니다.
