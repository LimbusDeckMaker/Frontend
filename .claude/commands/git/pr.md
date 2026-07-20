Create a pull request for the current branch.

Run these steps directly in the main conversation — no Agent tool delegation.

## Steps

1. Ask the user for the 프로젝트 문서 링크 (Notion URL). Wait for the response before proceeding. If there is none, they can skip — fill the field with `-`.
2. Check for uncommitted changes. If any exist, commit them following the `/git:commit` rules (Conventional Commits type + Korean subject).
3. Push the branch to remote with `git push -u origin HEAD`.
4. Check if a PR already exists for this branch with `gh pr view`. If it exists, push any new commits and report the existing URL.
5. If no PR exists, create one with `gh pr create --base develop` using the template below.
6. Report the PR URL.

## PR Title

- 형식: `타입: 작업 내용 요약` — 요약은 한국어로 작성한다.
- 타입: `feat`, `fix`, `refactor`, `chore` 등 작업에 맞춰 작성한다.
- 하나의 PR에는 하나의 목적(기능/버그/리팩터링 등)만 포함한다.

예시:

```
feat: 수정 기능 추가
fix: 로그인 오류 수정
```
