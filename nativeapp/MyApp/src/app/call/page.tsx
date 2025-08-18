// src/app/call/page.tsx - 88통화 메인
import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Text,
  ScrollView,
} from 'react-native';
import { useAuth, useIsAuthenticated, useAuthLoading } from '../../shared/contexts/AuthContext';
import { GenderProfiles } from './components/GenderProfiles';
import { FeatureList } from './components/FeatureList';
import { TimeDisplay } from './components/TimeDisplay';
import { EventButton } from './components/EventButton';
import { BackgroundElements } from './components/BackgroundElements';
import { useCallTimer } from './hooks/useCallTimer';
import { useCallNavigation } from './hooks/useCallNavigation';

const CallScreen = () => {
  const { state } = useAuth();
  const isAuthenticated = useIsAuthenticated();
  const loading = useAuthLoading();

  const {
    currentTime,
    isEventTime,
    timeToEvent,
    mounted
  } = useCallTimer();

  const { handleEventClick } = useCallNavigation();

  // 🔍 인증 상태 추적을 위한 console.log
  useEffect(() => {
    console.log('📞 88통화 화면 - 인증 상태 체크:');
    console.log('  - isAuthenticated:', isAuthenticated);
    console.log('  - loading:', loading);
    console.log('  - user:', state.user);
    console.log('  - mounted:', mounted);
  }, [isAuthenticated, loading, state.user, mounted]);

  // 🔄 로딩 상태 처리 (마운트 확인만)
  if (loading) {
    console.log('📞 88통화 - 로딩 상태: 인증 확인 중...');
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.loadingText}>로딩 중...</Text>
      </SafeAreaView>
    );
  }

  // 로그인 체크 제거 - 비로그인 상태에서도 페이지 접근 가능

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      <BackgroundElements />

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        <View style={styles.content}>
          {/* 88통화 제목 */}
          <View style={styles.titleSection}>
            <Text style={styles.pageTitle}>88통화</Text>
            <Text style={styles.pageSubtitle}>매일 오후 8시, 새로운 인연을 만나보세요</Text>
          </View>

          {/* Gender Photos */}
          <View style={styles.section}>
            <GenderProfiles />
          </View>

          {/* Features */}
          <View style={styles.section}>
            <FeatureList />
          </View>

          {/* Time Display & Event Button */}
          <View style={styles.buttonSection}>
            <TimeDisplay
              mounted={mounted}
              currentTime={currentTime}
              isEventTime={isEventTime}
              timeToEvent={timeToEvent}
            />

            <EventButton
              mounted={mounted}
              isEventTime={isEventTime}
              onEventClick={handleEventClick}
            />
          </View>

          {/* 추가 공간으로 스크롤 테스트 */}
          <View style={styles.extraSpace}>
            <View style={styles.testScrollArea}>
              <Text style={styles.testText}>88통화로 새로운 인연을 만나보세요!</Text>
              <Text style={styles.testText}>매일 저녁 8시, 8분간의 특별한 만남</Text>
              <Text style={styles.testText}>진정한 소통을 경험해보세요</Text>
            </View>
          </View>
        </View>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20, // TabBar 공간
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 40,
    position: 'relative',
    zIndex: 10,
  },
  titleSection: {
    marginBottom: 40,
    alignItems: 'center',
  },
  pageTitle: {
    color: 'white',
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  pageSubtitle: {
    color: '#d1d5db',
    fontSize: 16,
    textAlign: 'center',
  },
  section: {
    marginBottom: 40,
  },
  buttonSection: {
    marginTop: 40,
    marginBottom: 10,
    gap: 24,
  },
  extraSpace: {
    marginTop: 10,
    marginBottom: 10,
  },
  testScrollArea: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 16,
  },
  testText: {
    color: '#d1d5db',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default CallScreen; 