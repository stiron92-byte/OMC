// src/app/profile/hooks/useProfilePhoto.ts
import { useState, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { 
  ImagePickerResponse, 
  launchImageLibrary, 
  launchCamera, 
  MediaType,
  PhotoQuality 
} from 'react-native-image-picker';
import { httpAuth } from '../../../lib/httpClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PhotoUploadResult {
  success: boolean;
  message: string;
  photoUrl?: string;
}

export const useProfilePhoto = (onUploadSuccess?: () => void) => {
  const [uploading, setUploading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  // 이미지 피커 옵션
  const imagePickerOptions = useMemo(() => ({
    mediaType: 'photo' as MediaType,
    includeBase64: false,
    maxHeight: 2000,
    maxWidth: 2000,
    quality: 0.8 as PhotoQuality,
  }), []);

  // 프로필 사진 업로드
  const uploadProfilePhoto = useCallback(async (asset: any): Promise<PhotoUploadResult> => {
    try {
      setUploading(true);
      
      const userCode = await AsyncStorage.getItem('userCode');
      if (!userCode) {
        throw new Error('사용자 코드를 찾을 수 없습니다.');
      }

      console.log('📤 프로필 사진 업로드 시작:', {
        userCode,
        fileName: asset.fileName,
        fileSize: asset.fileSize,
        uri: asset.uri
      });

      // TODO: 실제 파일 업로드 구현 시 사용할 FormData 코드
      // FormData 생성
      // const formData = new FormData();
      // const imageFile = {
      //   uri: asset.uri,
      //   type: asset.type || 'image/jpeg',
      //   name: asset.fileName || `profile_${Date.now()}.jpg`,
      // };
      // formData.append('profile_photo', imageFile as any);
      // formData.append('user_code', userCode);

      // 임시: 더미 URL 생성 (실제로는 서버에서 파일 업로드 후 URL 반환)
      const dummyPhotoUrl = `https://example.com/profile/${userCode}_${Date.now()}.jpg`;

      // 기존 프로필 업데이트 API를 사용하여 profile_photo_url만 업데이트
      const updateData = {
        profile_photo_url: dummyPhotoUrl
      };

      console.log('📤 프로필 사진 URL 업데이트:', updateData);

      // API 호출 - 기존 프로필 업데이트 엔드포인트 사용
      const response = await httpAuth.put(`/api/v1/mypage/${userCode}/profile`, updateData);

      console.log('✅ 프로필 사진 업데이트 성공:', response.data);

      const result: PhotoUploadResult = {
        success: true,
        message: '프로필 사진이 성공적으로 업데이트되었습니다!\n(임시: 실제 파일 업로드는 백엔드 API 구현 후 활성화됩니다)',
        photoUrl: dummyPhotoUrl
      };

      Alert.alert('완료', result.message);
      
      // 성공 콜백 호출
      if (onUploadSuccess) {
        onUploadSuccess();
      }
      
      return result;

    } catch (error: any) {
      console.error('❌ 프로필 사진 업데이트 실패:', error);
      
      let errorMessage = '프로필 사진 업데이트에 실패했습니다.';
      
      if (error.response?.status === 413) {
        errorMessage = '이미지 파일이 너무 큽니다. 더 작은 이미지를 선택해주세요.';
      } else if (error.response?.status === 400) {
        errorMessage = '지원하지 않는 이미지 형식입니다.';
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = '업로드 시간이 초과되었습니다. 다시 시도해주세요.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      Alert.alert('오류', errorMessage);
      
      const result: PhotoUploadResult = {
        success: false,
        message: errorMessage
      };

      return result;
    } finally {
      setUploading(false);
    }
  }, [onUploadSuccess]);

  // 이미지 피커 응답 처리
  const handleImagePickerResponse = useCallback((response: ImagePickerResponse) => {
    console.log('📸 이미지 피커 응답:', response);

    if (response.didCancel) {
      console.log('📸 사용자가 이미지 선택을 취소했습니다.');
      return;
    }

    if (response.errorMessage) {
      console.error('📸 이미지 피커 오류:', response.errorMessage);
      Alert.alert('오류', '이미지를 가져오는 중 오류가 발생했습니다.');
      return;
    }

    if (response.assets && response.assets.length > 0) {
      const asset = response.assets[0];
      if (asset.uri) {
        console.log('📸 선택된 이미지 URI:', asset.uri);
        console.log('📸 이미지 정보:', {
          fileName: asset.fileName,
          fileSize: asset.fileSize,
          type: asset.type,
          width: asset.width,
          height: asset.height
        });
        
        setSelectedPhoto(asset.uri);
        console.log('📸 selectedPhoto 상태 업데이트 완료:', asset.uri);
        
        uploadProfilePhoto(asset);
      } else {
        console.error('📸 이미지 URI가 없습니다:', asset);
        Alert.alert('오류', '선택한 이미지의 URI를 찾을 수 없습니다.');
      }
    } else {
      console.error('📸 선택된 이미지가 없습니다:', response);
      Alert.alert('오류', '선택된 이미지가 없습니다.');
    }
  }, [uploadProfilePhoto]);

  // 카메라로 사진 촬영
  const takePhoto = useCallback(() => {
    launchCamera(imagePickerOptions, handleImagePickerResponse);
  }, [handleImagePickerResponse, imagePickerOptions]);

  // 갤러리에서 사진 선택
  const selectFromGallery = useCallback(() => {
    launchImageLibrary(imagePickerOptions, handleImagePickerResponse);
  }, [handleImagePickerResponse, imagePickerOptions]);

  // 사진 선택 옵션 표시
  const showPhotoOptions = useCallback(() => {
    Alert.alert(
      '프로필 사진 변경',
      '사진을 선택하는 방법을 선택해주세요.',
      [
        {
          text: '카메라',
          onPress: takePhoto,
        },
        {
          text: '갤러리',
          onPress: selectFromGallery,
        },
        {
          text: '취소',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  }, [takePhoto, selectFromGallery]);

  // 선택된 사진 초기화
  const clearSelectedPhoto = useCallback(() => {
    setSelectedPhoto(null);
  }, []);

  return {
    uploading,
    selectedPhoto,
    showPhotoOptions,
    takePhoto,
    selectFromGallery,
    uploadProfilePhoto,
    clearSelectedPhoto,
  };
}; 