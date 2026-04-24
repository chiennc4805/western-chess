import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/api.services';
import { message } from 'antd'; // Keeping antd message for easy toast notifications

const Login = () => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ username: '', password: '' });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await loginUser(formData.username, formData.password);
            localStorage.setItem('accessToken', res.data?.token || res.data); // Adjust depending on actual API response
            localStorage.setItem('username', formData.username);
            message.success('Login successful');
            window.location.href = '/'; // Full reload to ensure state resets correctly with auth
        } catch (e) { 
            message.error('Incorrect username or password'); 
        } finally { 
            setLoading(false); 
        }
    };

    return (
        <div className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 80px)' }}>
            <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                <div className="text-center mb-4">
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Welcome Back</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Login to your account to play</p>
                </div>
                
                <form onSubmit={handleSubmit} className="flex-col">
                    <div className="input-group">
                        <label className="input-label" htmlFor="username">Username</label>
                        <input 
                            id="username"
                            name="username"
                            type="text" 
                            className="input-field" 
                            placeholder="Enter your username" 
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    
                    <div className="input-group">
                        <label className="input-label" htmlFor="password">Password</label>
                        <input 
                            id="password"
                            name="password"
                            type="password" 
                            className="input-field" 
                            placeholder="Enter your password" 
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className="btn btn-primary" 
                        style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }} 
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div className="text-center" style={{ marginTop: '1.5rem', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Don't have an account? </span>
                    <Link to="/register" style={{ fontWeight: 500 }}>Register now</Link>
                </div>
            </div>
        </div>
    );
};

export default Login;