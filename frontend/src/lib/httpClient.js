// lib/httpClient.js
import axios from 'axios';
import { setInterceptors } from './config/interceptors';

// 인증이 불필요한 API용 axios 인스턴스 (토큰 없음)
const $httpBasic = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || process.env.API_URL,
});

// 인증이 필요한 API용 axios 인스턴스 (토큰 자동 추가)
const $httpAuth = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || process.env.API_URL,
});

// 토큰 가져오기 함수
const getToken = () => {
  if (typeof window !== 'undefined') {
    // TokenManager 사용 (AuthContext에서 관리)
    const tokenManager = window.__tokenManager;
    if (tokenManager) {
      return tokenManager.getAccessToken();
    }
    
    // fallback: sessionStorage에서 직접 가져오기
    return sessionStorage.getItem('accessToken');
  }
  return null;
};

// 토큰 갱신 진행 상태 관리
let isRefreshingToken = false;
let refreshSubscribers = [];

// 토큰 갱신 완료 후 대기 중인 요청들 처리
const onTokenRefreshed = (newToken) => {
  refreshSubscribers.forEach((callback) => callback(newToken));
  refreshSubscribers = [];
};

// 토큰 갱신 대기열에 추가
const addRefreshSubscriber = (callback) => {
  refreshSubscribers.push(callback);
};

// 인증이 필요한 API용 인터셉터 설정 (httpAuth만)
$httpAuth.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터 설정 (토큰 갱신 로직) - httpAuth만
$httpAuth.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      if (!isRefreshingToken) {
        isRefreshingToken = true;
        
        try {
          const tokenManager = window.__tokenManager;
          const refreshToken = tokenManager?.getRefreshToken();
          
          if (!refreshToken) {
            throw new Error('리프레시 토큰이 없습니다.');
          }
          
          // 리프레시 토큰으로 새 토큰 요청 (기본 http 인스턴스 사용)
          const refreshResponse = await $httpBasic.post('/api/v1/auth/refresh', {
            refresh_token: refreshToken
          });
          
          const newAuthData = refreshResponse.data;
          
          // 새 토큰 저장
          if (tokenManager && newAuthData.access_token) {
            tokenManager.setTokens(
              newAuthData.access_token,
              newAuthData.refresh_token,
              newAuthData.user_code,
              newAuthData.token_type
            );
          }
          
          isRefreshingToken = false;
          onTokenRefreshed(newAuthData.access_token);
          
          // 원래 요청 재시도
          originalRequest.headers.Authorization = `Bearer ${newAuthData.access_token}`;
          return $httpAuth(originalRequest);
        } catch (refreshError) {
          isRefreshingToken = false;
          
          // 토큰 갱신 실패 시 로그아웃 처리
          if (window.__tokenManager) {
            window.__tokenManager.clearTokens();
          }
          
          // 로그인 페이지로 리다이렉트 (회원가입 관련 페이지 제외)
          if (typeof window !== 'undefined') {
            const currentPath = window.location.pathname;
            console.log('[토큰 갱신 실패] 현재 페이지:', currentPath);
            
            // 로그인 페이지, 회원가입 관련 페이지에서는 리다이렉트하지 않음
            const excludePaths = ['/login', '/signup'];
            const shouldExclude = excludePaths.some(path => 
              currentPath === path || currentPath.startsWith(path + '/')
            );
            
            if (!shouldExclude) {
              console.log('[토큰 갱신 실패] 로그인 페이지로 리다이렉트');
              window.location.href = '/login';
            } else {
              console.log('[토큰 갱신 실패] 현재 페이지에서는 리다이렉트하지 않음');
            }
          }
          
          return Promise.reject(refreshError);
        }
      } else {
        // 토큰 갱신 진행 중일 때 대기
        return new Promise((resolve) => {
          addRefreshSubscriber((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            resolve($httpAuth(originalRequest));
          });
        });
      }
    }
    
    return Promise.reject(error);
  }
);

