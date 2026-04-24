import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import GameRoom from './pages/GameRoom';
import { isLoggedIn } from './services/common.function';
import './App.css';

const PrivateRoute = ({ children }) => {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
};

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    navigate('/login');
  };

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="brand">
            <span style={{ fontSize: '1.5rem' }}>♞</span>
            Western Chess
          </Link>
          <div className="nav-links">
            {loggedIn ? (
              <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary">Login</Link>
                <Link to="/register" className="btn btn-primary">Register</Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
          <Route path="/game/:matchId" element={<PrivateRoute><GameRoom /></PrivateRoute>} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;