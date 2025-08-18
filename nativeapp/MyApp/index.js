/**
 * @format
 */

import {AppRegistry, LogBox} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

// 전역 에러 핸들러 설정
const originalHandler = ErrorUtils.getGlobalHandler();

ErrorUtils.setGlobalHandler((error, isFatal) => {
  console.error('🚨 JavaScript 전역 에러:', error);
  console.error('🚨 치명적 에러:', isFatal);
  console.error('🚨 스택 트레이스:', error.stack);
  
  // 개발 모드에서는 기본 핸들러도 호출
  if (__DEV__) {
    originalHandler(error, isFatal);
  }
});

// Promise rejection 처리
const originalRejectionTracking = require('promise/setimmediate/rejection-tracking');
originalRejectionTracking.enable({
  allRejections: true,
  onUnhandled: (id, rejection) => {
    console.error('🚨 처리되지 않은 Promise rejection:', rejection);
  },
  onHandled: (id, rejection) => {
    console.log('✅ Promise rejection 처리됨:', rejection);
  }
});

// 개발 모드에서 특정 경고 숨기기
LogBox.ignoreLogs([
  'Warning: componentWillReceiveProps has been renamed',
  'Warning: componentWillMount has been renamed',
  'Require cycle:',
]);

AppRegistry.registerComponent(appName, () => App);