function execute(method, url, data, options = {}, axiosInstance = $httpBasic) {
  data = removeEmptyParams(data);
  return new Promise(function (resolve, reject) {
    let params = method === 'get' ? { params: data } : { data };
    axiosInstance({ method, url, ...params, ...options })
      .then(function (response) {
        if (hasInternalError(response) === false) {
          resolve(response);
          console.log('=====> Success');
        } else {
          reject(response);
          console.log('=====> Internal Error');
        }
      })
      .catch(function (err) {
        console.log('========================>end', err);
        if (axios.isCancel(err)) {
          console.log('=====> Request Canceled');
          console.log({ err });
        } else {
          console.log('=====> HTTP Error');
          doErrorHandler(err);
          reject(err);
        }
      });
  });
}

// 인증이 필요한 API 호출용 (토큰 자동 추가)
const httpAuth = {
  get: (url, params = null, options = {}) => {
    console.log('httpAuth get', url, params, options);
    setInterceptors($httpAuth);
    return execute('get', url, params, options, $httpAuth);
  },
  post: (url, data, options = {}) => {
    console.log('httpAuth post', url, data, options);
    setInterceptors($httpAuth);
    return execute('post', url, data, options, $httpAuth);
  },
  put: (url, data, options = {}) => {
    setInterceptors($httpAuth);
    return execute('put', url, data, options, $httpAuth);
  },
  patch: (url, data, options = {}) => {
    setInterceptors($httpAuth);
    return execute('patch', url, data, options, $httpAuth);
  },
  delete: (url, data, options = {}) => {
    setInterceptors($httpAuth);
    return execute('delete', url, data, options, $httpAuth);
  },
  
  // 파일 업로드용 메서드 (토큰 자동 추가)
  postFile: (url, data, options = {}) => {
    return new Promise(function (resolve, reject) {
      // 토큰 가져오기
      const token = getToken();
      
      // native fetch API 사용으로 axios 우회
      const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || '';
      const fullUrl = url.startsWith('http') ? url : `${baseURL}${url}`;
      
      const headers = {
        ...(token && { 'Authorization': `Bearer ${token}` }),
        // Content-Type 헤더를 설정하지 않음 - 브라우저가 자동으로 multipart/form-data 설정
        ...options.headers
      };
      
      console.log('🚀 Native fetch 사용:', fullUrl);
      console.log('📤 Headers:', headers);
      
      fetch(fullUrl, {
        method: 'POST',
        headers: headers,
        body: data, // FormData 그대로 전달
        ...options
      })
      .then(async function (response) {
        const responseData = await response.json().catch(() => ({}));
        
        if (response.ok) {
          const axiosLikeResponse = {
            data: responseData,
            status: response.status,
            statusText: response.statusText,
            headers: response.headers
          };
          resolve(axiosLikeResponse);
          console.log('=====> Success');
        } else {
          const axiosLikeError = {
            response: {
              data: responseData,
              status: response.status,
              statusText: response.statusText,
              headers: response.headers
            }
          };
          reject(axiosLikeError);
          console.log('=====> HTTP Error');
        }
      })
      .catch(function (err) {
        console.log('=====> Fetch Error:', err);
        reject(err);
      });
    });
  },

  putFile: (url, data, options = {}) => {
    return new Promise(function (resolve, reject) {
      // 토큰 가져오기
      const token = getToken();
      
      // native fetch API 사용으로 axios 우회
      const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || '';
      const fullUrl = url.startsWith('http') ? url : `${baseURL}${url}`;
      
      const headers = {
        ...(token && { 'Authorization': `Bearer ${token}` }),
        // Content-Type 헤더를 설정하지 않음 - 브라우저가 자동으로 multipart/form-data 설정
        ...options.headers
      };
      
      fetch(fullUrl, {
        method: 'PUT',
        headers: headers,
        body: data, // FormData 그대로 전달
        ...options
      })
      .then(async function (response) {
        const responseData = await response.json().catch(() => ({}));
        
        if (response.ok) {
          const axiosLikeResponse = {
            data: responseData,
            status: response.status,
            statusText: response.statusText,
            headers: response.headers
          };
          resolve(axiosLikeResponse);
          console.log('=====> Success');
        } else {
          const axiosLikeError = {
            response: {
              data: responseData,
              status: response.status,
              statusText: response.statusText,
              headers: response.headers
            }
          };
          reject(axiosLikeError);
          console.log('=====> HTTP Error');
        }
      })
      .catch(function (err) {
        console.log('=====> Fetch Error:', err);
        reject(err);
      });
    });
  },

  // 인증 토큰 수동 설정
  setAuth: (token) => {
    $httpAuth.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  },
  
  // 인증 토큰 제거
  clearAuth: () => {
    delete $httpAuth.defaults.headers.common['Authorization'];
  },

  // 병렬 요청 처리
  all: (...requests) => {
    return Promise.all(requests);
  },

  // Cancel Token 생성
  createCancelToken: () => {
    return axios.CancelToken.source();
  }
};

