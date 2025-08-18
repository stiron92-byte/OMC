// src/app/profile/page.tsx - 프로필 페이지 메인
import React, { useState, useEffect, useCallback } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth, useIsAuthenticated, useAuthLoading } from '../../shared/contexts/AuthContext';

// 컴포넌트 imports
import { ProfileHeader } from './components/ProfileHeader';
import { ProfileInfo } from './components/ProfileInfo';
import { ProfileStats } from './components/ProfileStats';
import { ProfileActions } from './components/ProfileActions';
import { BackgroundElements } from './components/BackgroundElements';

// 훅 import
import { useUserProfile } from './hooks/useUserProfile';

const ProfileScreen = () => {
  const [mounted, setMounted] = useState(false);
  const { state } = useAuth();
  const isAuthenticated = useIsAuthenticated();
  const loading = useAuthLoading();
  
  // 사용자 정보 가져오기
  const authUser = state.user; // AuthContext에서 기본 정보
  const { userInfo, loading: profileLoading, error, refetch } = useUserProfile(); // API에서 상세 정보

  useEffect(() => {
    setMounted(true);
  }, []);

  // 🔄 페이지 포커스 시 프로필 데이터 새로고침
  useFocusEffect(
    useCallback(() => {
      if (mounted && isAuthenticated && !loading) {
        console.log('🔄 프로필 페이지 포커스 - 데이터 새로고침');
        refetch();
      }
    }, [mounted, isAuthenticated, loading, refetch])
  );

  // 🔄 로딩 상태 처리 (마운트 + 인증 확인)
  if (!mounted || loading || !isAuthenticated) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.loadingText}>
          {loading ? '인증 확인 중...' : '로딩 중...'}
        </Text>
      </SafeAreaView>
    );
  }

  // 프로필 로딩 중
  if (profileLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <BackgroundElements />
        
        <SafeAreaView style={styles.loadingContainer}>
          <Text style={styles.loadingText}>프로필 정보 로딩 중...</Text>
        </SafeAreaView>
      </SafeAreaView>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <BackgroundElements />
        
        <SafeAreaView style={styles.errorContainer}>
          <Text style={styles.errorTitle}>프로필 로딩 실패</Text>
          <Text style={styles.errorMessage}>{error}</Text>
        </SafeAreaView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      
      {/* Background Elements */}
      <BackgroundElements />

      {/* Main Content */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 프로필 헤더 */}
        <ProfileHeader 
          userInfo={userInfo}
          authUser={authUser}
        />

        {/* 프로필 정보 */}
        <ProfileInfo 
          userInfo={userInfo}
          authUser={authUser}
        />

        {/* 프로필 통계 */}
        <ProfileStats 
          userInfo={userInfo}
        />

        {/* 프로필 액션 */}
        <ProfileActions 
          userInfo={userInfo}
          authUser={authUser}
          onProfileUpdate={refetch}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1e1b4b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorMessage: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
});

export default ProfileScreen; 