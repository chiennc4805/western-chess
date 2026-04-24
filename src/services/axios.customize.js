import axios from 'axios';

const instance = axios.create({
    baseURL: 'http://localhost:8080/api', // Khai báo trực tiếp URL backend tại đây
});

// Interceptor cho Request (Trước khi gửi đi)
instance.interceptors.request.use(function (config) {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, function (error) {
    return Promise.reject(error);
});

// Interceptor cho Response (Sau khi nhận về)
instance.interceptors.response.use(function (response) {
    return response;
}, function (error) {
    // Xử lý lỗi 401 Unauthorized -> Đuổi về trang Login
    if (error.response && error.response.status === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('username');
        window.location.href = '/login';
    }
    return Promise.reject(error);
});

export default instance;