// 인증이 불필요한 일반 API 호출용 (토큰 없음)
const http = {
  get: (url, params = null, options = {}) => {
    console.log('http get', url, params, options);
    return execute('get', url, params, options, $httpBasic);
  },
  post: (url, data, options = {}) => {
    console.log('http post', url, data, options);
    return execute('post', url, data, options, $httpBasic);
  },
  put: (url, data, options = {}) => {
    return execute('put', url, data, options, $httpBasic);
  },
  patch: (url, data, options = {}) => {
    return execute('patch', url, data, options, $httpBasic);
  },
  delete: (url, data, options = {}) => {
    return execute('delete', url, data, options, $httpBasic);
  },
};

function removeEmptyParams(params) {
  if (params == null) {
    return null;
  }
  let data = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value !== null && value !== undefined) {
      data[key] = value;
    }
  }
  return data;
}

function hasInternalError(response) {
  let resCode = response.status;
  console.log('[hasInternalError] status: ', resCode, response);

  switch (resCode) {
    case 0:
    case 200:
      return false;
    case 2001:
      console.log('[response.data.resMsg]=', response.data?.resMsg);
      return true;
    case 2004:
    case 2005:
    case 2006:
    case 2007:
    case 2008:
    case 2018:
      console.log('[response.data.resMsg]=', response.data?.resMsg);
      return false;
    default:
      return true;
  }
}

function doErrorHandler(err) {
  console.log('HTTP Error:', err);

  if (!err) {
    console.log('[doErrorHandler] 서버에 알 수 없는 오류가 발생하였습니다.');
    return;
  }
//Test
  const status = err.response?.status || err.status;
  console.log('[doErrorHandler] status =', status);
  
  switch (status) {
    case 400:
      console.log('[doErrorHandler] 요청이 유효하지 않습니다.');
      break;
    case 401:
      console.log('[doErrorHandler] 인증정보가 유효하지 않습니다.');
      // 현재 페이지가 로그인 페이지나 회원가입 페이지가 아닌 경우에만 리다이렉트
      if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname;
        console.log('[doErrorHandler] 현재 페이지:', currentPath);
        
        // 로그인 페이지, 회원가입 관련 페이지에서는 리다이렉트하지 않음
        const excludePaths = ['/login', '/signup'];
        const shouldExclude = excludePaths.some(path => 
          currentPath === path || currentPath.startsWith(path + '/')
        );
        
        if (!shouldExclude) {
          console.log('[doErrorHandler] 로그인 페이지로 리다이렉트');
          window.location.href = '/login';
        } else {
          console.log('[doErrorHandler] 현재 페이지에서는 리다이렉트하지 않음');
        }
      }
      break;
    case 403:
      console.log('[doErrorHandler] 권한이 없습니다. 관리자에게 문의 바랍니다.');
      break;
    case 404:
      const baseURL = err.config?.baseURL || '';
      const url = err.config?.url || '';
      console.log(`요청이 올바르지 않습니다. (${baseURL}${url})`);
      break;
    case 500:
      console.log('[doErrorHandler] 처리 중 오류가 발생하였습니다.');
      console.error(err.response?.data || 'SERVER ERROR!');
      break;
    case 900:
      console.log('[doErrorHandler] 스크립트 오류가 발생하였습니다.');
      break;
    default:
      console.log('[doErrorHandler] 서버에 알 수 없는 오류가 발생하였습니다.');
      break;
  }
}

export { http, httpAuth };

// default export 추가 (일반적으로 http를 기본으로 사용)
export default http;