# 실제 배포 검증

2026년 12월 23일 [책갈피 배포 사이트](https://codyssey-reading-1-2-7b31a.web.app)에서 Playwright로 확인했습니다. 검증용 기록을 생성해 조회하고 수정한 뒤 삭제했습니다. 실제 사용자 기록은 사용하지 않았습니다.

| 확인 항목 | 결과 | 화면 |
| --- | --- | --- |
| 홈과 빈 상태 | 통과 | [홈](evidence/00-home.png) |
| 필수값 검증 | 통과 | [검증 메시지](evidence/01-validation.png) |
| 등록 | 통과 | [입력과 미리보기](evidence/02-create-form.png), [저장된 상세](evidence/03-created-detail.png) |
| 수정 | 통과 | [수정 폼](evidence/04-edit-form.png), [수정된 상세](evidence/05-updated-detail.png) |
| 목록과 검색 | 통과 | [검색 결과](evidence/06-filtered-list.png) |
| 삭제 | 통과 | [삭제 확인](evidence/07-delete-confirmation.png), [삭제 후 목록](evidence/08-deleted-list.png) |
| 상세 새로고침, 다른 익명 사용자 분리, 없는 주소 | 통과 | 브라우저 자동 검사 |

Firebase 프로젝트의 결제 연결이 비활성화된 상태에서 배포했습니다. 익명 사용자는 브라우저별로 분리되며 브라우저 데이터를 삭제하면 기존 기록에 접근할 수 없습니다.

검증을 다시 실행하려면 Playwright Chromium을 설치한 뒤 다음 명령을 사용합니다. 기존 Chrome을 사용할 때는 CHROME_PATH에 실행 파일 경로를 지정합니다. 이 검사는 실제 사이트에 검증용 기록을 생성하고 삭제합니다.

~~~bash
node scripts/verify-live.mjs
~~~
