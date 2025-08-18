// src/app/verification/components/DocumentUploadSection.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Image } from 'react-native';
import { launchImageLibrary, launchCamera, ImagePickerResponse, MediaType } from 'react-native-image-picker';

interface DocumentUploadSectionProps {
  submittedDocuments: any[];
  uploadingDocuments: string[];
  onDocumentUpload: (documentType: string, file: any) => void;
  onDocumentDelete: (documentType: string) => void;
}

const requiredDocuments = [
  {
    id: 'family_register',
    title: '가족관계증명서',
    description: '본인 기준 상세 가족관계증명서',
    icon: '👨‍👩‍👧‍👦',
    required: true,
  },
  {
    id: 'resident_register',
    title: '주민등록등본',
    description: '세대주 및 세대원이 기재된 주민등록등본',
    icon: '🏠',
    required: true,
  },
  {
    id: 'marriage_certificate',
    title: '혼인관계증명서',
    description: '혼인신고접수증명서 또는 혼인관계증명서',
    icon: '💒',
    required: false,
  }
];

export const DocumentUploadSection = ({
  submittedDocuments,
  uploadingDocuments,
  onDocumentUpload,
  onDocumentDelete
}: DocumentUploadSectionProps) => {
  
  const imagePickerOptions = {
    mediaType: 'photo' as MediaType,
    includeBase64: false,
    maxHeight: 2000,
    maxWidth: 2000,
  };

  const handleCameraLaunch = (docType: any) => {
    launchCamera(imagePickerOptions, (response: ImagePickerResponse) => {
      if (response.didCancel || response.errorMessage) {
        console.log('카메라 촬영 취소 또는 오류:', response.errorMessage);
        return;
      }

      if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        console.log('📷 카메라로 촬영한 이미지:', asset);
        onDocumentUpload(docType.id, asset);
      }
    });
  };

  const handleGalleryLaunch = (docType: any) => {
    launchImageLibrary(imagePickerOptions, (response: ImagePickerResponse) => {
      if (response.didCancel || response.errorMessage) {
        console.log('갤러리 선택 취소 또는 오류:', response.errorMessage);
        return;
      }

      if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        console.log('🖼️ 갤러리에서 선택한 이미지:', asset);
        onDocumentUpload(docType.id, asset);
      }
    });
  };

  const handleUpload = (docType: any) => {
    Alert.alert(
      '서류 업로드',
      '어떤 방법으로 서류를 업로드하시겠습니까?',
      [
        {
          text: '카메라',
          onPress: () => handleCameraLaunch(docType),
        },
        {
          text: '갤러리',
          onPress: () => handleGalleryLaunch(docType),
        },
        {
          text: '취소',
          style: 'cancel',
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>제출 서류</Text>
        <Text style={styles.subtitle}>* 필수 서류는 반드시 제출해주세요</Text>
      </View>

      <View style={styles.documentList}>
        {requiredDocuments.map((docType) => {
          const submitted = submittedDocuments.find(doc => doc.type === docType.id);
          const isUploading = uploadingDocuments.includes(docType.id);

          return (
            <View key={docType.id} style={styles.documentCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.documentIcon}>{docType.icon}</Text>
                <View style={styles.cardContent}>
                  <View style={styles.titleRow}>
                    <Text style={styles.documentTitle}>{docType.title}</Text>
                    {docType.required && (
                      <View style={styles.requiredBadge}>
                        <Text style={styles.requiredText}>필수</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.documentDescription}>{docType.description}</Text>
                </View>
              </View>

              {submitted ? (
                <View style={styles.uploadedContainer}>
                  {/* 이미지 미리보기 */}
                  <View style={styles.imagePreviewContainer}>
                    <Image 
                      source={{ uri: submitted.fileUrl }} 
                      style={styles.imagePreview}
                      resizeMode="cover"
                    />
                    <View style={styles.imageInfo}>
                      <Text style={styles.uploadedText}>업로드 완료</Text>
                      <Text style={styles.fileName}>{submitted.fileName}</Text>
                    </View>
                  </View>
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => onDocumentDelete(docType.id)}
                  >
                    <Text style={styles.deleteText}>삭제</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity 
                  style={styles.uploadButton}
                  onPress={() => handleUpload(docType)}
                  disabled={isUploading}
                >
                  <Text style={styles.uploadButtonText}>
                    {isUploading ? '업로드 중...' : '업로드'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 14,
    color: '#ec4899', // pink-400
    fontWeight: '500',
  },
  documentList: {
    gap: 16,
  },
  documentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  documentIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  documentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginRight: 8,
  },
  requiredBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  requiredText: {
    fontSize: 10,
    color: '#fca5a5',
  },
  documentDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  uploadedContainer: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  imagePreviewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  imagePreview: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  imageInfo: {
    flex: 1,
  },
  uploadedText: {
    color: '#4ade80',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  fileName: {
    color: '#86efac',
    fontSize: 12,
  },
  deleteButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-end',
  },
  deleteText: {
    color: '#fca5a5',
    fontSize: 12,
  },
  uploadButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  uploadButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
}); 