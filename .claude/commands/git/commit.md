Stage and commit the current changes with a generated message.

Run these steps directly in the main conversation — no Agent tool delegation.

## Steps

1. Run `git status --short` and `git diff` (plus `git diff --staged`) to see what changed.
2. Group the changes into one commit — or split into multiple atomic commits if they cover unrelated concerns. Report the plan before committing if splitting.
3. Stage the relevant files (`git add`).
4. Commit with a Conventional Commits message: `<type>: <subject>`.
   - `feat`: 기능 변화 (신규 페이지/화면, API 연동, 버튼/기능 추가)
   - `fix`: 버그 수정 (오류, 오타/워딩, 잘못된 UI 동작, API 응답 처리 에러)
   - `docs`: 문서 자체 수정 (README, 기술 문서, md 파일)
   - `style`: 코드 포맷팅 (세미콜론/탭/스페이스, prettier, 로직 변경 없는 CSS)
   - `refactor`: 기능 변화 없는 구조 개선 (컴포넌트 분리, 변수명 정리)
   - `test`: 테스트 추가/수정, 테스트 환경 설정
   - `chore`: 주석 수정, 패키지 설치/제거, lint/gitignore, 개발 환경 설정
   - `build`: 빌드 결과물에 영향 주는 설정 (vite/webpack, 의존성 버전, pnpm-workspace.yaml, turbo.json)
   - `ci`: CI/CD 관련 (GitHub Actions, 배포 스크립트)
   - Subject imperative, ≤50 chars, no trailing period.
5. Report the commit hash and subject.

## Notes

- Never commit secrets (`.env`, tokens, credentials).
- Do NOT push — that's `/pr`'s job.
- If nothing is staged and there are no changes, say so and stop.
