package com.example.demo.repository;

import com.example.demo.entity.User;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {
    // Spring Data JPA sẽ tự động hiểu và viết câu query SQL dựa trên tên hàm
    boolean existsByUsername(String username);

    Optional<User> findByUsername(String username);
}