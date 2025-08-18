// src/app/call/[id]/hooks/useReportModal.ts
import { useState } from 'react';
import { Alert } from 'react-native';

export const useReportModal = () => {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const handleReport = () => {
    console.log('🚨 신고 버튼 클릭');
    setIsReportModalOpen(true);
  };

  const handleReportSubmit = (reportData: { reason: string; description: string }) => {
    console.log('📝 신고 제출:', reportData);
    
    // API 호출 로직 추가 예정
    setIsReportModalOpen(false);
    
    Alert.alert(
      '신고 완료',
      '신고가 접수되었습니다. 검토 후 적절한 조치를 취하겠습니다.',
      [{ text: '확인' }]
    );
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