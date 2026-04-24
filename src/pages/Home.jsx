import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { startMatchmaking, cancelMatchmaking } from '../services/api.services';

const Home = () => {
    const [isSearching, setIsSearching] = useState(false);
    const navigate = useNavigate();
    const username = localStorage.getItem('username') || 'Player';

    const handleFindMatch = async () => {
        setIsSearching(true);
        // Start polling logic
        const poll = async () => {
            try {
                const res = await startMatchmaking();
                if (res.status === 200 && res.data) {
                    navigate(`/game/${res.data}`);
                } else {
                    if (isSearching) setTimeout(poll, 2000);
                }
            } catch (e) { 
                // Ignore timeout or wait
                if (isSearching) setTimeout(poll, 2000);
            }
        };
        poll();
    };

    const handleCancelSearch = async () => {
        setIsSearching(false);
        try {
            await cancelMatchmaking();
        } catch (e) {
            console.error('Failed to cancel matchmaking', e);
        }
    };

    return (
        <div className="container">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '2rem', marginTop: '2rem' }}>
                {/* Sidebar */}
                <div className="card text-center" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '400px' }}>
                    <div 
                        style={{ 
                            width: '80px', height: '80px', borderRadius: '50%', 
                            background: 'var(--accent-light)', color: 'var(--accent-primary)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '2rem', margin: '0 auto 1rem', fontWeight: 'bold'
                        }}
                    >
                        {username.charAt(0).toUpperCase()}
                    </div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>{username}</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Rank: Grandmaster</p>
                    
                    <div style={{ marginTop: 'auto' }}>
                        <div style={{ background: 'var(--bg-primary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                            <p style={{ fontWeight: 500, marginBottom: '0.5rem' }}>Stats</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Wins</span>
                                <span style={{ fontWeight: 600, color: 'var(--success-color)' }}>124</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Losses</span>
                                <span style={{ fontWeight: 600, color: 'var(--error-color)' }}>89</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="card flex items-center justify-center">
                    {!isSearching ? (
                        <div className="text-center" style={{ padding: '3rem' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>♟️</div>
                            <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '2rem', color: 'var(--text-primary)' }}>Ready to Play?</h2>
                            <button 
                                className="btn btn-primary" 
                                style={{ fontSize: '1.25rem', padding: '1rem 3rem', borderRadius: 'var(--radius-xl)' }}
                                onClick={handleFindMatch}
                            >
                                Find Match Now
                            </button>
                        </div>
                    ) : (
                        <div className="text-center" style={{ padding: '3rem' }}>
                            <div className="spinner" style={{ 
                                width: '60px', height: '60px', border: '4px solid var(--accent-light)',
                                borderTop: '4px solid var(--accent-primary)', borderRadius: '50%',
                                margin: '0 auto 2rem', animation: 'spin 1s linear infinite'
                            }} />
                            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '2rem', color: 'var(--text-primary)' }}>Searching for opponent...</h2>
                            <button 
                                className="btn btn-secondary" 
                                style={{ color: 'var(--error-color)', borderColor: 'var(--error-color)' }}
                                onClick={handleCancelSearch}
                            >
                                Cancel Search
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Home;