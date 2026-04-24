// Ví dụ một hàm tiện ích chung
export const isLoggedIn = () => {
    return !!localStorage.getItem('accessToken');
};