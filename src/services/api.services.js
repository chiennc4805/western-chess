import axios from './axios.customize';

// --- AUTH API ---
const registerUser = (username, password) => {
    return axios.post('/auth/register', { username, password });
};

const loginUser = (username, password) => {
    return axios.post('/auth/login', { username, password });
};

const getUserProfile = () => {
    return axios.get('/user/profile');
};

// --- MATCH API ---
const startMatchmaking = () => {
    return axios.post('/match/start');
};

const cancelMatchmaking = () => {
    return axios.post('/match/cancel');
};

// --- GAME API ---
const getGameState = (matchId) => {
    return axios.get(`/game/${matchId}/state`);
};

export {
    registerUser,
    loginUser,
    getUserProfile,
    startMatchmaking,
    cancelMatchmaking,
    getGameState
};