// lib/httpClient.js
import axios from 'axios';
import { setInterceptors } from './config/interceptors';

// Next.js에서 환경변수 사용
const $axios = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || process.env.API_URL,
});

// 토큰 가져오기 함수
const getToken = () => {
  if (typeof window !== 'undefined') {
    // 새로운 TokenManager 사용 (AuthContext에서 관리)
    // 메모리 우선, 없으면 sessionStorage에서 가져오기
    const memoryToken = window.__tokenManager?.getAccessToken?.();
    if (memoryToken) return memoryToken;
    
    // fallback: sessionStorage에서 직접 가져오기
    return sessionStorage.getItem('accessToken');
  }
  return null;
};

function execute(method, url, data, options = {}) {
  data = removeEmptyParams(data);
  return new Promise(function (resolve, reject) {
    let params = method === 'get' ? { params: data } : { data };
    $axios({ method, url, ...params, ...options })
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
          reject(err); // Next.js에서는 명시적으로 reject 해주는 것이 좋습니다
        }
      });
  });
}

// 인증이 필요한 API 호출용
const httpAuth = {
  get: (url, params = null, options = {}) => {
    console.log('get', typeof $axios, url, params, options);
    const token = getToken();
    if (token) {
      $axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setInterceptors($axios);
    return execute('get', url, params, options);
  },
  post: (url, data, options = {}) => {
    console.log('post', url, data, options);
    const token = getToken();
    if (token) {
      $axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setInterceptors($axios);
    return execute('post', url, data, options);
  },
  put: (url, data, options = {}) => {
    const token = getToken();
    if (token) {
      $axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setInterceptors($axios);
    return execute('put', url, data, options);
  },
  patch: (url, data, options = {}) => {
    const token = getToken();
    if (token) {
      $axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setInterceptors($axios);
    return execute('patch', url, data, options);
  },
  delete: (url, data, options = {}) => {
    const token = getToken();
    if (token) {
      $axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setInterceptors($axios);
    return execute('delete', url, data, options);
  },
  
  // 파일 업로드용 메서드 (필요시 주석 해제)
  postFile: (url, data, options = {}) => {
    const token = getToken();
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      ...options
    };
    setInterceptors($axios);
    return execute('post', url, data, config);
  },

  putFile: (url, data, options = {}) => {
    const token = getToken();
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      ...options
    };
    setInterceptors($axios);
    return execute('put', url, data, config);
  },

  // 인증 토큰 설정 (TokenManager와 동기화)
  setAuth: (token) => {
    $axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  },
  
  // 인증 토큰 제거
  clearAuth: () => {
    delete $axios.defaults.headers.common['Authorization'];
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

// 인증이 불필요한 일반 API 호출용
const http = {
  get: (url, params = null, options = {}) => {
    return execute('get', url, params, options);
  },
  post: (url, data, options = {}) => {
    return execute('post', url, data, options);
  },
  put: (url, data, options = {}) => {
    return execute('put', url, data, options);
  },
  patch: (url, data, options = {}) => {
    return execute('patch', url, data, options);
  },
  delete: (url, data, options = {}) => {
    return execute('delete', url, data, options);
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
      // Next.js에서 로그인 페이지로 리다이렉트
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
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