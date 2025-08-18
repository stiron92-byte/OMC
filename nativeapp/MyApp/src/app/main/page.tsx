import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  Clipboard,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  useIsAuthenticated,
  useUser,
  useAuth,
} from '../../shared/contexts/AuthContext';
import messaging from '@react-native-firebase/messaging';

import { BackgroundElements } from './components/BackgroundElements';
import { DocumentSubmissionBanner } from './components/DocumentSubmissionBanner';
import { MainHero } from './components/MainHero';
import { FeaturedContent } from './components/FeaturedContent';
import { QuickActions } from './components/QuickActions';
import { useCameraModal } from './hooks/useCameraModal';
import { useImageUpload } from './hooks/useImageUpload';

const MainScreen = () => {
  const isAuthenticated = useIsAuthenticated();
  const user = useUser();
  const { fetchUserInfo } = useAuth();

  // FCM 토큰 상태 추가
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);

  // FCM 토큰 가져오기
  const getFCMToken = async () => {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      setHasPermission(enabled);

      if (enabled) {
        const token = await messaging().getToken();
        setFcmToken(token);
        console.log('📱 FCM Token:', token);
      } else {
        console.log('❌ FCM 권한이 거부되었습니다');
      }
    } catch (error) {
      console.error('❌ FCM 토큰 가져오기 실패:', error);
    }
  };

  // 토큰 복사하기
  const copyTokenToClipboard = () => {
    if (fcmToken) {
      Clipboard.setString(fcmToken);
      Alert.alert('복사 완료', 'FCM 토큰이 클립보드에 복사되었습니다.');
    }
  };

  // 컴포넌트 마운트 시 FCM 토큰 가져오기
  useEffect(() => {
    getFCMToken();
  }, []);

  // 화면 포커스 시 사용자 정보 새로고침 (매칭테스트 완료 후 홈 복귀 시 반영)
  useFocusEffect(
    useCallback(() => {
      console.log('🔄 메인페이지 포커스 - 사용자 정보 새로고침');
      
      if (isAuthenticated && user?.userCode) {
        console.log('🚀 화면 포커스 감지 - 사용자 정보 새로고침');
        fetchUserInfo(user.userCode).catch(error => {
          console.error('❌ 사용자 정보 새로고침 실패:', error);
        });
      }
    }, [isAuthenticated, user?.userCode, fetchUserInfo])
  );

  // 로그인 상태 변경 시에만 한 번 호출
  useEffect(() => {
    console.log('🔄 메인페이지 - 로그인 상태 변경 감지');
    console.log('🔐 isAuthenticated:', isAuthenticated);

    // 로그인 후 사용자 정보 새로고침 (한 번만)
    if (isAuthenticated && user?.userCode) {
      console.log('🚀 로그인 감지 - 사용자 정보 새로고침 (1회)');
      fetchUserInfo(user.userCode).catch(error => {
        console.error('❌ 사용자 정보 새로고침 실패:', error);
      });
    }
  }, [isAuthenticated, user?.userCode, fetchUserInfo]); // dependencies 추가

  // 컴포넌트 마운트 시 한 번만 실행
  useEffect(() => {
    console.log('📱 메인페이지 마운트');
  }, []); // 빈 배열로 마운트 시에만 실행

  // 🎯 커스텀 훅 사용
  const { showCameraModal, handleCameraClick, handleCloseModal } =
    useCameraModal(isAuthenticated);

  const { selectedImage, handleFileSelect } = useImageUpload(user);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />

      {/* Background Elements */}
      <BackgroundElements />

      {/* Main Content */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* FCM 테스트 영역 */}
        <View style={styles.fcmTestSection}>
          <Text style={styles.fcmTestTitle}>🔔 FCM 테스트 영역</Text>
          <Text style={styles.fcmStatus}>
            권한 상태: {hasPermission ? '✅ 허용됨' : '❌ 거부됨'}
          </Text>
          
          {fcmToken ? (
            <>
              <Text style={styles.fcmStatus}>토큰 길이: {fcmToken.length}자</Text>
              <Text style={styles.fcmToken} numberOfLines={3} ellipsizeMode="middle">
                {fcmToken}
              </Text>
              <TouchableOpacity style={styles.fcmButton} onPress={copyTokenToClipboard}>
                <Text style={styles.fcmButtonText}>토큰 복사하기</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.fcmStatus}>토큰: 로딩 중...</Text>
              <TouchableOpacity style={styles.fcmButton} onPress={getFCMToken}>
                <Text style={styles.fcmButtonText}>토큰 새로고침</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* 비로그인 상태 안내 */}
        {!isAuthenticated && (
          <View style={styles.loginPrompt}>
            <Text style={styles.loginPromptTitle}>
              로그인하고 더 많은 기능을 이용하세요!
            </Text>
            <Text style={styles.loginPromptText}>
              매칭, 88통화, 프로필 관리 등
            </Text>
          </View>
        )}

        {/* Document Submission Banner - 로그인된 사용자만 */}
        {isAuthenticated && (
          <DocumentSubmissionBanner
            user={user}
            isAuthenticated={isAuthenticated}
          />
        )}

        {/* Main Hero Section */}
        <MainHero
          isAuthenticated={isAuthenticated}
          user={user}
          selectedImage={selectedImage}
        />

        {/* Featured Content Cards */}
        <FeaturedContent />

        {/* Quick Actions */}
        <QuickActions
          isAuthenticated={isAuthenticated}
          onCameraClick={handleCameraClick}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b', // indigo-900
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    position: 'relative',
    zIndex: 10,
  },
  // FCM 테스트 스타일 추가
  fcmTestSection: {
    backgroundColor: '#2d3748', // gray-800
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  fcmTestTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f7fafc', // white
    marginBottom: 10,
  },
  fcmStatus: {
    fontSize: 14,
    color: '#e2e8f0', // gray-200
    marginBottom: 8,
  },
  fcmToken: {
    fontSize: 12,
    color: '#a0aec0', // gray-400
    marginBottom: 12,
    fontFamily: 'monospace',
  },
  fcmButton: {
    backgroundColor: '#4299e1', // blue-400
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  fcmButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  loginPrompt: {
    backgroundColor: '#f5f3ff', // indigo-100
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  loginPromptTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4f46e5', // indigo-600
    marginBottom: 5,
    textAlign: 'center',
  },
  loginPromptText: {
    fontSize: 14,
    color: '#6b7280', // gray-500
    textAlign: 'center',
  },
});

export default MainScreen;
