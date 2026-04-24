package com.example.demo.config;

import com.example.demo.service.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Mở cổng cho ReactJS kết nối (VD: ws://localhost:8080/ws-chess)
        registry.addEndpoint("/ws-chess")
                .setAllowedOriginPatterns("*") // Cho phép gọi từ port 3000 của React
                .withSockJS(); // Fallback nếu trình duyệt cũ không hỗ trợ WebSocket chuẩn
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Tiền tố cho các kênh nhận tin nhắn từ Server về Client (Ví dụ:
        // /topic/match/15)
        registry.enableSimpleBroker("/topic", "/queue", "/user");

        // Tiền tố cho các kênh Client gửi lên Server (Ví dụ: /app/move)
        registry.setApplicationDestinationPrefixes("/app");

        // Cấu hình để Spring biết cách gửi tin nhắn riêng cho từng User
        registry.setUserDestinationPrefix("/user");
    }

    // --- BÁC BẢO VỆ CỦA WEBSOCKET ---
    // Vì WebSocket không đi qua các Filter HTTP thông thường, ta phải chặn ở đây để
    // đọc JWT
    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

                // Khi người chơi gửi lệnh CONNECT lên WebSocket
                if (StompCommand.CONNECT.equals(accessor.getCommand())) {
                    // Lấy token từ header (ReactJS phải nhét token vào đây khi connect)
                    String authHeader = accessor.getFirstNativeHeader("Authorization");
                    if (authHeader != null && authHeader.startsWith("Bearer ")) {
                        String token = authHeader.substring(7);
                        String username = jwtService.extractUsername(token);

                        if (username != null) {
                            UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                            if (jwtService.isTokenValid(token, userDetails)) {
                                // Xác thực thành công -> Gắn thẻ User vào phiên WebSocket này
                                UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                                        userDetails, null, userDetails.getAuthorities());
                                SecurityContextHolder.getContext().setAuthentication(auth);
                                accessor.setUser(auth);
                            }
                        }
                    }
                }
                return message;
            }
        });
    }
}