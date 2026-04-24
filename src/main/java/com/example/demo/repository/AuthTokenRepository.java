package com.example.demo.repository;

import com.example.demo.entity.AuthToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AuthTokenRepository extends JpaRepository<AuthToken, Long> {
    // Hàm này sẽ dùng cho chức năng Logout sau này
    Optional<AuthToken> findByAccessToken(String accessToken);
}