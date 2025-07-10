// src/app/call/[id]/page.tsx - 통화방 메인
'use client'
import React from 'react';
import { CallHeader } from './components/CallHeader';
import { ProfileSection } from './components/ProfileSection';
import { CallControls } from './components/CallControls';
import { ReportModal } from './components/ReportModal';
import { BackgroundElements } from './components/BackgroundElements';
import { useCallRoom } from './hooks/useCallRoom';
import { useReportModal } from './hooks/useReportModal';
import { useProtectedRoute } from '@/app/login/hooks/useProtectedRoute';

const CallRoomPage = () => {
  // 🔒 보호된 라우트 적용 - 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  const { shouldShowContent, loading: authLoading } = useProtectedRoute();

  const {
    isConnected,
    callDuration,
    isSpeakerOn,
    mounted,
    formatTime,
    handleToggleSpeaker,
    handleEndCall
  } = useCallRoom();

  const {
    isReportModalOpen,
    handleReport,
    handleReportSubmit,
    handleCloseReport
  } = useReportModal();

  // 🔄 로딩 상태 처리 (마운트 + 인증 확인)
  if (!mounted || authLoading || !shouldShowContent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">
          {authLoading ? '인증 확인 중...' : '연결 중...'}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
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
        isOpen={isReportModalOpen}
        onClose={handleCloseReport}
        onSubmit={handleReportSubmit}
      />
    </div>
  );
};

export default CallRoomPage;