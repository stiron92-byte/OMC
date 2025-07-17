// src/app/verification/hooks/useVerification.ts - 완성된 버전
'use client'
import { useState, useCallback } from 'react';

interface SubmittedDocument {
  type: string;
  fileName: string;
  fileUrl: string;
  status: 'uploaded' | 'pending' | 'approved' | 'rejected';
  reason?: string;
  uploadedAt: Date;
}

export const useVerification = () => {
  const [currentStep, setCurrentStep] = useState(1); // 1: 업로드, 2: 검토, 3: 완료
  const [submittedDocuments, setSubmittedDocuments] = useState<SubmittedDocument[]>([]);
  const [uploadingDocuments, setUploadingDocuments] = useState<string[]>([]);
  const [verificationStatus, setVerificationStatus] = useState<'none' | 'submitted' | 'reviewing' | 'approved' | 'rejected'>('none');

  // 필수 서류 체크
  const requiredDocumentTypes = ['family_register', 'resident_register'];
  const hasAllRequiredDocuments = requiredDocumentTypes.every(type => 
    submittedDocuments.some(doc => doc.type === type && doc.status !== 'rejected')
  );

  const canSubmit = hasAllRequiredDocuments && uploadingDocuments.length === 0;

  // 서류 업로드 처리
  const handleDocumentUpload = useCallback(async (documentType: string, file: File) => {
    try {
      // 업로딩 상태 시작
      setUploadingDocuments(prev => [...prev, documentType]);

      // 파일 업로드 시뮬레이션 (실제로는 API 호출)
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock upload success
      const newDocument: SubmittedDocument = {
        type: documentType,
        fileName: file.name,
        fileUrl: URL.createObjectURL(file), // 실제로는 서버 URL
        status: 'uploaded',
        uploadedAt: new Date()
      };

      // 기존 같은 타입 서류 제거 후 새 서류 추가
      setSubmittedDocuments(prev => [
        ...prev.filter(doc => doc.type !== documentType),
        newDocument
      ]);

      console.log(`✅ ${documentType} 서류 업로드 완료:`, file.name);
      
    } catch (error) {
      console.error('❌ 서류 업로드 실패:', error);
      alert('서류 업로드에 실패했습니다. 다시 시도해주세요.');
    } finally {
      // 업로딩 상태 종료
      setUploadingDocuments(prev => prev.filter(type => type !== documentType));
    }
  }, []);

  // 서류 삭제 처리
  const handleDocumentDelete = useCallback((documentType: string) => {
    if (confirm('이 서류를 삭제하시겠습니까?')) {
      setSubmittedDocuments(prev => prev.filter(doc => doc.type !== documentType));
      console.log(`🗑️ ${documentType} 서류 삭제됨`);
    }
  }, []);

  // 전체 서류 제출
  const handleSubmitAll = useCallback(async () => {
    if (!canSubmit) {
      alert('필수 서류를 모두 업로드해주세요.');
      return;
    }

    try {
      // 제출 처리 시뮬레이션
      setVerificationStatus('reviewing');
      setCurrentStep(2);

      // 서류 상태를 pending으로 변경
      setSubmittedDocuments(prev => 
        prev.map(doc => ({ ...doc, status: 'pending' as const }))
      );

      console.log('📤 모든 서류 제출 완료');
      alert('서류가 성공적으로 제출되었습니다. 검토까지 1-3일 정도 소요됩니다.');

      // 검토 완료 시뮬레이션 (실제로는 관리자가 처리)
      setTimeout(() => {
        // Mock: 일부 승인, 일부 반려
        setSubmittedDocuments(prev => prev.map((doc, index) => ({
          ...doc,
          status: index === 0 ? 'rejected' : 'approved' as const,
          reason: index === 0 ? '서류가 불분명합니다. 다시 촬영해주세요.' : undefined
        })));

        // 전체 결과에 따라 상태 업데이트
        const hasRejected = true; // 첫 번째 서류 반려로 시뮬레이션
        if (hasRejected) {
          setVerificationStatus('rejected');
          setCurrentStep(1); // 다시 업로드 단계로
          alert('일부 서류가 반려되었습니다. 반려 사유를 확인하고 다시 제출해주세요.');
        } else {
          setVerificationStatus('approved');
          setCurrentStep(3); // 완료 단계로
          alert('모든 서류가 승인되었습니다! 이제 모든 서비스를 이용하실 수 있습니다.');
        }
      }, 5000); // 5초 후 결과 시뮬레이션

    } catch (error) {
      console.error('❌ 서류 제출 실패:', error);
      alert('서류 제출에 실패했습니다. 다시 시도해주세요.');
      setVerificationStatus('none');
      setCurrentStep(1);
    }
  }, [canSubmit]);

  return {
    currentStep,
    submittedDocuments,
    uploadingDocuments,
    verificationStatus,
    handleDocumentUpload,
    handleDocumentDelete,
    handleSubmitAll,
    canSubmit
  };
};