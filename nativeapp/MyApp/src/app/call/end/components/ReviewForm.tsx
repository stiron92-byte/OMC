// src/app/call/end/components/ReviewForm.tsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
} from 'react-native';

interface ReviewFormProps {
  visible: boolean;
  rating: number;
  review: string;
  isSubmitting?: boolean;
  onRatingChange: (rating: number) => void;
  onReviewChange: (review: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export const ReviewForm = ({
  visible,
  rating,
  review,
  isSubmitting = false,
  onRatingChange,
  onReviewChange,
  onSubmit,
  onCancel,
}: ReviewFormProps) => {
  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= rating;
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => onRatingChange(i)}
          style={styles.starButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.star,
              isFilled ? styles.starFilled : styles.starEmpty,
            ]}
          >
            {isFilled ? '⭐' : '☆'}
          </Text>
        </TouchableOpacity>,
      );
    }
    return stars;
  };

  console.log('🎯 ReviewForm Modal 렌더링됨!', {
    visible,
    rating,
    review,
    isSubmitting,
  });

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.formCard}>
            <Text style={styles.title}>후기 작성</Text>

            {/* 별점 */}
            <View style={styles.ratingSection}>
              <Text style={styles.sectionTitle}>별점</Text>
              <View style={styles.starsContainer}>{renderStars()}</View>
            </View>

            {/* 후기 텍스트 */}
            <View style={styles.reviewSection}>
              <Text style={styles.sectionTitle}>후기 (선택사항)</Text>
              <TextInput
                style={styles.textInput}
                value={review}
                onChangeText={onReviewChange}
                placeholder="즐거운 통화였다면 후기를 남겨주세요..."
                placeholderTextColor="#9ca3af"
                multiline={true}
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* 버튼 */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                <Text style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.submitButton,
                  (rating === 0 || isSubmitting) && styles.submitButtonDisabled,
                ]}
                onPress={onSubmit}
                disabled={rating === 0 || isSubmitting}
              >
                <Text
                  style={[
                    styles.submitButtonText,
                    (rating === 0 || isSubmitting) &&
                      styles.submitButtonTextDisabled,
                  ]}
                >
                  {isSubmitting ? '제출 중...' : '제출'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 24,
    textAlign: 'center',
  },
  ratingSection: {
    marginBottom: 24,
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
    textAlign: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  star: {
    fontSize: 36,
  },
  starFilled: {
    color: '#fbbf24',
  },
  starEmpty: {
    color: '#d1d5db',
  },
  reviewSection: {
    marginBottom: 24,
  },
  textInput: {
    backgroundColor: '#f9fafb',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    color: '#374151',
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#ec4899',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#ec4899',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: '#d1d5db',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  submitButtonTextDisabled: {
    color: '#9ca3af',
  },
});
