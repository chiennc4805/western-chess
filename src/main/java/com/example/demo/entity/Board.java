package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "boards")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Board {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "board_id")
    private Integer boardId;

    // Bảng trạng thái thường map 1-1 với trận đấu
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id")
    private Match match;

    @Column(name = "current_fen", length = 100)
    private String currentFen;

    @Column(name = "current_turn", length = 10)
    private String currentTurn;

    @Column(name = "is_checkmate")
    private Boolean isCheckmate;

    @Column(name = "is_stalemate")
    private Boolean isStalemate;

    @Column(name = "is_check")
    private Boolean isCheck;

    @Column(name = "half_move_clock")
    private Integer halfMoveClock;

    @Column(name = "full_move_number")
    private Integer fullMoveNumber;
}
