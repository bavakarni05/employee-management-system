package com.example.backend.repository;



import com.example.backend.entity.refreshToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface refreshTokenRepo
        extends JpaRepository<refreshToken, Long> {

    Optional<refreshToken> findByTokenHash(String tokenHash);

    void deleteByUsername(String username);
}
