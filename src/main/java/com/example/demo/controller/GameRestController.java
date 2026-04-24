package com.example.demo.controller;

import com.example.demo.service.GameService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/game")
@RequiredArgsConstructor
public class GameRestController {

    private final GameService gameService;

    // ReactJS sẽ gọi API này ngay khi Component Bàn cờ được Mount (useEffect)
    @GetMapping("/{matchId}/state")
    public ResponseEntity<?> getGameState(@PathVariable Integer matchId, Authentication authentication) {
        try {
            String username = authentication.getName();

            // Trả về Map chứa: "white", "black", "fen"
            Map<Object, Object> state = gameService.getActiveGameState(matchId, username);

            return ResponseEntity.ok(state);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}