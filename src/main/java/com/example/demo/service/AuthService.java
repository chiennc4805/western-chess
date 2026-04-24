package com.example.demo.service;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.entity.AuthToken;
import com.example.demo.entity.User;
import com.example.demo.repository.AuthTokenRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;

import java.time.LocalDateTime;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthTokenRepository authTokenRepository;

    public User registerUser(RegisterRequest request) {
        // 1. Kiểm tra trùng lặp
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Lỗi: Username đã tồn tại!");
        }

        // 2. Tạo đối tượng User mới (Mật khẩu phải được băm)
        User newUser = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword())) // Băm mật khẩu
                .build();

        // 3. Lưu vào Database
        return userRepository.save(newUser);
    }

    public AuthResponse loginUser(LoginRequest request) {
        // 1. Tìm user trong DB
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Tài khoản không tồn tại!"));

        // 2. So sánh mật khẩu
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Sai mật khẩu!");
        }

        // 3. Sinh Token
        String token = jwtService.generateToken(user.getUsername());

        // 4. LƯU TOKEN XUỐNG DATABASE
        AuthToken authToken = AuthToken.builder()
                .user(user)
                .accessToken(token)
                // Set thời gian hết hạn trùng với cấu hình trong JwtService (Ví dụ: 24 giờ)
                .expiresAt(LocalDateTime.now().plusHours(24))
                .build();

        authTokenRepository.save(authToken);

        // 5. Trả về kết quả
        return new AuthResponse(token, user.getUsername());
    }
}