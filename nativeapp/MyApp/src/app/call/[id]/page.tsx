// src/app/call/[id]/page.tsx - 통화방 메인
import React from 'react';
import {
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Text,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useIsAuthenticated } from '../../../shared/contexts/AuthContext';
import { CallHeader } from './components/CallHeader';
import { ProfileSection } from './components/ProfileSection';
import { CallControls } from './components/CallControls';
import { ReportModal } from './components/ReportModal';
import { BackgroundElements } from './components/BackgroundElements';
import { useCallRoom } from './hooks/useCallRoom';
import { useReportModal } from './hooks/useReportModal';

const CallRoomScreen = () => {
  const route = useRoute();
  const isAuthenticated = useIsAuthenticated();
  const callId = (route.params as any)?.callId || 'unknown';

  const {
    isConnected,
    callDuration,
    isSpeakerOn,
    mounted,
    formatTime,
    handleToggleSpeaker,
    handleEndCall
  } = useCallRoom(callId);

  const {
    isReportModalOpen,
    handleReport,
    handleReportSubmit,
    handleCloseReport
  } = useReportModal();

  // 🔄 로딩 상태 처리 (마운트 + 인증 확인)
  if (!mounted || !isAuthenticated) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.loadingText}>
          {!isAuthenticated ? '인증 확인 중...' : '연결 중...'}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      <BackgroundElements />

      {/* 상단 안내 */}
      <CallHeader 
        isConnected={isConnected}
        callDuration={callDuration}
        formatTime={formatTime}
      />

      {/* 프로필 영역 */}
      <ProfileSection 
        isConnected={isConnected}
        callDuration={callDuration}
        formatTime={formatTime}
      />

      {/* 하단 버튼 영역 */}
      <CallControls
        isConnected={isConnected}
        isSpeakerOn={isSpeakerOn}
        onReport={handleReport}
        onToggleSpeaker={handleToggleSpeaker}
        onEndCall={handleEndCall}
      />

      {/* 신고 모달 */}
      <ReportModal
        isVisible={isReportModalOpen}
        onClose={handleCloseReport}
        onSubmit={handleReportSubmit}
      />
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
});

export default CallRoomScreen; 