# 백엔드 요청 사항 — Discord OAuth2 로그인 연동

## 현재 문제

Discord 인증 완료 후 브라우저에 JSON이 그대로 출력됩니다.
프론트엔드로 리다이렉트가 되어야 로그인 처리가 완성됩니다.

---

## 요청 사항

OAuth2 인증 성공 시 JSON 반환 대신, 아래 URL로 **리다이렉트**해 주세요.

**개발 환경**

```
http://localhost:3000/oauth2/callback?accessToken={JWT}&refreshToken={JWT}
```

**운영 환경**

```
https://baslimbus.info/oauth2/callback?accessToken={JWT}&refreshToken={JWT}
```

---

## Spring Boot 구현 예시

```java
@Component
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Value("${frontend.url}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        String accessToken  = tokenProvider.createAccessToken(authentication);
        String refreshToken = tokenProvider.createRefreshToken(authentication);

        String redirectUrl = UriComponentsBuilder
            .fromUriString(frontendUrl + "/oauth2/callback")
            .queryParam("accessToken", accessToken)
            .queryParam("refreshToken", refreshToken)
            .build().toUriString();

        getRedirectStrategy().sendRedirect(request, response, redirectUrl);
    }
}
```

---

## 프론트엔드 처리 흐름

```
사용자 로그인 클릭
    → https://baslimbus.onrender.com/oauth2/authorization/discord
    → Discord 인증
    → (백엔드 콜백 처리)
    → {프론트}/oauth2/callback?accessToken=...&refreshToken=...  ← 이 리다이렉트가 필요
    → 프론트에서 토큰 저장 후 메인 페이지로 이동
```

---

## 참고

- `accessToken`, `refreshToken` 필드명은 현재 API 명세서 기준입니다. 변경 시 프론트에 공유 부탁드립니다.
- CORS 설정에서 프론트엔드 도메인(`localhost:3000`, 운영 도메인)이 허용되어 있는지도 확인 부탁드립니다.
