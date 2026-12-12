
package com.example.backend.controller;

import com.example.backend.DTO.LoginRequest;
import com.example.backend.DTO.loginResponse;
import com.example.backend.DTO.authTokens;
import com.example.backend.service.authService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import jakarta.validation.Valid;

import java.time.Duration;

@RestController
@RequestMapping("/api/auth")
public class authController {

    private final authService authService;

    public authController(authService authService) {
        this.authService = authService;
    }

    // Login
    @PostMapping("/login")
    public ResponseEntity<loginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        authTokens tokens = authService.loginAndGenerateTokens(
                request.getUsername(),
                request.getPassword()
        );

        ResponseCookie cookie = createRefreshCookie(
                tokens.getRefreshToken()
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new loginResponse(tokens.getAccessToken()));
    }

    // Refresh access token
    @PostMapping("/refresh")
    public ResponseEntity<loginResponse> refresh(
            @CookieValue(name = "refreshToken", required = false)
            String refreshToken) {

        if (refreshToken == null || refreshToken.isBlank()) {
            throw new RuntimeException("Refresh token is missing");
        }

        authTokens tokens = authService.refreshTokens(refreshToken);

        ResponseCookie cookie = createRefreshCookie(
                tokens.getRefreshToken()
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new loginResponse(tokens.getAccessToken()));
    }

    // Revoke refresh token and clear its cookie
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(name = "refreshToken", required = false)
            String refreshToken) {

        authService.logout(refreshToken);

        ResponseCookie cookie = ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(false)
                .path("/api/auth")
                .sameSite("Lax")
                .maxAge(Duration.ZERO)
                .build();

        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .build();
    }

    // Create HttpOnly refresh cookie
    private ResponseCookie createRefreshCookie(String refreshToken) {

        return ResponseCookie.from("refreshToken", refreshToken)
                .httpOnly(true)
                .secure(false)
                .path("/api/auth")
                .sameSite("Lax")
                .maxAge(Duration.ofDays(7))
                .build();
    }
}
