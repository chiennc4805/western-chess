import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/api.services';
import { message } from 'antd'; 

const Register = () => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ username: '', password: '', confirmPassword: '' });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (formData.password !== formData.confirmPassword) {
            message.error('Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            await registerUser(formData.username, formData.password);
            message.success('Registration successful. Please login.');
            navigate('/login');
        } catch (e) { 
            message.error('Registration failed or username already exists'); 
        } finally { 
            setLoading(false); 
        }
    };

    return (
        <div className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 80px)' }}>
            <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                <div className="text-center mb-4">
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Create an Account</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Join the Western Chess platform</p>
                </div>
                
                <form onSubmit={handleSubmit} className="flex-col">
                    <div className="input-group">
                        <label className="input-label" htmlFor="username">Username</label>
                        <input 
                            id="username"
                            name="username"
                            type="text" 
                            className="input-field" 
                            placeholder="Choose a username" 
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
                            placeholder="Create a password" 
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label" htmlFor="confirmPassword">Confirm Password</label>
                        <input 
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password" 
                            className="input-field" 
                            placeholder="Confirm your password" 
                            value={formData.confirmPassword}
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
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </form>

                <div className="text-center" style={{ marginTop: '1.5rem', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Already have an account? </span>
                    <Link to="/login" style={{ fontWeight: 500 }}>Login here</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;