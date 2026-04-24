import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Chess } from 'chess.js';
import { Client } from '@stomp/stompjs';
import { getGameState } from '../services/api.services';
import { message } from 'antd';

// ========== CHESS PIECE IMAGES (cburnett set via Wikimedia - public domain) ==========
const PIECE_CDN = 'https://upload.wikimedia.org/wikipedia/commons';
const getPieceSrc = (pieceKey) => {
    const map = {
        wK: `${PIECE_CDN}/4/42/Chess_klt45.svg`,
        wQ: `${PIECE_CDN}/1/15/Chess_qlt45.svg`,
        wR: `${PIECE_CDN}/7/72/Chess_rlt45.svg`,
        wB: `${PIECE_CDN}/b/b1/Chess_blt45.svg`,
        wN: `${PIECE_CDN}/7/70/Chess_nlt45.svg`,
        wP: `${PIECE_CDN}/4/45/Chess_plt45.svg`,
        bK: `${PIECE_CDN}/f/f0/Chess_kdt45.svg`,
        bQ: `${PIECE_CDN}/4/47/Chess_qdt45.svg`,
        bR: `${PIECE_CDN}/f/ff/Chess_rdt45.svg`,
        bB: `${PIECE_CDN}/9/98/Chess_bdt45.svg`,
        bN: `${PIECE_CDN}/e/ef/Chess_ndt45.svg`,
        bP: `${PIECE_CDN}/c/c7/Chess_pdt45.svg`,
    };
    return map[pieceKey] || '';
};

// ========== PURE CSS CHESSBOARD COMPONENT ==========
const ChessSquare = ({ square, piece, isLight, isSelected, isLegalTarget, isLastMove, isCheck, onClick }) => {
    const lightColor = '#ebecd0';
    const darkColor = '#779556';
    const selectedColor = 'rgba(255, 255, 0, 0.5)';
    const lastMoveColor = 'rgba(255, 255, 0, 0.3)';
    const checkColor = 'rgba(255, 0, 0, 0.5)';

    let bgColor = isLight ? lightColor : darkColor;
    if (isSelected) bgColor = selectedColor;
    else if (isLastMove) bgColor = lastMoveColor;
    if (isCheck) bgColor = checkColor;

    return (
        <div
            onClick={() => onClick(square)}
            style={{
                width: '12.5%',
                paddingTop: '12.5%',
                position: 'relative',
                backgroundColor: bgColor,
                cursor: 'pointer',
                userSelect: 'none',
            }}
        >
            {/* Legal move dot */}
            {isLegalTarget && (
                <div style={{
                    position: 'absolute',
                    top: '50%', left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: piece ? '85%' : '30%',
                    height: piece ? '85%' : '30%',
                    borderRadius: '50%',
                    background: piece
                        ? 'radial-gradient(circle, transparent 60%, rgba(0,0,0,0.15) 60%)'
                        : 'radial-gradient(circle, rgba(0,0,0,0.18) 100%, transparent 100%)',
                    zIndex: 1,
                }} />
            )}
            {/* Piece */}
            {piece && (
                <img
                    src={getPieceSrc(piece)}
                    alt={piece}
                    draggable={false}
                    style={{
                        position: 'absolute',
                        top: '5%', left: '5%',
                        width: '90%', height: '90%',
                        objectFit: 'contain',
                        zIndex: 2,
                        pointerEvents: 'none',
                        filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.3))',
                    }}
                />
            )}
        </div>
    );
};

const PureChessboard = ({ fen, orientation, selectedSquare, legalMoves, lastMove, checkSquare, onSquareClick }) => {
    const chess = new Chess(fen);
    const rows = orientation === 'white' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
    const cols = orientation === 'white' ? ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] : ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'];

    return (
        <div style={{
            display: 'flex', flexWrap: 'wrap',
            width: '100%', maxWidth: '500px',
            border: '2px solid #4a3728',
            borderRadius: '4px',
            overflow: 'hidden',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            aspectRatio: '1 / 1',
        }}>
            {rows.map(rank =>
                cols.map(file => {
                    const sq = `${file}${rank}`;
                    const p = chess.get(sq);
                    const piece = p ? `${p.color}${p.type.toUpperCase()}` : null;
                    const fileIdx = file.charCodeAt(0) - 97; // 0-7
                    const isLight = (fileIdx + rank) % 2 === 0;

                    return (
                        <ChessSquare
                            key={sq}
                            square={sq}
                            piece={piece}
                            isLight={isLight}
                            isSelected={selectedSquare === sq}
                            isLegalTarget={legalMoves.includes(sq)}
                            isLastMove={lastMove.includes(sq)}
                            isCheck={checkSquare === sq}
                            onClick={onSquareClick}
                        />
                    );
                })
            )}
        </div>
    );
};

