
package com.example.backend.service;

import com.example.backend.repository.userRepo;
import com.example.backend.repository.refreshTokenRepo;
import com.example.backend.entity.User;
import com.example.backend.entity.refreshToken;
import com.example.backend.DTO.authTokens;
import com.example.backend.logging.BusinessAuditLogger;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

@Service
public class authService {

    private final userRepo ur;
    private final PasswordEncoder pe;
    private final jwtService jwtService;
    private final refreshTokenRepo refreshTokenRepository;
    private final BusinessAuditLogger auditLogger;

    public authService(
            userRepo ur,
            PasswordEncoder pe,
            jwtService jwtService,
            refreshTokenRepo refreshTokenRepository,
            BusinessAuditLogger auditLogger) {

        this.ur = ur;
        this.pe = pe;
        this.jwtService = jwtService;
        this.refreshTokenRepository = refreshTokenRepository;
        this.auditLogger = auditLogger;
    }

    public Optional<User> findUser(String username) {
        return ur.findByUsername(username);
    }

    public boolean verifyPassword(String enteredPassword, String storedPassword) {
        return pe.matches(enteredPassword, storedPassword);
    }

    public User login(String username, String enteredPassword) {

        User user = findUser(username)
                .orElseThrow(() -> new RuntimeException("Invalid username"));

        if (!verifyPassword(enteredPassword, user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        return user;
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hashBytes = digest.digest(
                    token.getBytes(java.nio.charset.StandardCharsets.UTF_8));

            return HexFormat.of().formatHex(hashBytes);

        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm not available", e);
        }
    }

    private void saveRefreshToken(String username, String refreshToken) {

        refreshToken token = new refreshToken();

        token.setTokenHash(hashToken(refreshToken));
        token.setUsername(username);
        token.setExpiryDate(Instant.now().plus(7, ChronoUnit.DAYS));
        token.setRevoked(false);

        refreshTokenRepository.save(token);
    }

    // Login and generate tokens
    @Transactional
    public authTokens loginAndGenerateTokens(String username, String enteredPassword) {

        User user = login(username, enteredPassword);

        String accessToken = jwtService.generateToken(
                user.getUsername(),
                user.getRole()
        );

        String refreshToken = jwtService.generateRefreshToken(user.getUsername());

        saveRefreshToken(user.getUsername(), refreshToken);
        auditLogger.logAs(user.getRole().name(), user.getUsername(), "logged in");

        return new authTokens(accessToken, refreshToken);
    }

    // Refresh tokens
    @Transactional
    public authTokens refreshTokens(String refreshToken) {

        String tokenHash = hashToken(refreshToken);

        refreshToken storedToken = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new RuntimeException("Invalid refresh token"));

        if (storedToken.isRevoked()
                || !storedToken.getExpiryDate().isAfter(Instant.now())
                || !jwtService.isRefreshTokenValid(refreshToken, storedToken.getUsername())) {

            throw new RuntimeException("Invalid or expired refresh token");
        }

        storedToken.setRevoked(true);
        refreshTokenRepository.save(storedToken);

        String username = storedToken.getUsername();

        // Get the latest user details from database
        User user = ur.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String newAccessToken = jwtService.generateToken(
                user.getUsername(),
                user.getRole()
        );

        String newRefreshToken = jwtService.generateRefreshToken(username);

        saveRefreshToken(username, newRefreshToken);
        auditLogger.logAs(user.getRole().name(), user.getUsername(), "refreshed session");

        return new authTokens(newAccessToken, newRefreshToken);
    }

    // Revoke the supplied refresh token
    @Transactional
    public void logout(String refreshToken) {

        if (refreshToken == null || refreshToken.isBlank()) {
            return;
        }

        refreshTokenRepository.findByTokenHash(hashToken(refreshToken))
                .ifPresent(storedToken -> {
                    if (!storedToken.isRevoked()) {
                        storedToken.setRevoked(true);
                        refreshTokenRepository.save(storedToken);
                        ur.findByUsername(storedToken.getUsername())
                                .ifPresent(user -> auditLogger.logAs(
                                        user.getRole().name(),
                                        user.getUsername(),
                                        "logged out"));
                    }
                });
    }
}
