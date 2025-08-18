// lib/httpClient.js
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 환경변수 설정 (React Native용)
const API_URL = 'https://omc249k.com'; // 개발용 로컬 서버

// 인증이 불필요한 API용 axios 인스턴스 (토큰 없음)
const $httpBasic = axios.create({
  baseURL: API_URL,
});

// 인증이 필요한 API용 axios 인스턴스 (토큰 자동 추가)
const $httpAuth = axios.create({
  baseURL: API_URL,
});

// 토큰 가져오기 함수 (AsyncStorage 사용)
const getToken = async () => {
  try {
    return await AsyncStorage.getItem('accessToken');
  } catch (error) {
    console.error('토큰 가져오기 실패:', error);
    return null;
  }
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

// AuthContext의 logout 함수를 참조하기 위한 변수
let authContextLogout = null;

// AuthContext의 logout 함수 등록
export const setAuthContextLogout = (logoutFunction) => {
  authContextLogout = logoutFunction;
};

// 토큰 저장 함수
const saveTokens = async (authData) => {
  try {
    const promises = [];
    
    if (authData.access_token) {
      promises.push(AsyncStorage.setItem('accessToken', authData.access_token));
    }
    if (authData.refresh_token) {
      promises.push(AsyncStorage.setItem('refreshToken', authData.refresh_token));
    }
    if (authData.user_code) {
      promises.push(AsyncStorage.setItem('userCode', authData.user_code));
    }
    if (authData.token_type) {
      promises.push(AsyncStorage.setItem('tokenType', authData.token_type));
    }
    
    await Promise.all(promises);
    console.log('✅ 토큰 저장 완료');
  } catch (error) {
    console.error('❌ 토큰 저장 실패:', error);
  }
};

// 토큰 삭제 함수
const clearTokens = async () => {
  try {
    await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userCode', 'tokenType']);
    console.log('✅ 토큰 삭제 완료');
  } catch (error) {
    console.error('❌ 토큰 삭제 실패:', error);
  }
};

// 인증이 필요한 API용 인터셉터 설정 (httpAuth만)
$httpAuth.interceptors.request.use(
  async (config) => {
    const token = await getToken();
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
    
    // 401 에러이고 아직 재시도하지 않은 요청인 경우
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      console.log('🔄 토큰 만료 감지, 토큰 갱신 시작...');
      
      if (!isRefreshingToken) {
        isRefreshingToken = true;
        
        try {
          const refreshToken = await AsyncStorage.getItem('refreshToken');
          
          if (!refreshToken) {
            console.log('❌ 리프레시 토큰이 없습니다.');
            throw new Error('리프레시 토큰이 없습니다.');
          }
          
          console.log('🚀 리프레시 토큰으로 새 토큰 요청 중...');
          
          // 리프레시 토큰으로 새 토큰 요청 (기본 http 인스턴스 사용)
          const refreshResponse = await $httpBasic.post('/api/v1/auth/refresh', {
            refresh_token: refreshToken
          });
          
          const newAuthData = refreshResponse.data;
          console.log('✅ 새 토큰 발급 성공:', {
            hasAccessToken: !!newAuthData.access_token,
            hasRefreshToken: !!newAuthData.refresh_token,
            userCode: newAuthData.user_code
          });
          
          // 새 토큰 저장
          await saveTokens(newAuthData);
          
          isRefreshingToken = false;
          onTokenRefreshed(newAuthData.access_token);
          
          // 원래 요청 재시도
          originalRequest.headers.Authorization = `Bearer ${newAuthData.access_token}`;
          console.log('🔄 원본 요청 재시도:', originalRequest.url);
          
          return $httpAuth(originalRequest);
        } catch (refreshError) {
          isRefreshingToken = false;
          
          console.log('❌ 토큰 갱신 실패:', refreshError.response?.status, refreshError.message);
          
          // 토큰 갱신 실패 시 로그아웃 처리
          await clearTokens();
          
          // AuthContext의 logout 함수가 등록되어 있으면 호출
          if (authContextLogout) {
            console.log('🚪 AuthContext를 통한 로그아웃 실행');
            try {
              await authContextLogout();
            } catch (logoutError) {
              console.error('❌ AuthContext 로그아웃 실패:', logoutError);
            }
          } else {
            console.log('⚠️ AuthContext logout 함수가 등록되지 않음');
          }
          
          // 새로운 에러 객체를 생성하여 토큰 만료 정보 포함
          const tokenExpiredError = new Error('토큰이 만료되어 로그인이 필요합니다.');
          tokenExpiredError.response = {
            status: 401,
            data: { message: '토큰이 만료되어 로그인이 필요합니다.' }
          };
          
          return Promise.reject(tokenExpiredError);
        }
      } else {
        // 토큰 갱신 진행 중일 때 대기
        console.log('⏳ 토큰 갱신 진행 중... 대기열에 추가');
        
        return new Promise((resolve, reject) => {
          addRefreshSubscriber((newToken) => {
            if (newToken) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              resolve($httpAuth(originalRequest));
            } else {
              reject(new Error('토큰 갱신 실패'));
            }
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
    return execute('get', url, params, options, $httpAuth);
  },
  post: (url, data, options = {}) => {
    console.log('httpAuth post', url, data, options);
    return execute('post', url, data, options, $httpAuth);
  },
  put: (url, data, options = {}) => {
    return execute('put', url, data, options, $httpAuth);
  },
  patch: (url, data, options = {}) => {
    return execute('patch', url, data, options, $httpAuth);
  },
  delete: (url, data, options = {}) => {
    return execute('delete', url, data, options, $httpAuth);
  },
  
  // 파일 업로드용 메서드 (토큰 자동 추가)
  postFile: async (url, data, options = {}) => {
    try {
      // Content-Type을 설정하지 않음 - React Native가 자동으로 boundary 설정
      // 토큰은 인터셉터에서 자동으로 추가됨
      console.log('📤 postFile 호출:', url);
      
      const response = await $httpAuth.post(url, data, {
        ...options,
        // headers에서 Content-Type 제거 - 자동 설정되도록 함
        headers: {
          ...options.headers
          // Authorization은 인터셉터에서 자동 추가됨
        }
      });
      
      return response;
    } catch (error) {
      console.log('=====> File Upload Error:', error);
      throw error;
    }
  },

  putFile: async (url, data, options = {}) => {
    try {
      // Content-Type을 설정하지 않음 - React Native가 자동으로 boundary 설정
      // 토큰은 인터셉터에서 자동으로 추가됨
      console.log('📤 putFile 호출:', url);
      
      const response = await $httpAuth.put(url, data, {
        ...options,
        // headers에서 Content-Type 제거 - 자동 설정되도록 함
        headers: {
          ...options.headers
          // Authorization은 인터셉터에서 자동 추가됨
        }
      });
      
      return response;
    } catch (error) {
      console.log('=====> File Upload Error:', error);
      throw error;
    }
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

  const status = err.response?.status || err.status;
  console.log('[doErrorHandler] status =', status);
  
  switch (status) {
    case 400:
      console.log('[doErrorHandler] 요청이 유효하지 않습니다.');
      break;
    case 401:
      console.log('[doErrorHandler] 인증정보가 유효하지 않습니다.');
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