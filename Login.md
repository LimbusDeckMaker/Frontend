# Discord OAuth2 인증 API 명세서

---

## 로그인 및 회원가입

### Endpoint

| 항목        | 내용                              |
| ----------- | --------------------------------- |
| **API URL** | `/oauth2/authorization/discord`   |
| **Method**  | `GET` (Discord OAuth2 리다이렉트) |

---

### Response

Discord 인증 완료 후 반환되는 JSON 응답입니다.

#### JSON 예시

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIyIiwidXNlcm5hbWUiOiJ3amRhbnM5NjIzIiwiYXZhdGFyVXJsIjoiaHR0cHM6Ly9jZG4uZGlzY29yZGFwcC5jb20vZW1iZWQvYXZhdGFycy8wLnBuZyIsImlhdCI6MTc3ODQ5OTgyOCwiZXhwIjoxNzc4NTAxNjI4fQ.Lu6lEDqMzcMB4u2NnmOjomn9LJ4Xeodu9qdbUdaoBbc",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIyIiwianRpIjoiMjk0MDIzNDUtZThkNi00MDY5LTlkZDctMGU2NzFlZTk3NjY1IiwiaWF0IjoxNzc4NDk5ODI4LCJleHAiOjE3Nzk3MDk0Mjh9.RLUmbz1a1VF6BDMwKxw2BBP59YrtuCbGv7nLmRmA7yo"
}
```

#### 필드 설명

| 변수 명        | 변수 값       | 변수 예시                              | 기타 |
| -------------- | ------------- | -------------------------------------- | ---- |
| `accessToken`  | 액세스 토큰   | `eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIy...` |      |
| `refreshToken` | 리프레시 토큰 | `eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIy...` |      |

---

> **참고**
>
> - `accessToken`은 단기 유효 토큰으로, API 요청 시 `Authorization` 헤더에 사용됩니다.
> - `refreshToken`은 장기 유효 토큰으로, `accessToken` 만료 시 재발급에 사용됩니다.
