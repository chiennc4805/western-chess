package com.example.demo.repository;

import com.example.demo.entity.Match;
import com.example.demo.entity.User;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MatchRepository extends JpaRepository<Match, Integer> {
    // Spring Data JPA sẽ tự động hiểu và viết câu query SQL dựa trên tên hàm

}