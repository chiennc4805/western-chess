package com.example.demo.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "moves")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Move {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "move_id")
    private Integer moveId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id")
    private Match match;

    @Column(name = "move_number")
    private Integer moveNumber;

    @Column(name = "piece_color", length = 10)
    private String pieceColor;

    @Column(length = 10)
    private String notation;

    @Column(name = "from_square", length = 5)
    private String fromSquare;

    @Column(name = "to_square", length = 5)
    private String toSquare;

    @Column(length = 100)
    private String fen;

    @Column(name = "move_type", length = 20)
    private String moveType;

    @Column(name = "moved_at")
    private LocalDateTime movedAt;
}
