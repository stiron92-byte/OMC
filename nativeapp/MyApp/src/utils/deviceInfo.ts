// src/utils/deviceInfo.ts
import DeviceInfo from 'react-native-device-info';
import { Platform } from 'react-native';

/**
 * 실제 디바이스 정보를 가져와서 문자열로 반환하는 함수
 * 예: "iPhone 15 Pro, iOS 17.2.1, App 1.0.0"
 */
export const getDeviceInfo = async (): Promise<string> => {
  try {
    console.log('📱 ===== 디바이스 정보 수집 시작 =====');
    
    // 병렬로 모든 디바이스 정보 가져오기
    const [
      deviceModel,
      systemVersion,
      appVersion,
      buildNumber,
      deviceId,
      manufacturer
    ] = await Promise.all([
      DeviceInfo.getModel(),
      DeviceInfo.getSystemVersion(),
      DeviceInfo.getVersion(),
      DeviceInfo.getBuildNumber(),
      DeviceInfo.getUniqueId(),
      DeviceInfo.getManufacturer()
    ]);

    console.log('📱 수집된 원본 디바이스 정보:', {
      deviceModel,
      systemVersion,
      appVersion,
      buildNumber,
      deviceId: deviceId.substring(0, 8) + '...', // 보안을 위해 일부만 로그
      manufacturer,
      platform: Platform.OS
    });

    // 플랫폼별 정보 구성
    const platformName = Platform.OS === 'ios' ? 'iOS' : 'Android';
    
    // 기본 디바이스 정보 문자열 구성
    let deviceInfoString = `${deviceModel}, ${platformName} ${systemVersion}`;
    
    // 앱 버전 정보 추가
    if (appVersion) {
      deviceInfoString += `, App ${appVersion}`;
      
      // 빌드 번호가 있고 버전과 다르면 추가
      if (buildNumber && buildNumber !== appVersion) {
        deviceInfoString += ` (${buildNumber})`;
      }
    }

    console.log('📱 최종 구성된 디바이스 정보 문자열:', deviceInfoString);
    console.log('📱 ===== 디바이스 정보 수집 완료 =====');

    return deviceInfoString;

  } catch (error) {
    console.error('❌ 디바이스 정보 수집 실패:', error);
    
    // 오류 발생 시 기본 정보 반환
    const fallbackInfo = Platform.OS === 'ios' 
      ? 'iOS Device' 
      : 'Android Device';
    
    console.warn('⚠️ 폴백 디바이스 정보 사용:', fallbackInfo);
    return fallbackInfo;
  }
};

/**
 * 간단한 디바이스 정보만 동기적으로 가져오는 함수
 * DeviceInfo의 비동기 메서드를 사용할 수 없는 경우 대안
 */
export const getBasicDeviceInfo = (): string => {
  try {
    const platformName = Platform.OS === 'ios' ? 'iOS' : 'Android';
    const platformVersion = Platform.Version;
    
    return `${platformName} ${platformVersion}`;
  } catch (error) {
    console.error('❌ 기본 디바이스 정보 수집 실패:', error);
    return 'Unknown Device';
  }
};

/**
 * 디바이스 고유 ID 가져오기 (로그인 시 디바이스 식별용)
 */
export const getDeviceId = async (): Promise<string> => {
  try {
    const deviceId = await DeviceInfo.getUniqueId();
    console.log('📱 디바이스 ID 수집 완료:', deviceId.substring(0, 8) + '...');
    return deviceId;
  } catch (error) {
    console.error('❌ 디바이스 ID 수집 실패:', error);
    return 'unknown-device';
  }
};

/**
 * 로그인용 디바이스 정보 (상세 정보 포함)
 * 서버에서 디바이스 관리 및 보안 목적으로 사용
 */
export const getLoginDeviceInfo = async (): Promise<{
  device_info: string;
  device_id: string;
  platform: string;
  platform_version: string;
  app_version: string;
}> => {
  try {
    const [
      deviceInfo,
      deviceId,
      appVersion,
      systemVersion
    ] = await Promise.all([
      getDeviceInfo(),
      getDeviceId(),
      DeviceInfo.getVersion(),
      DeviceInfo.getSystemVersion()
    ]);

    return {
      device_info: deviceInfo,
      device_id: deviceId,
      platform: Platform.OS,
      platform_version: systemVersion,
      app_version: appVersion
    };

  } catch (error) {
    console.error('❌ 로그인 디바이스 정보 수집 실패:', error);
    
    // 오류 시 기본값 반환
    return {
      device_info: getBasicDeviceInfo(),
      device_id: 'unknown-device',
      platform: Platform.OS,
      platform_version: String(Platform.Version),
      app_version: '1.0.0'
    };
  }
}; 