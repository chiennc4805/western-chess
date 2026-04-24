package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "match_invitations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MatchInvitation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "match_invitation_id")
    private Integer matchInvitationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id")
    private User sender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "receiver_id")
    private User receiver;

    @Column(length = 20)
    private String status;

    // Chú ý: SQL của bạn đang cấu hình trường này là INTEGER
    @Column(name = "sent_at")
    private Long sentAt;

    @Column(name = "responded_at")
    private LocalDateTime respondedAt;

    @Column(name = "expired_at")
    private LocalDateTime expiredAt;
}
