package com.example.demo.controller;

import com.example.demo.service.MatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/match")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;

    @PostMapping("/start")
    public ResponseEntity<?> startOnline() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        // Gọi service. Hàm này có thể trả về ngay lập tức (nếu là người đến sau)
        // Hoặc bị block lại tối đa 30s (nếu là người đến trước)
        Integer matchId = matchService.startMatchmaking(username);

        if (matchId != null) {
            return ResponseEntity.ok(matchId);
        } else {
            return ResponseEntity.status(HttpStatus.ACCEPTED).body("Vẫn đang tìm kiếm đối thủ...");
        }
    }
}