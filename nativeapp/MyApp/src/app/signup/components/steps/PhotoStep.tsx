import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { launchImageLibrary, launchCamera, ImagePickerResponse, MediaType } from 'react-native-image-picker';

interface PhotoStepProps {
  formData: Record<string, unknown>;
  onInputChange: (field: string, value: unknown) => void;
  onNextStep: () => void;
}

export const PhotoStep = ({ formData, onInputChange, onNextStep }: PhotoStepProps) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(formData.profilePhoto as string || null);
  const [_isUploading, _setIsUploading] = useState(false);

  const showImagePicker = () => {
    Alert.alert(
      '프로필 사진 선택',
      '사진을 어떻게 추가하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        { text: '카메라로 촬영', onPress: openCamera },
        { text: '앨범에서 선택', onPress: openGallery },
      ],
      { cancelable: true }
    );
  };

  const openCamera = () => {
    const options = {
      mediaType: 'photo' as MediaType,
      maxWidth: 800,
      maxHeight: 800,
      includeBase64: false,
    };

    launchCamera(options, handleImageResponse);
  };

  const openGallery = () => {
    const options = {
      mediaType: 'photo' as MediaType,
      maxWidth: 800,
      maxHeight: 800,
      includeBase64: false,
      selectionLimit: 1,
    };

    launchImageLibrary(options, handleImageResponse);
  };

  const handleImageResponse = (response: ImagePickerResponse) => {
    console.log('📸 이미지 선택 응답:', response);

    if (response.didCancel) {
      console.log('📸 사용자가 이미지 선택을 취소했습니다');
      return;
    }

    if (response.errorMessage) {
      console.error('📸 이미지 선택 에러:', response.errorMessage);
      Alert.alert('오류', '이미지를 선택하는 중 오류가 발생했습니다.');
      return;
    }

    if (response.assets && response.assets.length > 0) {
      const asset = response.assets[0];
      console.log('📸 선택된 이미지:', asset);

      if (asset.uri) {
        setSelectedImage(asset.uri);
        onInputChange('profilePhoto', asset.uri);
        // TODO: 실제 서버 업로드 구현 필요
        console.log('📸 프로필 사진 설정:', asset.uri);
      }
    }
  };

  const removePhoto = () => {
    Alert.alert(
      '사진 삭제',
      '선택한 사진을 삭제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        { 
          text: '삭제', 
          style: 'destructive',
          onPress: () => {
            setSelectedImage(null);
            onInputChange('profilePhoto', null);
            console.log('📸 프로필 사진 삭제');
          }
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.photoContainer}>
        {selectedImage ? (
          <TouchableOpacity style={styles.imageWrapper} onPress={showImagePicker}>
            <Image source={{ uri: selectedImage }} style={styles.previewImage} />
            <View style={styles.imageOverlay}>
              <Text style={styles.imageOverlayText}>📸 변경</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.placeholderContainer} onPress={showImagePicker}>
            <Text style={styles.placeholderIcon}>📸</Text>
            <Text style={styles.placeholderText}>프로필 사진 추가</Text>
            <Text style={styles.placeholderSubText}>탭하여 사진을 선택하세요</Text>
          </TouchableOpacity>
        )}
      </View>

      {selectedImage && (
        <TouchableOpacity style={styles.removeButton} onPress={removePhoto}>
          <Text style={styles.removeButtonText}>🗑️ 사진 삭제</Text>
        </TouchableOpacity>
      )}

      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          💡 좋은 프로필 사진을 위한 팁:
        </Text>
        <Text style={styles.infoItem}>• 밝은 곳에서 촬영하세요</Text>
        <Text style={styles.infoItem}>• 얼굴이 잘 보이도록 찍어주세요</Text>
        <Text style={styles.infoItem}>• 자연스러운 표정을 지어주세요</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.skipButton]} 
          onPress={() => {
            console.log('📸 프로필 사진 건너뛰기');
            onNextStep();
          }}
        >
          <Text style={styles.skipButtonText}>건너뛰기</Text>
        </TouchableOpacity>

        {selectedImage && (
          <TouchableOpacity 
            style={[styles.nextButton, _isUploading && styles.disabledButton]} 
            onPress={() => {
              console.log('📸 프로필 사진과 함께 다음 단계로');
              onNextStep();
            }}
            disabled={_isUploading}
          >
            <Text style={styles.nextButtonText}>
              {_isUploading ? '업로드 중...' : '다음 단계'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  placeholderContainer: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: 10,
  },
  placeholderText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 5,
  },
  placeholderSubText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  imageWrapper: {
    position: 'relative',
    width: 200,
    height: 200,
    borderRadius: 100,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 100,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 8,
    alignItems: 'center',
  },
  imageOverlayText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  removeButton: {
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
    marginBottom: 30,
  },
  removeButtonText: {
    color: '#ff3b30',
    fontSize: 16,
    fontWeight: '500',
  },
  infoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 30,
  },
  infoText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  infoItem: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginBottom: 5,
    paddingLeft: 5,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 'auto',
  },
  skipButton: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  skipButtonText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    fontWeight: '500',
  },
  nextButton: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: '#ec4899',
    borderRadius: 12,
    alignItems: 'center',
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#6b7280',
  },
}); 