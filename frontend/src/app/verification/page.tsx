// src/app/verification/page.tsx - 인증서류 메인 페이지
'use client'
import React from 'react';
import { VerificationHeader } from './components/VerificationHeader';
import { VerificationProgress } from './components/VerificationProgress';
import { DocumentUploadSection } from './components/DocumentUploadSection';
import { SubmissionStatus } from './components/SubmissionStatus';
import { GuideSection } from './components/GuideSection';
import { BackgroundElements } from './components/BackgroundElements';
import { useVerification } from './hooks/useVerification';

const VerificationPage = () => {
  const {
    currentStep,
    submittedDocuments,
    uploadingDocuments,
    verificationStatus,
    handleDocumentUpload,
    handleDocumentDelete,
    handleSubmitAll,
    canSubmit
  } = useVerification();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />

      {/* 헤더 */}
      <VerificationHeader />

      <div className="flex-1 p-6 relative z-10 pb-8">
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
      </div>
    </div>
  );
};

export default VerificationPage;