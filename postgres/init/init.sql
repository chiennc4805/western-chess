-- 1. Table: users (Số nhiều, snake_case)
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    player_name VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL
);

-- 2. Table: friend_requests
CREATE TABLE friend_requests (
    friend_request_id SERIAL PRIMARY KEY,
    sender_id INTEGER REFERENCES users(user_id),
    receiver_id INTEGER REFERENCES users(user_id),
    status VARCHAR(20),
    sent_at TIMESTAMP,           -- Đổi SendAt -> sent_at
    responded_at TIMESTAMP       -- Đổi RespondAt -> responded_at
);

-- 3. Table: friendships
CREATE TABLE friendships (
    friendship_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id),
    friend_id INTEGER REFERENCES users(user_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- Đổi CreateAt -> created_at
);

-- 4. Table: auth_tokens
CREATE TABLE auth_tokens (
    id BIGSERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id),
    access_token VARCHAR(512),
    refresh_token VARCHAR(512),
    expires_at TIMESTAMP,        -- Đã có sẵn _at, chuyển sang snake_case
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Table: matches
CREATE TABLE matches (
    match_id SERIAL PRIMARY KEY,
    white_player_id INTEGER REFERENCES users(user_id),
    black_player_id INTEGER REFERENCES users(user_id),
    mode VARCHAR(20),
    status VARCHAR(20),
    result VARCHAR(20),
    started_at TIMESTAMP,        -- Đổi StartTime -> started_at
    ended_at TIMESTAMP,          -- Đổi EndTime -> ended_at
    final_fen VARCHAR(100)
);

-- 6. Table: match_invitations
CREATE TABLE match_invitations (
    match_invitation_id SERIAL PRIMARY KEY,
    sender_id INTEGER REFERENCES users(user_id),
    receiver_id INTEGER REFERENCES users(user_id),
    status VARCHAR(20),
    sent_at INTEGER,             -- Đổi SendAt -> sent_at
    responded_at TIMESTAMP,      -- Đổi RespondAt -> responded_at
    expired_at TIMESTAMP         -- Đổi ExpiredAt -> expired_at
);

-- 7. Table: moves
CREATE TABLE moves (
    move_id SERIAL PRIMARY KEY,
    match_id INTEGER REFERENCES matches(match_id), -- Thêm foreign key liên kết với matches
    move_number INTEGER,
    piece_color VARCHAR(10),
    notation VARCHAR(10),
    from_square VARCHAR(5),
    to_square VARCHAR(5),
    fen VARCHAR(100),
    move_type VARCHAR(20),
    moved_at INTEGER             -- Đổi MoveAt -> moved_at
);

-- 8. Table: boards
CREATE TABLE boards (
    board_id SERIAL PRIMARY KEY,
    match_id INTEGER REFERENCES matches(match_id),
    current_fen VARCHAR(100),
    current_turn VARCHAR(10),
    is_checkmate BOOLEAN,        -- Giữ nguyên tiền tố is_
    is_stalemate BOOLEAN,
    is_check BOOLEAN,
    half_move_clock INTEGER,
    full_move_number INTEGER
);