import { http } from '@/lib/httpClient';
import { getFCMToken } from '@/lib/firebase';

// 디바이스 정보 생성 함수
const getDeviceInfo = () => {
  if (typeof window !== 'undefined') {
    const userAgent = navigator.userAgent;
    const platform = navigator.platform;
    
    // OS 타입 감지
    let osType = 'web';
    if (userAgent.includes('Android')) osType = 'android';
    else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) osType = 'ios';
    else if (userAgent.includes('Windows')) osType = 'windows';
    else if (userAgent.includes('Mac')) osType = 'macos';
    else if (userAgent.includes('Linux')) osType = 'linux';
    
    return {
      osType,
      deviceInfo: `${platform} - ${userAgent.split('(')[1]?.split(')')[0] || 'Unknown Browser'}`,
      appVersion: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'
    };
  }
  return {
    osType: 'web',
    deviceInfo: 'Unknown Device',
    appVersion: '1.0.0'
  };
};

// 고유 디바이스 ID 생성 함수
const generateDeviceId = () => {
  if (typeof window !== 'undefined') {
    // 기존 디바이스 ID가 있으면 재사용
    let deviceId = localStorage.getItem('device_id');
    if (deviceId) {
      return deviceId;
    }
    
    // 새 디바이스 ID 생성 (브라우저 정보 기반)
    const userAgent = navigator.userAgent;
    const screenInfo = `${screen.width}x${screen.height}`;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const timestamp = Date.now();
    
    // 간단한 해시 생성
    const rawString = `${userAgent}-${screenInfo}-${timezone}-${timestamp}`;
    const hash = btoa(rawString).replace(/[+/=]/g, '').substring(0, 16);
    deviceId = `web_${hash}`;
    
    // 로컬 스토리지에 저장
    localStorage.setItem('device_id', deviceId);
    return deviceId;
  }
  return `web_${Date.now()}`;
};

/**
 * 디바이스 등록 API 호출 함수
 * POST /api/v1/user-devices/register
 * @param {Object} options - 등록 옵션
 * @param {string} [options.fcmToken] - FCM 토큰 (자동 가져오기 시도)
 * @param {string} [options.deviceId] - 디바이스 ID (자동 생성)
 * @returns {Promise<Object>} API 응답 데이터
 */
