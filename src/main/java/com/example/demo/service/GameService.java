package com.example.demo.service;

import com.example.demo.dto.ChessMoveMessage;
import com.example.demo.entity.Match;
import com.example.demo.entity.Move;
import com.example.demo.repository.MatchRepository; // Giả sử bạn đã có MatchRepository
import com.example.demo.repository.MoveRepository;
import com.example.demo.repository.RedisGameRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class GameService {

    private final RedisGameRepository gameRepository;
    private final MoveRepository moveRepository;
    private final MatchRepository matchRepository;
    private final tools.jackson.databind.ObjectMapper objectMapper; // Công cụ chuyển Java Object <-> JSON

    public boolean validatePlayerInMatch(Integer matchId, String username) {
        Map<Object, Object> gameState = gameRepository.getGameState(matchId);
        if (gameState == null || gameState.isEmpty())
            return false;
        return username.equals(gameState.get("white")) || username.equals(gameState.get("black"));
    }

    // --- CHẠY TRONG LÚC ĐÁNH CỜ (100% TRÊN RAM) ---
    public void processAndSaveMove(ChessMoveMessage moveMsg) {
        try {
            // Biến DTO thành chuỗi JSON để lưu vào Redis List
            String moveJson = objectMapper.writeValueAsString(moveMsg);
            gameRepository.saveMoveToRedis(moveMsg.getMatchId(), moveMsg.getFen(), moveJson);
        } catch (Exception e) {
            log.error("Lỗi parse JSON nước đi: ", e);
        }
    }

    // --- CHẠY KHI KẾT THÚC TRẬN (XẢ XUỐNG DISK) ---
    @Transactional // Đảm bảo lưu DB an toàn, nếu lỗi thì rollback
    public void endGameAndFlushToDB(Integer matchId, String resultStatus) {
        log.info("Bắt đầu xả dữ liệu trận [{}] xuống Postgres...", matchId);

        // 1. Lấy Match Entity từ Database
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy trận đấu trong DB!"));

        // 2. Lấy toàn bộ nước đi từ Redis
        List<String> moveJsons = gameRepository.getAllMoves(matchId);
        List<Move> moveEntities = new ArrayList<>();

        int moveNumber = 1;
        for (String json : moveJsons) {
            try {
                // Chuyển JSON ngược lại thành DTO
                ChessMoveMessage dto = objectMapper.readValue(json, ChessMoveMessage.class);

                // Build Entity Move theo đúng chuẩn của bạn
                Move move = Move.builder()
                        .match(match)
                        .moveNumber(moveNumber++)
                        .pieceColor(dto.getPieceColor()) // Bổ sung
                        .notation(dto.getNotation()) // Bổ sung
                        .fromSquare(dto.getFrom())
                        .toSquare(dto.getTo())
                        .fen(dto.getFen())
                        .moveType(dto.getMoveType()) // Bổ sung
                        .movedAt(dto.getMoveAt()) // Thời gian đi cờ thực tế
                        .build();

                moveEntities.add(move);
            } catch (Exception e) {
                log.error("Lỗi chuyển đổi JSON sang Entity tại trận {}: ", matchId, e);
            }
        }

        // 3. Batch Insert: Lưu toàn bộ nước đi xuống Disk trong 1 lần duy nhất!
        if (!moveEntities.isEmpty()) {
            moveRepository.saveAll(moveEntities);
        }

        // 4. Cập nhật trạng thái trận đấu
        match.setStatus("COMPLETED"); // HOẶC RESIGNED, DRAW... tùy bạn truyền vào
        matchRepository.save(match);

        // 5. Dọn dẹp chiến trường trên RAM
        gameRepository.clearGameData(matchId);

        log.info("Xả dữ liệu trận [{}] thành công. Đã dọn Redis.", matchId);
    }

    // Thêm hàm lấy trạng thái hiện tại của bàn cờ
    public Map<Object, Object> getActiveGameState(Integer matchId, String username) {
        // 1. Lấy dữ liệu từ Redis
        Map<Object, Object> gameState = gameRepository.getGameState(matchId);

        // 2. Validate xem trận có tồn tại và người này có quyền xem không
        if (gameState == null || gameState.isEmpty()) {
            throw new RuntimeException("Trận đấu không tồn tại hoặc đã kết thúc!");
        }

        String white = (String) gameState.get("white");
        String black = (String) gameState.get("black");

        if (!username.equals(white) && !username.equals(black)) {
            throw new RuntimeException("Bạn không có quyền truy cập trận đấu này!");
        }

        return gameState;
    }
}