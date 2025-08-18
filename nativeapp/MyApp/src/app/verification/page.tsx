// src/app/verification/page.tsx - 인증서류 메인 페이지
import React from 'react';
import { StyleSheet, SafeAreaView, ScrollView, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { VerificationHeader } from './components/VerificationHeader';
import { VerificationProgress } from './components/VerificationProgress';
import { DocumentUploadSection } from './components/DocumentUploadSection';
import { SubmissionStatus } from './components/SubmissionStatus';
import { GuideSection } from './components/GuideSection';
import { BackgroundElements } from './components/BackgroundElements';
import { useVerification } from './hooks/useVerification';

const VerificationScreen = () => {
  const navigation = useNavigation();

  // 서류 제출 성공 시 홈으로 이동
  const handleSuccess = () => {
    console.log('🏠 홈으로 이동');
    navigation.navigate('MainApp' as never);
  };

  const {
    currentStep,
    submittedDocuments,
    uploadingDocuments,
    verificationStatus,
    handleDocumentUpload,
    handleDocumentDelete,
    handleSubmitAll,
    canSubmit,
  } = useVerification(handleSuccess);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />

      {/* Background Elements */}
      <BackgroundElements />

      {/* 헤더 */}
      <VerificationHeader />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 진행률 표시 */}
        <VerificationProgress
          currentStep={currentStep}
          submittedDocuments={submittedDocuments}
        />

        {/* 안내 섹션 */}
        <GuideSection />

        {/* 서류 업로드 섹션 */}
        <DocumentUploadSection
          submittedDocuments={submittedDocuments}
          uploadingDocuments={uploadingDocuments}
          onDocumentUpload={handleDocumentUpload}
          onDocumentDelete={handleDocumentDelete}
        />

        {/* 제출 상태 */}
        <SubmissionStatus
          verificationStatus={verificationStatus}
          canSubmit={canSubmit}
          onSubmitAll={handleSubmitAll}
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
});

export default VerificationScreen;
