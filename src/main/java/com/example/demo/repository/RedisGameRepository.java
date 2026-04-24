package com.example.demo.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Repository
@RequiredArgsConstructor
public class RedisGameRepository {

    private final StringRedisTemplate stringRedisTemplate;
    private static final String GAME_BOARD_PREFIX = "chess:game:board:";
    private static final String GAME_MOVES_PREFIX = "chess:game:moves:"; // Key mới để lưu List nước đi

    // 1. Khởi tạo bàn cờ (Gọi khi ghép trận xong)
    public void initGame(Integer matchId, String whiteUsername, String blackUsername) {
        String boardKey = GAME_BOARD_PREFIX + matchId;
        stringRedisTemplate.opsForHash().put(boardKey, "white", whiteUsername);
        stringRedisTemplate.opsForHash().put(boardKey, "black", blackUsername);
        stringRedisTemplate.opsForHash().put(boardKey, "fen",
                "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");

        stringRedisTemplate.expire(boardKey, 30, TimeUnit.MINUTES);
    }

    // 2. Lấy thông tin bàn cờ để Validate
    public Map<Object, Object> getGameState(Integer matchId) {
        return stringRedisTemplate.opsForHash().entries(GAME_BOARD_PREFIX + matchId);
    }

    // 3. Cập nhật FEN & Bắn nước đi vào List (Đang trong trận)
    public void saveMoveToRedis(Integer matchId, String newFen, String moveJson) {
        String boardKey = GAME_BOARD_PREFIX + matchId;
        String movesKey = GAME_MOVES_PREFIX + matchId;

        // Cập nhật FEN hiện tại
        stringRedisTemplate.opsForHash().put(boardKey, "fen", newFen);

        // Đẩy JSON của nước đi vào cuối danh sách (List)
        stringRedisTemplate.opsForList().rightPush(movesKey, moveJson);
    }

    // 4. Lấy toàn bộ lịch sử nước đi (Gọi khi kết thúc trận)
    public List<String> getAllMoves(Integer matchId) {
        return stringRedisTemplate.opsForList().range(GAME_MOVES_PREFIX + matchId, 0, -1);
    }

    // 5. Dọn rác RAM (Gọi sau khi đã xả xuống Postgres)
    public void clearGameData(Integer matchId) {
        stringRedisTemplate.delete(GAME_BOARD_PREFIX + matchId);
        stringRedisTemplate.delete(GAME_MOVES_PREFIX + matchId);
    }
}