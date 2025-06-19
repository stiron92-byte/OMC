// src/app/call/[id]/hooks/useReportModal.ts
'use client'
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export const useReportModal = () => {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const router = useRouter();

  const handleReport = () => {
    setIsReportModalOpen(true);
  };

  const handleReportSubmit = (reportData: { type: string; content: string }) => {
    console.log('신고 데이터:', reportData);
    alert('신고가 접수되었습니다. 관리자가 검토 후 조치하겠습니다.');
    setIsReportModalOpen(false);
    // 신고 후 통화 종료 - 88통화 메인으로 이동
    router.push('/call');
  };

  const handleCloseReport = () => {
    setIsReportModalOpen(false);
  };

  return {
    isReportModalOpen,
    handleReport,
    handleReportSubmit,
    handleCloseReport
  };
};