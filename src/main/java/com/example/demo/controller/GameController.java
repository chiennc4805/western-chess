package com.example.demo.controller;

import com.example.demo.dto.ChessMoveMessage;
import com.example.demo.service.GameService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Controller
@RequiredArgsConstructor
public class GameController {

    private final GameService gameService;
    private final SimpMessagingTemplate messagingTemplate;

    // ReactJS gửi nước đi tới: /app/game.move
    @MessageMapping("/game.move")
    public void handleChessMove(@Payload ChessMoveMessage moveMessage, Principal principal) {
        String username = principal.getName();
        Integer matchId = moveMessage.getMatchId();

        // Kiểm tra quyền
        if (!gameService.validatePlayerInMatch(matchId, username))
            return;

        // Lưu vào Redis (FEN + List Moves)
        gameService.processAndSaveMove(moveMessage);

        // Phát sóng nước đi cho người kia thấy
        messagingTemplate.convertAndSend("/topic/match/" + matchId, moveMessage);
    }

    // Tín hiệu kết thúc trận (Đầu hàng, Hết giờ, Chiếu bí) từ Frontend gửi lên:
    // /app/game.end/{matchId}
    @MessageMapping("/game.end/{matchId}")
    public void handleGameEnd(@DestinationVariable Integer matchId, @Payload Map<String, String> payload) {
        String reason = payload.get("reason"); // RESIGN, DRAW_ACCEPT, TIMEOUT
        String sender = payload.get("sender");

        // Gọi logic lưu Database của bạn ở đây...
        String finalResult = "DRAW_ACCEPT".equals(reason) ? "DRAW" : "COMPLETED";
        gameService.endGameAndFlushToDB(matchId, finalResult);

        // Đóng gói JSON gửi cho cả 2 bên hiển thị UI
        Map<String, String> response = new HashMap<>();
        response.put("type", "SYSTEM");
        response.put("command", reason);
        response.put("sender", sender);

        messagingTemplate.convertAndSend("/topic/match/" + matchId, response);
    }

    @MessageMapping("/game.draw-offer/{matchId}")
    public void handleDrawOffer(@DestinationVariable Integer matchId, @Payload Map<String, String> payload) {
        // Lấy tên người xin hòa từ Frontend gửi lên
        String sender = payload.get("sender");

        Map<String, String> response = new HashMap<>();
        response.put("type", "SYSTEM");
        response.put("command", "DRAW_OFFER");
        response.put("sender", sender);

        // Báo cho đối thủ biết
        messagingTemplate.convertAndSend("/topic/match/" + matchId, response);
    }
}