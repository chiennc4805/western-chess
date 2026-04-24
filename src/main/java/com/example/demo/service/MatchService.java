package com.example.demo.service;

import com.example.demo.entity.Match;
import com.example.demo.entity.User;
import com.example.demo.repository.MatchRepository;
import com.example.demo.repository.RedisGameRepository;
import com.example.demo.repository.RedisMatchRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.security.core.parameters.P;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatchService {

    private final RedisMatchRepository redisMatchRepository;
    private final RedisGameRepository redisGameRepository;
    private final UserService userService;
    private final MatchRepository matchRepository;

    public Match create(Match match) {
        return matchRepository.save(match);
    }

    public Integer startMatchmaking(String username) {
        log.info("User [{}] đang tìm trận...", username);

        // 1. Chạy Lua Script cực nhanh (0.1ms)
        String result = redisMatchRepository.executeMatchScript(username);

        if ("WAITING".equals(result)) {
            // Kịch bản A: Hàng đợi trống. Mình là người đến trước.
            // Phải đứng đây chờ người đến sau tạo phòng rồi gửi mã về qua BRPOP
            log.info("User [{}] đang ở trong Global Queue. Chờ đợi đối thủ...", username);
            String matchIdStr = redisMatchRepository.popFromPersonalQueue(username);
            Integer matchId = matchIdStr != null ? Integer.valueOf(matchIdStr) : null;

            if (matchId != null) {
                redisMatchRepository.clearPersonalQueue(username);
            }
            return matchId;

        } else {
            // Kịch bản B: Có người đợi sẵn. Mình là người đến sau.
            // Biến result lúc này chính là TÊN CỦA ĐỐI THỦ
            String opponent = result;

            boolean isWhite = new Random().nextBoolean();
            User findPlayer = this.userService.getUserByUsername(opponent);
            User matchPlayer = this.userService.getUserByUsername(username);

            Match newMatch = new Match();
            if (isWhite) {
                newMatch.setBlackPlayer(matchPlayer);
                newMatch.setWhitePlayer(findPlayer);
            } else {
                newMatch.setBlackPlayer(findPlayer);
                newMatch.setWhitePlayer(matchPlayer);
            }
            newMatch.setMode("PVP");
            newMatch.setStatus("IN_PROGRESS");
            newMatch.setStartedAt(LocalDateTime.now());

            Match createdMatch = this.create(newMatch);

            log.info("🎉 User [{}] đã bắt được [{}]", username, opponent);

            // TODO: Lưu khởi tạo trạng thái ván cờ vào Redis Hash tại đây
            redisGameRepository.initGame(createdMatch.getMatchId(), createdMatch.getWhitePlayer().getUsername(),
                    createdMatch.getBlackPlayer().getUsername());

            // Bắn GameID vào Personal Queue của người đến trước để đánh thức họ dậy!
            redisMatchRepository.pushToPersonalQueue(opponent, createdMatch.getMatchId());

            // Bản thân mình thì trả về GameID luôn, không cần chờ
            return createdMatch.getMatchId();
        }
    }
}