// ========== PROMOTION DIALOG ==========
const PromotionDialog = ({ color, onSelect }) => {
    const pieces = ['q', 'r', 'b', 'n'];
    const labels = { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' };
    const prefix = color === 'white' ? 'w' : 'b';

    return (
        <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'white', borderRadius: '12px',
            padding: '1.5rem', boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
            zIndex: 100, textAlign: 'center',
        }}>
            <p style={{ fontWeight: 600, marginBottom: '1rem', color: '#0f172a' }}>Promote Pawn</p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
                {pieces.map(p => (
                    <button key={p} onClick={() => onSelect(p)} style={{
                        padding: '0.5rem', width: '60px', height: '60px',
                        border: '1px solid #e2e8f0', borderRadius: '8px',
                        background: '#f8fafc', cursor: 'pointer',
                        transition: 'all 0.15s',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                        onMouseEnter={e => e.currentTarget.style.background = '#eff6ff'}
                        onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'}
                        title={labels[p]}
                    >
                        <img src={getPieceSrc(`${prefix}${p.toUpperCase()}`)} alt={p} style={{ width: 40, height: 40 }} />
                    </button>
                ))}
            </div>
        </div>
    );
};


// ========== MAIN GAME ROOM ==========
const GameRoom = () => {
    const { matchId } = useParams();
    const navigate = useNavigate();

    // Game logic ref (mutable, won't cause re-renders)
    const gameRef = useRef(new Chess());

    // Reactive state
    const [fen, setFen] = useState('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    const [gameStatus, setGameStatus] = useState('waiting'); // waiting | playing | finished
    const [playerColor, setPlayerColor] = useState('white');
    const [opponentName, setOpponentName] = useState('Opponent');
    const username = localStorage.getItem('username') || 'Player';

    // Interaction state
    const [selectedSquare, setSelectedSquare] = useState(null);
    const [legalMoves, setLegalMoves] = useState([]);
    const [lastMove, setLastMove] = useState([]);
    const [moveHistory, setMoveHistory] = useState([]);

    // Promotion state
    const [pendingPromotion, setPendingPromotion] = useState(null); // { from, to }

    const [drawOffer, setDrawOffer] = useState(false);

    // Timer state (seconds)
    const [playerTime, setPlayerTime] = useState(600);
    const [opponentTime, setOpponentTime] = useState(600);

    // WebSocket
    const stompClient = useRef(null);

    // Derived
    const isPlayerTurn = useCallback(() => {
        const g = gameRef.current;
        return (g.turn() === 'w' && playerColor === 'white') || (g.turn() === 'b' && playerColor === 'black');
    }, [playerColor]);

    const checkSquare = (() => {
        const g = gameRef.current;
        if (g.isCheck()) {
            // find king position of the side in check
            const turn = g.turn(); // side to move is in check
            const board = g.board();
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    const p = board[r][c];
                    if (p && p.type === 'k' && p.color === turn) {
                        const file = String.fromCharCode(97 + c);
                        const rank = 8 - r;
                        return `${file}${rank}`;
                    }
                }
            }
        }
        return null;
    })();

    // ============ 1. INIT: Fetch game state + connect WebSocket ============
    useEffect(() => {
        let client = null;

        const init = async () => {
            try {
                const res = await getGameState(matchId);
                const { white, black, fen: serverFen } = res.data;

                const g = new Chess(serverFen || undefined);
                gameRef.current = g;
                setFen(g.fen());

                if (username === white) {
                    setPlayerColor('white');
                    setOpponentName(black);
                } else if (username === black) {
                    setPlayerColor('black');
                    setOpponentName(white);
                } else {
                    message.error('Bạn không thuộc về trận đấu này!');
                    navigate('/');
                    return;
                }

                setGameStatus('playing');
                console.log('✅ Game initialized. You are', username === white ? 'White' : 'Black');

                // WebSocket
                const token = localStorage.getItem('accessToken');
                client = new Client({
                    brokerURL: 'ws://localhost:8080/ws-chess/websocket',
                    connectHeaders: { Authorization: `Bearer ${token}` },
                    onConnect: () => {
                        console.log('🌐 STOMP connected for match:', matchId);
                        // client.subscribe(`/topic/match/${matchId}`, (msg) => {
                        //     const incoming = JSON.parse(msg.body);
                        //     console.log('📥 Opponent move:', incoming);

                        //     const g = gameRef.current;
                        //     try {
                        //         const move = g.move({
                        //             from: incoming.from,
                        //             to: incoming.to,
                        //             promotion: incoming.promotion || 'q',
                        //         });
                        //         if (move) {
                        //             setFen(g.fen());
                        //             setLastMove([incoming.from, incoming.to]);
                        //             setMoveHistory(prev => [...prev, move.san]);
                        //             setSelectedSquare(null);
                        //             setLegalMoves([]);

                        //             if (g.isGameOver()) {
                        //                 setGameStatus('finished');
                        //                 if (g.isCheckmate()) message.info('Chiếu bí!');
                        //                 else message.info('Hòa!');
                        //             }
                        //         }
                        //     } catch (err) {
                        //         console.error('Failed to apply opponent move', err);
                        //     }
                        // });
                        client.subscribe(`/topic/match/${matchId}`, (msg) => {
                            const data = JSON.parse(msg.body);
                            console.log("📩 Tin nhắn mới:", data);

                            // 1. XỬ LÝ LỆNH HỆ THỐNG (Đầu hàng, Xin hòa, Hết giờ)
                            if (data.type === 'SYSTEM') {
                                const { command, sender } = data;

                                if (command === 'RESIGN') {
                                    setGameStatus('finished');
                                    if (sender !== username) message.success('Đối thủ đã đầu hàng! Bạn thắng.');
                                }
                                else if (command === 'DRAW_OFFER') {
                                    if (sender !== username) setDrawOffer(true); // Hiện popup cho người nhận
                                }
                                else if (command === 'DRAW_ACCEPT') {
                                    setGameStatus('finished');
                                    message.info('Ván cờ Hòa do hai bên đồng ý.');
                                }
                                else if (command === 'DRAW_REJECT') {
                                    if (sender !== username) message.warning('Đối thủ từ chối lời mời hòa.');
                                }
                                return; // Thoát hàm, không xử lý như nước đi
                            }

                            // 2. XỬ LÝ NƯỚC ĐI BÌNH THƯỜNG (Nếu type không phải SYSTEM)
                            handleIncomingMove(data);
                        });
                    },
                    onStompError: (frame) => {
                        console.error('STOMP error:', frame.headers['message']);
                    },
                });

                client.activate();
                stompClient.current = client;

            } catch (error) {
                console.error('Init error:', error);
                message.error('Không thể tải dữ liệu trận đấu!');
                navigate('/');
            }
        };

        init();

        return () => {
            if (client) client.deactivate();
        };
    }, [matchId, navigate, username]);

    // ============ 2. TIMER ============
    useEffect(() => {
        if (gameStatus !== 'playing') return;

        const timer = setInterval(() => {
            if (isPlayerTurn()) {
                setPlayerTime(prev => {
                    if (prev <= 1) {
                        setGameStatus('finished');
                        message.error('Hết giờ! Bạn thua.');
                        return 0;
                    }
                    return prev - 1;
                });
            } else {
                setOpponentTime(prev => {
                    if (prev <= 1) {
                        setGameStatus('finished');
                        message.success('Đối thủ hết giờ! Bạn thắng.');
                        return 0;
                    }
                    return prev - 1;
                });
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [gameStatus, isPlayerTurn]);

    const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

    const handleIncomingMove = useCallback((incomingMove) => {
        if (!incomingMove || !incomingMove.from) return;

        const g = gameRef.current;
        try {
            const move = g.move({
                from: incomingMove.from,
                to: incomingMove.to,
                promotion: incomingMove.promotion || 'q',
            });

            if (move) {
                // Cập nhật lại giao diện bàn cờ
                setFen(g.fen());
                setLastMove([incomingMove.from, incomingMove.to]);
                setMoveHistory(prev => [...prev, move.san]);
                setSelectedSquare(null);
                setLegalMoves([]);

                // Kiểm tra xem đối thủ đi xong mình có bị chiếu bí không
                if (g.isGameOver()) {
                    setGameStatus('finished');
                    if (g.isCheckmate()) {
                        message.error('Chiếu bí! Bạn đã thua.');
                    } else {
                        message.info('Ván cờ kết thúc với kết quả Hòa!');
                    }
                }
            }
        } catch (err) {
            console.error('Lỗi khi đồng bộ nước đi từ server:', err);
        }
    }, []);

    // ============ 3. MAKE A MOVE (core logic) ============
    const makeMove = useCallback((from, to, promotion = 'q') => {
        const g = gameRef.current;
        try {
            const move = g.move({ from, to, promotion });
            if (!move) return false;

            // Update UI
            setFen(g.fen());
            setSelectedSquare(null);
            setLegalMoves([]);
            setLastMove([from, to]);
            setMoveHistory(prev => [...prev, move.san]);

            // Send to server → must match ChessMoveMessage DTO fields exactly
            if (stompClient.current?.connected) {
                let customMoveType = 'n'; // Mặc định là nước đi thường (normal)
                if (move.captured) customMoveType = 'c'; // Có ăn quân (capture)
                else if (move.promotion) customMoveType = 'p'; // Phong cấp (promotion)
                else if (move.san.includes('O-O')) customMoveType = 'k';

                stompClient.current.publish({
                    destination: '/app/game.move',
                    body: JSON.stringify({
                        matchId: parseInt(matchId),
                        from, to, promotion,
                        fen: g.fen(),
                        pieceColor: move.color,
                        notation: move.san,
                        moveType: customMoveType,
                        moveAt: new Date().toISOString(), // matches ChessMoveMessage.moveAt (LocalDateTime)
                    }),
                });
            }

            // Check game over
            if (g.isGameOver()) {
                setGameStatus('finished');
                let endStatus = 'DRAW'; // Mặc định là hòa

                if (g.isCheckmate()) {
                    message.success('Chiếu bí! Bạn thắng!');
                    endStatus = 'CHECKMATE';
                } else {
                    message.info('Ván cờ Hòa!');
                }

                // BẮN TÍN HIỆU KẾT THÚC LÊN BACKEND
                if (stompClient.current?.connected) {
                    stompClient.current.publish({
                        destination: `/app/game.end/${matchId}`,
                        body: endStatus // Truyền trạng thái (CHECKMATE hoặc DRAW)
                    });
                }
            }

            return true;
        } catch (e) {
            console.log('Invalid move:', e.message);
            return false;
        }
    }, [matchId]);

    // ============ 4. SQUARE CLICK HANDLER ============
    const handleSquareClick = useCallback((square) => {
        if (gameStatus !== 'playing') return;
        if (!isPlayerTurn()) {
            if (!selectedSquare) message.warning('Chưa tới lượt của bạn!');
            return;
        }

        const g = gameRef.current;
        const piece = g.get(square);

        // Case 1: No piece selected yet → select own piece
        if (!selectedSquare) {
            if (piece && piece.color === playerColor[0]) {
                setSelectedSquare(square);
                const moves = g.moves({ square, verbose: true });
                setLegalMoves(moves.map(m => m.to));
            }
            return;
        }

        // Case 2: Clicking the same square → deselect
        if (selectedSquare === square) {
            setSelectedSquare(null);
            setLegalMoves([]);
            return;
        }

        // Case 3: Clicking another own piece → switch selection
        if (piece && piece.color === playerColor[0]) {
            setSelectedSquare(square);
            const moves = g.moves({ square, verbose: true });
            setLegalMoves(moves.map(m => m.to));
            return;
        }

        // Case 4: Clicking a legal target → make move
        if (legalMoves.includes(square)) {
            // Check for pawn promotion
            const movingPiece = g.get(selectedSquare);
            const isPromotion = movingPiece?.type === 'p' &&
                ((movingPiece.color === 'w' && square[1] === '8') ||
                    (movingPiece.color === 'b' && square[1] === '1'));

            if (isPromotion) {
                setPendingPromotion({ from: selectedSquare, to: square });
                return;
            }

            makeMove(selectedSquare, square);
            return;
        }

        // Case 5: Clicking illegal square → deselect
        setSelectedSquare(null);
        setLegalMoves([]);
    }, [gameStatus, isPlayerTurn, selectedSquare, legalMoves, playerColor, makeMove]);

    const handleProposeDraw = () => {
        if (stompClient.current?.connected) {
            stompClient.current.publish({
                destination: `/app/game.draw-offer/${matchId}`,
                body: JSON.stringify({ sender: username }) // Bắn tên mình lên
            });
            message.info('Đang chờ đối thủ phản hồi lời mời hòa...');
        }
    };

    // Khi đối thủ mời, bạn bấm "Đồng ý"
    const acceptDraw = () => {
        setDrawOffer(false);
        setGameStatus('finished');
        if (stompClient.current?.connected) {
            stompClient.current.publish({
                destination: `/app/game.end/${matchId}`,
                body: JSON.stringify({ reason: "DRAW_ACCEPT", sender: username })
            });
        }
    };

    // Khi đối thủ mời, bạn bấm "Từ chối"
    const rejectDraw = () => {
        setDrawOffer(false);
        // Gửi trả lại 1 thông báo hệ thống là TỪ CHỐI
        if (stompClient.current?.connected) {
            stompClient.current.publish({
                destination: `/app/game.end/${matchId}`, // Dùng tạm kênh end hoặc tạo kênh riêng đều được
                body: JSON.stringify({ reason: "DRAW_REJECT", sender: username })
            });
        }
    };

    const handlePromotion = useCallback((piece) => {
        if (pendingPromotion) {
            makeMove(pendingPromotion.from, pendingPromotion.to, piece);
            setPendingPromotion(null);
        }
    }, [pendingPromotion, makeMove]);

    const handleResign = () => {
        setGameStatus('finished');
        if (stompClient.current?.connected) {
            stompClient.current.publish({
                destination: `/app/game.end/${matchId}`,
                body: JSON.stringify({ reason: "RESIGN", sender: username })
            });
        }
        navigate('/');
    };

    const statusText = () => {
        if (gameStatus === 'waiting') return 'Đang thiết lập bàn cờ...';
        if (gameStatus === 'finished') return 'Trận đấu kết thúc';
        return isPlayerTurn() ? 'Lượt của bạn' : 'Lượt của đối thủ';
    };

    const opponentColor = playerColor === 'white' ? 'Black' : 'White';

    // ============ 6. RENDER ============
    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <div className="card" style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>

                {/* === LEFT: BOARD AREA === */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

                    {/* Opponent Info Bar */}
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', padding: '0.5rem 1rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '32px', height: '32px', background: '#e2e8f0', color: '#000', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                {opponentName.charAt(0).toUpperCase()}
                            </div>
                            <span style={{ fontWeight: 600 }}>{opponentName} ({opponentColor})</span>
                        </div>
                        <div style={{
                            background: !isPlayerTurn() ? '#fef3c7' : '#e2e8f0',
                            color: '#000', padding: '0.25rem 0.75rem', borderRadius: '6px',
                            fontSize: '1.25rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums',
                        }}>
                            {formatTime(opponentTime)}
                        </div>
                    </div>

                    {/* Board */}
                    <div style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
                        {gameStatus === 'waiting' && (
                            <div style={{
                                position: 'absolute', inset: 0,
                                background: 'rgba(255,255,255,0.85)', zIndex: 50,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexDirection: 'column', borderRadius: '4px',
                            }}>
                                <div style={{
                                    width: '40px', height: '40px',
                                    border: '3px solid #e2e8f0', borderTopColor: '#2563eb',
                                    borderRadius: '50%', animation: 'spin 1s linear infinite',
                                }} />
                                <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                                <p style={{ marginTop: '1rem', fontWeight: 600, color: '#0f172a' }}>Đang tải trận đấu...</p>
                            </div>
                        )}

                        {pendingPromotion && (
                            <PromotionDialog color={playerColor} onSelect={handlePromotion} />
                        )}

                        <PureChessboard
                            fen={fen}
                            orientation={playerColor}
                            selectedSquare={selectedSquare}
                            legalMoves={legalMoves}
                            lastMove={lastMove}
                            checkSquare={checkSquare}
                            onSquareClick={handleSquareClick}
                        />
                    </div>

                    {/* Player Info Bar */}
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', marginTop: '1rem', padding: '0.5rem 1rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '32px', height: '32px', background: 'var(--accent-primary)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                {username.charAt(0).toUpperCase()}
                            </div>
                            <span style={{ fontWeight: 600 }}>{username} (You - {playerColor})</span>
                        </div>
                        <div style={{
                            background: isPlayerTurn() ? '#fef3c7' : '#e2e8f0',
                            color: '#000', padding: '0.25rem 0.75rem', borderRadius: '6px',
                            fontSize: '1.25rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums',
                        }}>
                            {formatTime(playerTime)}
                        </div>
                    </div>
                </div>

                {/* === RIGHT: GAME INFO PANEL === */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                        Match Details
                    </h3>

                    {/* Status Banner */}
                    <div style={{
                        textAlign: 'center', padding: '0.75rem',
                        background: gameStatus === 'playing' ? (isPlayerTurn() ? '#eff6ff' : '#f1f5f9') : (gameStatus === 'finished' ? '#fef2f2' : '#f1f5f9'),
                        borderRadius: 'var(--radius-md)',
                        color: gameStatus === 'playing' ? (isPlayerTurn() ? '#2563eb' : '#64748b') : (gameStatus === 'finished' ? '#ef4444' : '#64748b'),
                        fontWeight: 600, marginBottom: '1rem',
                    }}>
                        {statusText()}
                    </div>

                    {/* Move History */}
                    <div style={{ flex: 1, background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', padding: '1rem', overflowY: 'auto', maxHeight: '350px' }}>
                        <h4 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Moves History</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: '2px', fontSize: '0.8rem' }}>
                            {moveHistory.reduce((result, value, index, array) => {
                                if (index % 2 === 0) result.push(array.slice(index, index + 2));
                                return result;
                            }, []).map((pair, i) => (
                                <React.Fragment key={i}>
                                    <div style={{ padding: '4px 6px', color: '#94a3b8', fontWeight: 500 }}>{i + 1}.</div>
                                    <div style={{ background: '#fff', padding: '4px 8px', textAlign: 'center', border: '1px solid var(--border-color)', borderRadius: '3px', color: '#0f172a', fontWeight: 500 }}>{pair[0]}</div>
                                    {pair[1]
                                        ? <div style={{ background: '#fff', padding: '4px 8px', textAlign: 'center', border: '1px solid var(--border-color)', borderRadius: '3px', color: '#0f172a', fontWeight: 500 }}>{pair[1]}</div>
                                        : <div />
                                    }
                                </React.Fragment>
                            ))}
                        </div>
                        {moveHistory.length === 0 && (
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textAlign: 'center', marginTop: '2rem' }}>
                                Chưa có nước đi nào.
                            </p>
                        )}
                    </div>

                    {drawOffer && (
                        <div style={{
                            padding: '1rem', marginTop: '1rem',
                            background: '#fffbeb', border: '1px solid #f59e0b',
                            borderRadius: '8px', textAlign: 'center'
                        }}>
                            <p style={{ fontWeight: 600, color: '#b45309', marginBottom: '10px' }}>
                                Đối thủ muốn xin hòa!
                            </p>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button className="btn btn-primary" style={{ flex: 1, padding: '0.5rem' }} onClick={acceptDraw}>Đồng ý</button>
                                <button className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem' }} onClick={rejectDraw}>Từ chối</button>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons (Cũ của bạn, đã thêm onClick cho nút Hòa) */}
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                        <button
                            className="btn btn-secondary"
                            style={{ flex: 1 }}
                            onClick={handleProposeDraw}
                            disabled={gameStatus !== 'playing'}
                        >
                            Xin hòa
                        </button>
                        <button
                            className="btn"
                            style={{ flex: 1, backgroundColor: 'var(--error-color)', color: 'white', opacity: gameStatus !== 'playing' ? 0.5 : 1 }}
                            onClick={handleResign}
                            disabled={gameStatus !== 'playing'}
                        >
                            Đầu hàng
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GameRoom;