package com.example.demo.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Repository;

import java.util.Collections;
import java.util.concurrent.TimeUnit;

@Repository
@RequiredArgsConstructor
public class RedisMatchRepository {

    // Giữ lại cái này để sau này lưu thông tin GameState/Board (vì nó cần JSON)
    private final RedisTemplate<String, Object> redisTemplate;

    // THÊM CÁI NÀY: Dùng chuyên cho hàng đợi ghép trận (Chuỗi thuần túy)
    private final StringRedisTemplate stringRedisTemplate;

    private static final String GLOBAL_QUEUE = "chess:match:global";
    private static final String PLAYER_QUEUE_PREFIX = "chess:player:queue:";

    private static final String MATCH_SCRIPT = "local opponent = redis.call('RPOP', KEYS[1])\n" +
            "if opponent then\n" +
            "    if opponent == ARGV[1] then\n" +
            "        redis.call('LPUSH', KEYS[1], ARGV[1])\n" +
            "        return 'WAITING'\n" +
            "    end\n" +
            "    return opponent\n" +
            "else\n" +
            "    redis.call('LPUSH', KEYS[1], ARGV[1])\n" +
            "    return 'WAITING'\n" +
            "end";

    // Thực thi Lua Script cực kỳ sạch sẽ
    public String executeMatchScript(String username) {
        DefaultRedisScript<String> script = new DefaultRedisScript<>(MATCH_SCRIPT, String.class);
        // Dùng stringRedisTemplate thì không cần set Serializer thủ công nữa!
        return stringRedisTemplate.execute(script, Collections.singletonList(GLOBAL_QUEUE), username);
    }

    public void pushToPersonalQueue(String username, Integer matchId) {
        stringRedisTemplate.opsForList().rightPush(PLAYER_QUEUE_PREFIX + username, "" + matchId);
    }

    public String popFromPersonalQueue(String username) {
        return stringRedisTemplate.opsForList().leftPop(PLAYER_QUEUE_PREFIX + username, 30, TimeUnit.SECONDS);
    }

    public void clearPersonalQueue(String username) {
        stringRedisTemplate.delete(PLAYER_QUEUE_PREFIX + username);
    }
}