// src/app/call/end/page.tsx - 통화 종료 메인
import React from 'react';
import {
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Text,
  ScrollView,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useIsAuthenticated } from '../../../shared/contexts/AuthContext';
import { CallEndHeader } from './components/CallEndHeader';
import { CallCompleteMessage } from './components/CallCompleteMessage';
import { PartnerProfile } from './components/PartnerProfile';
import { ActionButtons } from './components/ActionButtons';
import { ReviewForm } from './components/ReviewForm';

import { BackgroundElements } from './components/BackgroundElements';
import { useCallEnd } from './hooks/useCallEnd';
import { useReviewForm } from './hooks/useReviewForm';
import { usePartnerInfo } from './hooks/usePartnerInfo';

const CallEndScreen = () => {
  const route = useRoute();
  const isAuthenticated = useIsAuthenticated();
  const params = (route.params as any) || {};
  const _callId = params.callId || 'unknown';
  const duration = params.duration || 0;

  const { mounted, handleOneOnOneMatch, handleBackToMain } = useCallEnd();

  const {
    showReviewForm,
    rating,
    review,
    isSubmitting,
    setShowReviewForm,
    setRating,
    setReview,
    handleSubmitReview,
  } = useReviewForm();

  const partnerInfo = usePartnerInfo();

  // 🔄 로딩 상태 처리
  if (!mounted || !isAuthenticated) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.loadingText}>로딩 중...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      <BackgroundElements />

      {/* 헤더 */}
      <CallEndHeader />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 통화 완료 메시지 */}
        <CallCompleteMessage callDuration={duration} />

        {/* 상대방 프로필 */}
        <PartnerProfile partnerInfo={partnerInfo} />

        {/* 액션 버튼들 */}
        <ActionButtons
          onOneOnOneMatch={handleOneOnOneMatch}
          onToggleReview={() => {
            console.log('⭐ 후기작성 폼 토글:', !showReviewForm);
            setShowReviewForm(!showReviewForm);
          }}
          onBackToMain={handleBackToMain}
        />

        {/* 후기 작성 모달 */}
        <ReviewForm
          visible={showReviewForm}
          rating={rating}
          review={review}
          isSubmitting={isSubmitting}
          onRatingChange={setRating}
          onReviewChange={setReview}
          onSubmit={handleSubmitReview}
          onCancel={() => setShowReviewForm(false)}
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
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
    position: 'relative',
    zIndex: 10,
  },
});

export default CallEndScreen;
