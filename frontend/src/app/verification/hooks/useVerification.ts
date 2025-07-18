// src/app/verification/hooks/useVerification.ts - 완성된 버전
'use client'
import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface SubmittedDocument {
  type: string;
  fileName: string;
  fileUrl: string;
  file?: File; // 실제 파일 객체도 저장
  status: 'selected' | 'uploading' | 'uploaded' | 'pending' | 'approved' | 'rejected';
  reason?: string;
  uploadedAt?: Date;
}

export const useVerification = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1); // 1: 업로드, 2: 검토, 3: 완료
  const [submittedDocuments, setSubmittedDocuments] = useState<SubmittedDocument[]>([]);
  const [uploadingDocuments, setUploadingDocuments] = useState<string[]>([]);
  const [verificationStatus, setVerificationStatus] = useState<'none' | 'submitted' | 'reviewing' | 'approved' | 'rejected'>('none');

  // 필수 서류 체크
  const requiredDocumentTypes = ['family_register', 'resident_register'];
  const hasAllRequiredDocuments = requiredDocumentTypes.every(type => 
    submittedDocuments.some(doc => doc.type === type && ['selected', 'uploaded', 'approved'].includes(doc.status))
  );

  const canSubmit = hasAllRequiredDocuments && uploadingDocuments.length === 0;

  // 서류 선택 처리 (로컬 저장만)
  const handleDocumentUpload = useCallback(async (documentType: string, file: File) => {
    try {
      console.log(`📁 ${documentType} 서류 선택:`, file.name);

      // 선택된 파일을 로컬 상태에 저장
      const newDocument: SubmittedDocument = {
        type: documentType,
        fileName: file.name,
        fileUrl: URL.createObjectURL(file), // 미리보기용 임시 URL
        file: file, // 실제 파일 객체 저장
        status: 'selected'
      };

      // 기존 같은 타입 서류 제거 후 새 서류 추가
      setSubmittedDocuments(prev => [
        ...prev.filter(doc => doc.type !== documentType),
        newDocument
      ]);

      console.log(`✅ ${documentType} 서류 선택 완료:`, file.name);
      
    } catch (error) {
      console.error('❌ 서류 선택 실패:', error);
      alert('서류 선택에 실패했습니다. 다시 시도해주세요.');
    }
  }, []);

  // 개별 서류 업로드 함수
  const uploadSingleDocument = async (document: SubmittedDocument): Promise<boolean> => {
    if (!document.file) return false;

    try {
      // FormData 생성 - API 스펙에 맞춘 구조
      const formData = new FormData();
      formData.append('document_type', document.type);
      formData.append('file', document.file);

      // 디버깅: FormData 내용 확인
      console.log(`📤 ${document.type} 서류 업로드 시작:`, document.fileName);
      console.log('📋 전송 데이터:');
      console.log('  - document_type:', document.type);
      console.log('  - file name:', document.file.name);
      console.log('  - file size:', document.file.size);
      console.log('  - file type:', document.file.type);
      
      // FormData 전체 내용 확인
      console.log('📦 FormData 내용:');
      for (const pair of formData.entries()) {
        if (pair[1] instanceof File) {
          console.log(`  - ${pair[0]}:`, `File(${pair[1].name}, ${pair[1].size}bytes, ${pair[1].type})`);
        } else {
          console.log(`  - ${pair[0]}:`, pair[1]);
        }
      }

      // httpAuth.postFile 사용 (자동으로 토큰 추가 및 multipart/form-data 헤더 설정)
      const { httpAuth } = await import('@/lib/httpClient');
      
      // 토큰 확인
      const tokenManager = window.__tokenManager;
      const accessToken = tokenManager?.getAccessToken();
      console.log('🔐 토큰 확인:');
      console.log('  - 토큰 존재:', !!accessToken);
      console.log('  - 토큰 미리보기:', accessToken ? `${accessToken.substring(0, 20)}...` : 'None');
      
      if (!accessToken) {
        throw new Error('인증 토큰이 없습니다. 로그인 상태를 확인해주세요.');
      }
      
      console.log('🚀 API 호출 시작: POST /api/v1/document-verification/upload');
      
      const response = await httpAuth.postFile('/api/v1/document-verification/upload', formData);

      console.log(`✅ ${document.type} 서류 업로드 완료:`, response.data);
      return true;
      
    } catch (error) {
      console.error(`❌ ${document.type} 서류 업로드 실패:`, error);
      
      // 에러 상세 정보 로깅
      if (error && typeof error === 'object' && 'response' in error) {
        const errorResponse = error as { response: { data?: unknown; status?: number; statusText?: string } };
        console.error('❌ 에러 응답 상세:');
        console.error('  - Status:', errorResponse.response.status);
        console.error('  - Status Text:', errorResponse.response.statusText);
        console.error('  - Response Data:', errorResponse.response.data);
      }
      
      // httpAuth 에러 처리
      let errorMessage = `${document.type} 서류 업로드에 실패했습니다.`;
      
      if (error && typeof error === 'object' && 'response' in error) {
        const errorResponse = error as { response: { data?: { message?: string; error?: string; detail?: string }; status?: number } };
        errorMessage = errorResponse.response.data?.message || 
                      errorResponse.response.data?.error || 
                      errorResponse.response.data?.detail ||
                      `${document.type} 업로드 실패 (${errorResponse.response.status})`;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      throw new Error(errorMessage);
    }
  };

  // 서류 삭제 처리
  const handleDocumentDelete = useCallback((documentType: string) => {
    if (confirm('이 서류를 삭제하시겠습니까?')) {
      setSubmittedDocuments(prev => prev.filter(doc => doc.type !== documentType));
      console.log(`🗑️ ${documentType} 서류 삭제됨`);
    }
  }, []);

  // 전체 서류 제출 (모든 선택된 문서를 동시에 업로드)
  const handleSubmitAll = useCallback(async () => {
    if (!canSubmit) {
      alert('필수 서류를 모두 선택해주세요.');
      return;
    }

    try {
      // 선택된 서류들 필터링
      const documentsToUpload = submittedDocuments.filter(doc => doc.status === 'selected');
      
      if (documentsToUpload.length === 0) {
        alert('업로드할 서류가 없습니다.');
        return;
      }

      console.log('📤 모든 서류 동시 업로드 시작:', documentsToUpload.map(doc => doc.type));

      // 모든 서류를 업로딩 상태로 변경
      const uploadingTypes = documentsToUpload.map(doc => doc.type);
      setUploadingDocuments(uploadingTypes);
      
      // 서류 상태를 uploading으로 변경
      setSubmittedDocuments(prev => 
        prev.map(doc => 
          documentsToUpload.some(uploadDoc => uploadDoc.type === doc.type)
            ? { ...doc, status: 'uploading' as const }
            : doc
        )
      );

      // 모든 서류를 동시에 업로드 (Promise.all 사용)
      const uploadPromises = documentsToUpload.map(doc => uploadSingleDocument(doc));
      const uploadResults = await Promise.allSettled(uploadPromises);

      // 업로드 결과 처리
      let successCount = 0;
      const failedDocuments: string[] = [];

      uploadResults.forEach((result, index) => {
        const document = documentsToUpload[index];
        if (result.status === 'fulfilled' && result.value === true) {
          successCount++;
          // 성공한 서류는 uploaded 상태로 변경
          setSubmittedDocuments(prev => 
            prev.map(doc => 
              doc.type === document.type 
                ? { ...doc, status: 'uploaded' as const, uploadedAt: new Date() }
                : doc
            )
          );
        } else {
          failedDocuments.push(document.type);
          // 실패한 서류는 selected 상태로 되돌림
          setSubmittedDocuments(prev => 
            prev.map(doc => 
              doc.type === document.type 
                ? { ...doc, status: 'selected' as const }
                : doc
            )
          );
        }
      });

      // 업로딩 상태 초기화
      setUploadingDocuments([]);

      if (successCount === documentsToUpload.length) {
        // 모든 서류 업로드 성공
        setVerificationStatus('reviewing');
        setCurrentStep(2);
        
        // 서류 상태를 pending으로 변경
        setSubmittedDocuments(prev => 
          prev.map(doc => ({ ...doc, status: 'pending' as const }))
        );

        alert('모든 서류가 성공적으로 제출되었습니다. 검토까지 1-3일 정도 소요됩니다.');
        console.log('✅ 모든 서류 업로드 완료');

        // 서류 제출 성공 시 홈으로 리다이렉트
        router.push('/');

        // 검토 완료 시뮬레이션 (실제로는 관리자가 처리)
        setTimeout(() => {
          setSubmittedDocuments(prev => prev.map((doc, index) => ({
            ...doc,
            status: index === 0 ? 'rejected' : 'approved' as const,
            reason: index === 0 ? '서류가 불분명합니다. 다시 촬영해주세요.' : undefined
          })));

          const hasRejected = true;
          if (hasRejected) {
            setVerificationStatus('rejected');
            setCurrentStep(1);
            alert('일부 서류가 반려되었습니다. 반려 사유를 확인하고 다시 제출해주세요.');
          } else {
            setVerificationStatus('approved');
            setCurrentStep(3);
            alert('모든 서류가 승인되었습니다! 이제 모든 서비스를 이용하실 수 있습니다.');
          }
        }, 5000);
      } else {
        // 일부 서류 업로드 실패
        const failedNames = failedDocuments.join(', ');
        alert(`일부 서류 업로드에 실패했습니다: ${failedNames}\n실패한 서류를 다시 선택하고 재시도해주세요.`);
        console.error('❌ 일부 서류 업로드 실패:', failedDocuments);
      }

    } catch (error) {
      console.error('❌ 서류 제출 실패:', error);
      alert('서류 제출에 실패했습니다. 다시 시도해주세요.');
      setVerificationStatus('none');
      setCurrentStep(1);
      setUploadingDocuments([]);
    }
  }, [canSubmit, submittedDocuments, router]);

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