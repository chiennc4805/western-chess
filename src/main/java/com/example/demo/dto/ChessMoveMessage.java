package com.example.demo.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class ChessMoveMessage {
    private Integer matchId; // ID trận đấu (kiểu số nguyên như bạn muốn)
    private String from; // Ô bắt đầu (vd: "e2")
    private String to; // Ô đích (vd: "e4")
    private String fen; // Chuỗi FEN cấu hình bàn cờ SAU KHI đi nước này
    private String promotion;// Ký tự phong cấp (q, r, b, n) nếu có

    private String pieceColor; // VD: "w" (Trắng) hoặc "b" (Đen)
    private String notation; // Ký hiệu nước đi (SAN). VD: "Nf3", "O-O", "exd5"
    private String moveType; // Loại nước đi. VD: "n" (thường), "c" (ăn quân), "e" (bắt tốt qua đường)
    private LocalDateTime moveAt;
}