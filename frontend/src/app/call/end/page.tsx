// src/app/call/end/page.tsx - 통화 종료 메인
'use client'
import React from 'react';
import { CallEndHeader } from './components/CallEndHeader';
import { CallCompleteMessage } from './components/CallCompleteMessage';
import { PartnerProfile } from './components/PartnerProfile';
import { ActionButtons } from './components/ActionButtons';
import { ReviewForm } from './components/ReviewForm';
import { BackToMainSection } from './components/BackToMainSection';
import { BackgroundElements } from './components/BackgroundElements';
import { useCallEnd } from './hooks/useCallEnd';
import { useReviewForm } from './hooks/useReviewForm';
import { usePartnerInfo } from './hooks/usePartnerInfo';
import { useProtectedRoute } from '@/app/login/hooks/useProtectedRoute';

const CallEndPage = () => {
  // 🔒 보호된 라우트 적용 - 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  const { shouldShowContent, loading: authLoading } = useProtectedRoute();

  const {
    mounted,
    callDuration,
    handleRecall,
    handleOneOnOneMatch,
    handleBackToMain
  } = useCallEnd();

  const {
    showReviewForm,
    rating,
    review,
    setShowReviewForm,
    setRating,
    setReview,
    handleSubmitReview
  } = useReviewForm();

  const partnerInfo = usePartnerInfo();

  // 🔄 로딩 상태 처리 (마운트 + 인증 확인)
  if (!mounted || authLoading || !shouldShowContent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">
          {authLoading ? '인증 확인 중...' : '로딩 중...'}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />

      {/* 헤더 */}
      <CallEndHeader onBack={handleBackToMain} />

      <div className="flex-1 flex flex-col p-6 relative z-10 pb-8">
        {/* 통화 완료 메시지 */}
        <CallCompleteMessage callDuration={callDuration} />

        {/* 상대방 프로필 */}
        <PartnerProfile partnerInfo={partnerInfo} />

        {/* 액션 버튼들 */}
        <ActionButtons
          onRecall={handleRecall}
          onToggleReview={() => setShowReviewForm(!showReviewForm)}
          onOneOnOneMatch={handleOneOnOneMatch}
        />

        {/* 후기 작성 폼 */}
        {showReviewForm && (
          <ReviewForm
            rating={rating}
            review={review}
            onRatingChange={setRating}
            onReviewChange={setReview}
            onSubmit={handleSubmitReview}
            onCancel={() => setShowReviewForm(false)}
          />
        )}

        {/* 하단 안내 */}
        <BackToMainSection onBackToMain={handleBackToMain} />
      </div>
    </div>
  );
};

export default CallEndPage;