// src/app/verification/hooks/useVerification.ts
import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { uploadMultipleDocuments, DocumentType } from '../services/verificationApi';

interface SubmittedDocument {
  type: string;
  fileName: string;
  fileUrl: string;
  imageAsset?: any; // react-native-image-picker의 ImagePickerResponse 저장
  status: 'selected' | 'uploading' | 'uploaded' | 'pending' | 'approved' | 'rejected';
  reason?: string;
  uploadedAt?: Date;
}

export const useVerification = (onSuccess?: () => void) => {
  const [currentStep, setCurrentStep] = useState(1); // 1: 업로드, 2: 검토, 3: 완료
  const [submittedDocuments, setSubmittedDocuments] = useState<SubmittedDocument[]>([]);
  const [uploadingDocuments, _setUploadingDocuments] = useState<string[]>([]);
  const [verificationStatus, setVerificationStatus] = useState<'none' | 'submitted' | 'reviewing' | 'approved' | 'rejected'>('none');

  // 필수 서류 체크
  const requiredDocumentTypes = ['family_register', 'resident_register'];
  const hasAllRequiredDocuments = requiredDocumentTypes.every(type => 
    submittedDocuments.some(doc => doc.type === type && ['selected', 'uploaded', 'approved'].includes(doc.status))
  );

  const canSubmit = hasAllRequiredDocuments && uploadingDocuments.length === 0;

  // 서류 업로드 처리
  const handleDocumentUpload = useCallback(async (documentType: string, imageAsset: any) => {
    try {
      console.log(`📁 ${documentType} 서류 업로드:`, imageAsset);

      if (!imageAsset || !imageAsset.uri) {
        Alert.alert('오류', '이미지를 선택할 수 없습니다.');
        return;
      }

      // 선택된 파일을 로컬 상태에 저장 (실제 업로드는 전체 제출 시)
      const newDocument: SubmittedDocument = {
        type: documentType,
        fileName: imageAsset.fileName || `${documentType}_${Date.now()}.jpg`,
        fileUrl: imageAsset.uri, // 미리보기용 URI
        imageAsset: imageAsset, // 실제 업로드용 데이터 저장
        status: 'selected'
      };

      // 기존 같은 타입 서류 제거 후 새 서류 추가
      setSubmittedDocuments(prev => [
        ...prev.filter(doc => doc.type !== documentType),
        newDocument
      ]);

      console.log(`✅ ${documentType} 서류 선택 완료:`, {
        fileName: newDocument.fileName,
        uri: newDocument.fileUrl,
        fileSize: imageAsset.fileSize
      });
      
    } catch (error) {
      console.error('❌ 서류 업로드 실패:', error);
      Alert.alert('오류', '서류 업로드에 실패했습니다. 다시 시도해주세요.');
    }
  }, []);

  // 서류 삭제
  const handleDocumentDelete = useCallback((documentType: string) => {
    setSubmittedDocuments(prev => prev.filter(doc => doc.type !== documentType));
    console.log(`🗑️ ${documentType} 서류 삭제 완료`);
  }, []);

  // 전체 제출
  const handleSubmitAll = useCallback(() => {
    if (!canSubmit) {
      Alert.alert('알림', '필수 서류를 모두 업로드해주세요.');
      return;
    }

    Alert.alert(
      '서류 제출',
      '모든 서류를 제출하시겠습니까?',
      [
        {
          text: '취소',
          style: 'cancel'
        },
        {
          text: '제출',
          onPress: async () => {
            try {
              // 업로드할 서류 목록 준비 (실제 imageAsset 데이터 사용)
              const documentsToUpload = submittedDocuments
                .filter(doc => doc.status === 'selected' && doc.imageAsset)
                .map(doc => ({
                  type: doc.type as DocumentType,
                  uri: doc.imageAsset.uri,
                  fileName: doc.imageAsset.fileName || doc.fileName,
                  fileSize: doc.imageAsset.fileSize,
                  type_mime: doc.imageAsset.type || 'image/jpeg',
                }));

              console.log('📋 서류 제출 시작:', documentsToUpload);

              // 실제 서버 업로드 실행
              const uploadResult = await uploadMultipleDocuments(documentsToUpload);

              if (uploadResult.success) {
                setVerificationStatus('submitted');
                setCurrentStep(2);
                
                // 성공 알림 후 홈으로 이동
                Alert.alert(
                  '완료', 
                  uploadResult.message + ' 검토까지 1-3일 정도 소요됩니다.',
                  [
                    {
                      text: '확인',
                      onPress: () => {
                        console.log('✅ 서류 제출 완료 - 홈으로 이동');
                        // 성공 콜백 호출
                        if (onSuccess) {
                          onSuccess();
                        }
                      }
                    }
                  ]
                );
              } else {
                Alert.alert('업로드 실패', uploadResult.message);
              }

            } catch (error) {
              console.error('❌ 서류 제출 중 오류:', error);
              Alert.alert('오류', '서류 제출 중 오류가 발생했습니다. 다시 시도해주세요.');
            }
          }
        }
      ]
    );
  }, [canSubmit, submittedDocuments, onSuccess]);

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