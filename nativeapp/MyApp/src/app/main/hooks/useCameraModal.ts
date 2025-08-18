// src/app/main/hooks/useCameraModal.ts
import { useState } from 'react';
import { Alert } from 'react-native';

export const useCameraModal = (isAuthenticated: boolean) => {
  const [showCameraModal, setShowCameraModal] = useState(false);

  const handleCameraClick = () => {
    if (!isAuthenticated) {
      Alert.alert('알림', '로그인이 필요한 기능입니다.');
      return;
    }

    Alert.alert(
      '사진 업로드',
      '어떤 방법으로 사진을 업로드하시겠습니까?',
      [
        {
          text: '갤러리',
          onPress: () => {
            Alert.alert('알림', '갤러리 기능은 추후 구현될 예정입니다.');
          },
        },
        {
          text: '카메라',
          onPress: () => {
            Alert.alert('알림', '카메라 기능은 추후 구현될 예정입니다.');
          },
        },
        {
          text: '취소',
          style: 'cancel',
        },
      ]
    );
  };

  const handleCloseModal = () => {
    setShowCameraModal(false);
  };

  return {
    showCameraModal,
    handleCameraClick,
    handleCloseModal,
  };
}; 