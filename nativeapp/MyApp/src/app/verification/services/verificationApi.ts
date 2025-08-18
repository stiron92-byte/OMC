// src/app/verification/services/verificationApi.ts
import { httpAuth } from '../../../lib/httpClient';

// 서류 타입 정의
export type DocumentType = 'family_register' | 'resident_register' | 'marriage_certificate';

// 업로드 응답 타입
export interface DocumentUploadResponse {
  success: boolean;
  message: string;
  document_id?: string;
  file_url?: string;
}

// 서류 업로드 API
export const uploadDocument = async (
  documentType: DocumentType, 
  fileUri: string, 
  fileName: string
): Promise<DocumentUploadResponse> => {
  try {
    console.log(`📤 서류 업로드 시작 - Type: ${documentType}, File: ${fileName}`);

    // FormData 객체 생성
    const formData = new FormData();
    
    // 서류 타입 추가
    formData.append('document_type', documentType);
    
    // 파일 추가 (React Native에서 파일 업로드 형식)
    // 파일 확장자에 따른 MIME 타입 결정
    const fileExtension = fileName.toLowerCase().split('.').pop();
    let mimeType = 'image/jpeg';
    
    if (fileExtension === 'png') {
      mimeType = 'image/png';
    } else if (fileExtension === 'jpg' || fileExtension === 'jpeg') {
      mimeType = 'image/jpeg';
    }

    // React Native용 파일 객체 생성 (react-native-image-picker 형식)
    const fileObject = {
      uri: fileUri,
      type: mimeType,
      name: fileName,
    };
    
    formData.append('file', fileObject as any);

    console.log('📋 FormData 구성:', {
      document_type: documentType,
      file: {
        uri: fileUri,
        name: fileName,
        type: mimeType
      }
    });

    // 토큰 확인
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    const accessToken = await AsyncStorage.getItem('accessToken');
    console.log('🔐 토큰 확인:');
    console.log('  - 토큰 존재:', !!accessToken);
    console.log('  - 토큰 미리보기:', accessToken ? `${accessToken.substring(0, 20)}...` : 'None');
    
    if (!accessToken) {
      throw new Error('인증 토큰이 없습니다. 로그인 상태를 확인해주세요.');
    }

    console.log('🚀 API 요청 시작:', '/api/v1/document-verification/upload');
    
    // API 호출 (인증된 파일 업로드) - httpAuth.postFile 사용 (토큰과 Content-Type 자동 처리)
    const response = await httpAuth.postFile('/api/v1/document-verification/upload', formData);

    console.log('✅ 서류 업로드 성공:', response.data);

    return {
      success: true,
      message: '서류 업로드가 완료되었습니다.',
      document_id: response.data.document_id,
      file_url: response.data.file_url,
    };

  } catch (error: any) {
    console.error('❌ 서류 업로드 실패:', error);
    console.error('📋 에러 상세 정보:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      headers: error.response?.headers,
      request: error.request
    });
    
    // 에러 응답 처리
    let errorMessage = '서류 업로드에 실패했습니다.';
    
    if (error.response?.status === 422) {
      console.error('🚨 422 Validation Error:', error.response.data);
      errorMessage = error.response?.data?.message || error.response?.data?.error || '서류 형식이 올바르지 않습니다.';
    } else {
      errorMessage = error.response?.data?.message || errorMessage;
    }
    
    return {
      success: false,
      message: errorMessage,
    };
  }
};

// 여러 서류 일괄 업로드 API
export const uploadMultipleDocuments = async (
  documents: Array<{
    type: DocumentType;
    uri: string;
    fileName: string;
    fileSize?: number;
    type_mime?: string;
  }>
): Promise<{
  success: boolean;
  results: Array<DocumentUploadResponse>;
  message: string;
}> => {
  try {
    console.log(`📤 일괄 서류 업로드 시작 - ${documents.length}개 파일`);

    const uploadPromises = documents.map(doc => 
      uploadDocument(doc.type, doc.uri, doc.fileName)
    );

    const results = await Promise.all(uploadPromises);
    
    const successCount = results.filter(r => r.success).length;
    const failCount = results.length - successCount;

    console.log(`✅ 일괄 업로드 완료 - 성공: ${successCount}, 실패: ${failCount}`);

    return {
      success: failCount === 0,
      results,
      message: failCount === 0 
        ? '모든 서류 업로드가 완료되었습니다.'
        : `${successCount}개 성공, ${failCount}개 실패했습니다.`
    };

  } catch (error: any) {
    console.error('❌ 일괄 서류 업로드 실패:', error);
    
    return {
      success: false,
      results: [],
      message: '서류 업로드 중 오류가 발생했습니다.',
    };
  }
};

// 서류 업로드 상태 확인 API
export const checkDocumentStatus = async (): Promise<{
  family_register?: string;
  resident_register?: string; 
  marriage_certificate?: string;
}> => {
  try {
    const response = await httpAuth.get('/api/v1/document-verification/status');
    return response.data;
  } catch (error: any) {
    console.error('❌ 서류 상태 확인 실패:', error);
    return {};
  }
}; 