import React, { useState, useEffect } from 'react';
import { Button, Card, Typography, Spin, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const { Title } = Typography;

const Matchmaking = () => {
    const [isSearching, setIsSearching] = useState(false);
    const navigate = useNavigate();

    const startSearch = async () => {
        setIsSearching(true);
        pollMatchmaking();
    };

    const pollMatchmaking = async () => {
        try {
            const response = await api.post('/match/start');

            if (response.status === 200) {
                // Kịch bản A: Tìm thấy trận! Response trả về MatchId
                const matchId = response.data;
                message.success("Đã tìm thấy đối thủ!");
                setIsSearching(false);
                navigate(`/game/${matchId}`); // Chuyển trang sang bàn cờ
            } else if (response.status === 202) {
                // Kịch bản B: Đang chờ. Backend báo 202 Accepted.
                // Gọi lại API này sau 2 giây
                setTimeout(pollMatchmaking, 2000);
            }
        } catch (error) {
            message.error("Có lỗi xảy ra khi tìm trận.");
            setIsSearching(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>
            <Card style={{ width: 400, textAlign: 'center' }}>
                <Title level={3}>Cờ Vua Online</Title>
                {!isSearching ? (
                    <Button type="primary" size="large" onClick={startSearch} block>
                        Tìm Trận Ngay
                    </Button>
                ) : (
                    <div>
                        <Spin size="large" />
                        <p style={{ marginTop: 15 }}>Đang tìm kiếm đối thủ xứng tầm...</p>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default Matchmaking;