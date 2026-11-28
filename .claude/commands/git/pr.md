Create a pull request for the current branch of this repo (LimbusDeckMaker/Frontend).

Run these steps directly in the main conversation — no Agent tool delegation.

## Steps

1. Ask the user for the 프로젝트 문서 링크 (Notion URL). Wait for the response before proceeding. If there is none, they can skip — write `-`. The repo PR template has no field for it, so put it in `### 기타 전달사항` as `프로젝트 문서: <링크 또는 ->`.
2. Check for uncommitted changes with `git status --short`.
   - Changes that belong to this branch's work → commit them following the `/git:commit` rules (Conventional Commits type + Korean subject).
   - Unrelated changes (other files the user did not ask about) → do NOT commit. Leave them and say so in the report.
3. Push the branch to remote with `git push -u origin HEAD`.
4. Check if a PR already exists for this branch with `gh pr view`. If it exists, push any new commits and report the existing URL.
   - If `gh` fails with `Could not resolve to a Repository with the name 'LimbusDeckMaker/Frontend'`, the active `gh` account has no access. Check each logged-in account with `GH_TOKEN=$(gh auth token --user <account>) gh repo view LimbusDeckMaker/Frontend` and use the one that works via `GH_TOKEN` for that command. Do not switch the active account (`gh auth switch`).
5. If no PR exists, create one with `gh pr create --base dev` using the template below.
   - Base is `dev` (개발 서버 브랜치). `main`은 프로덕션이라 기능 PR의 base로 쓰지 않는다. `develop` 브랜치는 이 레포에 없다.
   - Write the body to a scratchpad file and pass it with `--body-file`.
6. Report the PR URL.

## PR Title

- 형식: `타입: 작업 내용 요약` — 요약은 한국어로 작성한다.
- 타입: `feat`, `fix`, `docs`, `refactor`, `style`, `chore` 중 작업에 맞춰 작성한다 (`CLAUDE.md` Commit Message 표 기준).
- 하나의 PR에는 하나의 목적(기능/버그/리팩터링 등)만 포함한다.

예시:

```
feat: 네비게이션 메뉴 펼침 패널 UI 변경
fix: 도감 필터·무한스크롤 오류 수정
```

## PR Body

`.github/pull_request_template.md` 형식을 그대로 따른다.

```
### 개요

### 작업 내용
- 내용

### 메인 작업 파일
- 파일명

### 기타 전달사항
- 프로젝트 문서: -
```

## Branch

브랜치 이름은 `CLAUDE.md` 규칙(`feat-<이름>`, `docs-<이름>`, `refactor-<이름>`)을 따른다. 기존 브랜치 이름은 바꾸지 않는다.
