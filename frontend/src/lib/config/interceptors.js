// lib/config/interceptors.js

export function setInterceptors(axiosInstance) {
    // Request Interceptor
    axiosInstance.interceptors.request.use(
      (config) => {
        // 토큰이 있으면 헤더에 추가
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('token') || sessionStorage.getItem('token');
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
        
        // 서버 사이드에서는 쿠키에서 토큰 가져오기 (필요시)
        // if (typeof window === 'undefined') {
        //   // 서버사이드에서 쿠키 처리 로직
        // }
        
        console.log('Request Config:', config);
        return config;
      },
      (error) => {
        console.error('Request Error:', error);
        return Promise.reject(error);
      }
    );
  
    // Response Interceptor
    axiosInstance.interceptors.response.use(
      (response) => {
        console.log('Response:', response);
        return response;
      },
      (error) => {
        console.error('Response Error:', error);
        
        // 401 에러시 자동 로그아웃 처리
        if (error.response?.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');
            window.location.href = '/login';
          }
        }
        
        return Promise.reject(error);
      }
    );
  }