export const registerDevice = async (options = {}) => {
  try {
    console.log('🔔 디바이스 등록 API 호출 시작');
    
    const { osType, appVersion } = getDeviceInfo();
    
    // FCM 토큰 가져오기 (firebase.ts 사용)
    let fcmToken = options.fcmToken;
    if (!fcmToken) {
      try {
        console.log('🔑 FCM 토큰 가져오기 시도...');
        fcmToken = await getFCMToken();
        if (fcmToken) {
          console.log('✅ FCM 토큰 획득 성공');
        } else {
          console.warn('⚠️ FCM 토큰 획득 실패, 빈 토큰으로 진행');
          fcmToken = '';
        }
      } catch (error) {
        console.warn('⚠️ FCM 토큰 가져오기 실패:', error);
        fcmToken = '';
      }
    }
    
    // 디바이스 ID 생성
    const deviceId = options.deviceId || generateDeviceId();
    
    // API 요청 데이터 구성
    const requestData = {
      device_id: deviceId,
      fcm_token: fcmToken,
      os_type: osType,
      app_version: appVersion
    };
    
    console.log('🔔 디바이스 등록 전송 데이터:', {
      device_id: deviceId,
      fcm_token: fcmToken ? `${fcmToken.substring(0, 20)}...` : 'empty',
      os_type: osType,
      app_version: appVersion
    });
    
    // 인증이 필요한 API이므로 httpAuth 사용
    const { httpAuth } = await import('@/lib/httpClient');
    const response = await httpAuth.post('/api/v1/user-devices/register', requestData);
    
    console.log('✅ 디바이스 등록 API 응답:', response);
    
    // FCM 토큰을 TokenManager에 저장
    if (fcmToken && typeof window !== 'undefined' && window.__tokenManager) {
      window.__tokenManager.setFCMToken(fcmToken);
      
      // 서버에서 반환한 디바이스 ID가 있으면 저장
      if (response.data?.device_id) {
        window.__tokenManager.setFCMDeviceId(response.data.device_id);
      }
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ 디바이스 등록 API 오류:', error);
    console.error('❌ 오류 응답:', error.response?.data);
    console.error('❌ 오류 상태:', error.response?.status);
    
    if (error.response) {
      const errorMessage = error.response.data?.message || 
                          error.response.data?.error || 
                          '디바이스 등록에 실패했습니다.';
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error('서버에 연결할 수 없습니다. 네트워크를 확인해주세요.');
    } else {
      throw new Error(`디바이스 등록 오류: ${error.message}`);
    }
  }
};

/**
 * 로그인 API 호출 함수
 * POST /api/v1/auth/login
 * @param {Object} loginData - 로그인 데이터
 * @param {string} loginData.id - 사용자 아이디
 * @param {string} loginData.password - 사용자 비밀번호
 * @param {string} [loginData.device_info] - 디바이스 정보 (선택적)
 * @returns {Promise<Object>} API 응답 데이터
 */
export const login = async (loginData) => {
  try {
    console.log('🚀 로그인 API 호출 시작');
    
    const deviceData = getDeviceInfo();
    
    // API 요청 데이터 구성 (서버 예상 필드명에 맞춤)
    const requestData = {
      user_id: loginData.id,
      password: loginData.password,
      device_info: loginData.device_info || deviceData.deviceInfo
    };
    
    console.log('🚀 전송할 데이터:', { user_id: loginData.id, password: '***', device_info: requestData.device_info }); // 비밀번호는 로그에서 숨김
    
    const response = await http.post('/api/v1/auth/login', requestData);
    
    console.log('✅ 로그인 API 응답:', response);
    console.log('✅ 응답 데이터:', response.data);
    
    return response.data;
  } catch (error) {
    console.error('❌ 로그인 API 오류:', error);
    console.error('❌ 오류 응답:', error.response?.data);
    console.error('❌ 오류 상태:', error.response?.status);
    
    // 에러 정보를 더 자세히 로깅
    if (error.response) {
      // 서버가 응답을 반환한 경우
      const errorMessage = error.response.data?.message || 
                          error.response.data?.error || 
                          error.response.statusText || 
                          '로그인에 실패했습니다.';
      throw new Error(errorMessage);
    } else if (error.request) {
      // 요청이 전송되었지만 응답을 받지 못한 경우
      throw new Error('서버에 연결할 수 없습니다. 네트워크를 확인해주세요.');
    } else {
      // 요청 설정 중에 오류가 발생한 경우
      throw new Error(`요청 오류: ${error.message}`);
    }
  }
};

/**
 * 소셜 로그인 API 호출 함수 (필요시 사용)
 * POST /api/v1/auth/social/login
 * @param {string} provider - 소셜 로그인 제공자 (google, kakao, apple, naver)
 * @param {string} token - 소셜 로그인 토큰
 * @returns {Promise<Object>} API 응답 데이터
 */
export const socialLogin = async (provider, token) => {
  try {
    console.log(`🚀 ${provider} 소셜 로그인 API 호출 시작`);
    
    const response = await http.post('/api/v1/auth/social/login', {
      provider,
      token
    });
    
    console.log(`✅ ${provider} 소셜 로그인 API 응답:`, response);
    
    return response.data;
  } catch (error) {
    console.error(`❌ ${provider} 소셜 로그인 API 오류:`, error);
    throw error;
  }
};

/**
 * 비밀번호 재설정 요청 API 호출 함수
 * POST /api/v1/auth/password/reset-request
 * @param {string} id - 사용자 아이디
 * @returns {Promise<Object>} API 응답 데이터
 */
export const requestPasswordReset = async (id) => {
  try {
    console.log('🚀 비밀번호 재설정 요청 API 호출 시작');
    console.log('🚀 전송할 데이터:', { id });
    
    const response = await http.post('/api/v1/auth/password/reset-request', { id });
    
    console.log('✅ 비밀번호 재설정 요청 API 응답:', response);
    
    return response.data;
  } catch (error) {
    console.error('❌ 비밀번호 재설정 요청 API 오류:', error);
    
    if (error.response) {
      const errorMessage = error.response.data?.message || 
                          error.response.data?.error || 
                          '비밀번호 재설정 요청에 실패했습니다.';
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error('서버에 연결할 수 없습니다. 네트워크를 확인해주세요.');
    } else {
      throw new Error(`요청 오류: ${error.message}`);
    }
  }
};

/**
 * 로그아웃 API 호출 함수
 * POST /api/v1/auth/logout
 * @param {string} refreshToken - 리프레시 토큰
 * @returns {Promise<Object>} API 응답 데이터
 */
export const logout = async (refreshToken) => {
  try {
    console.log('🚀 로그아웃 API 호출 시작');
    console.log('🚀 전송할 데이터:', { refresh_token: refreshToken ? '***' : 'undefined' });
    
    // httpAuth를 사용하여 인증이 필요한 API 호출
    const { httpAuth } = await import('@/lib/httpClient');
    
    const requestData = {
      refresh_token: refreshToken
    };
    
    const response = await httpAuth.post('/api/v1/auth/logout', requestData);
    
    console.log('✅ 로그아웃 API 응답:', response);
    
    return response.data;
  } catch (error) {
    console.error('❌ 로그아웃 API 오류:', error);
    console.error('❌ 오류 응답:', error.response?.data);
    console.error('❌ 오류 상태:', error.response?.status);
    
    // 로그아웃의 경우 에러가 발생해도 로컬에서는 로그아웃 처리
    console.warn('⚠️ 로그아웃 API 오류가 발생했지만 로컬 로그아웃을 진행합니다.');
    
    return { success: true, message: '로그아웃되었습니다.' };
  }
}; 