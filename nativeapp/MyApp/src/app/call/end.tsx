import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

interface CallEndParams {
  callId: string;
  callDuration: string;
}

const CallEndScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { callDuration } = route.params as CallEndParams;

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  // 상대방 정보 (mock 데이터)
  const partnerInfo = {
    name: '익명 사용자',
    age: '??',
    location: '???',
    interests: ['음악감상', '영화감상', '요리'],
  };

  const handleInstantMatch = () => {
    Alert.alert('즉시 매칭', '이 분과 다시 매칭하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '매칭하기',
        onPress: () => {
          // 같은 사람과 즉시 매칭 요청
          Alert.alert(
            '매칭 신청',
            '매칭 신청이 전송되었습니다.\n상대방이 수락하면 알림을 보내드릴게요!',
            [
              {
                text: '확인',
                onPress: () => {
                  // 홈으로 돌아가기
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'MainApp' as never }],
                  });
                },
              },
            ],
          );
        },
      },
    ]);
  };

  const handleOneOnOneMatch = () => {
    Alert.alert(
      '1:1 매칭',
      '이 상대방과 1:1 매칭을 신청하시겠습니까?\n상호 동의 시 개인 연락처가 공개됩니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '신청',
          onPress: () => {
            Alert.alert(
              '매칭 신청 완료',
              '1:1 매칭이 신청되었습니다.\n상대방이 수락하면 알림을 보내드리겠습니다.',
              [{ text: '확인' }],
            );
          },
        },
      ],
    );
  };

  const handleBackToMain = () => {
    // 홈으로 안전하게 돌아가기
    navigation.reset({
      index: 0,
      routes: [{ name: 'MainApp' as never }],
    });
  };

  const handleSubmitReview = () => {
    if (rating === 0) {
      Alert.alert('알림', '별점을 선택해주세요.');
      return;
    }

    Alert.alert('후기 등록', '후기가 등록되었습니다. 소중한 의견 감사합니다!', [
      {
        text: '확인',
        onPress: () => {
          setShowReviewForm(false);
          setRating(0);
          setReview('');
        },
      },
    ]);
  };

  const StarRating = () => (
    <View style={styles.starContainer}>
      {[1, 2, 3, 4, 5].map(star => (
        <TouchableOpacity
          key={star}
          onPress={() => setRating(star)}
          style={styles.starButton}
        >
          <Text
            style={[
              styles.star,
              star <= rating ? styles.starFilled : styles.starEmpty,
            ]}
          >
            ⭐
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Background Elements */}
        <View style={styles.backgroundElements}>
          <Text style={[styles.backgroundIcon, styles.icon1]}>💕</Text>
          <Text style={[styles.backgroundIcon, styles.icon2]}>✨</Text>
          <Text style={[styles.backgroundIcon, styles.icon3]}>🎉</Text>
          <Text style={[styles.backgroundIcon, styles.icon4]}>💫</Text>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBackToMain}
          >
            <Text style={styles.backButtonText}>← 홈으로</Text>
          </TouchableOpacity>
        </View>

        {/* Call Complete Message */}
        <View style={styles.completeSection}>
          <Text style={styles.completeIcon}>🎉</Text>
          <Text style={styles.completeTitle}>통화가 완료되었습니다!</Text>
          <Text style={styles.completeSubtitle}>
            총 통화 시간: {callDuration}
          </Text>
          <Text style={styles.completeDescription}>
            좋은 시간 보내셨나요? 아래에서 다양한 액션을 선택하실 수 있습니다.
          </Text>
        </View>

        {/* Partner Profile */}
        <View style={styles.partnerSection}>
          <Text style={styles.sectionTitle}>통화 상대방</Text>
          <View style={styles.partnerCard}>
            <View style={styles.partnerAvatar}>
              <Text style={styles.partnerAvatarText}>👤</Text>
            </View>
            <View style={styles.partnerInfo}>
              <Text style={styles.partnerName}>{partnerInfo.name}</Text>
              <Text style={styles.partnerDetails}>
                {partnerInfo.age}세 • {partnerInfo.location}
              </Text>
              <View style={styles.interestsContainer}>
                {partnerInfo.interests.map((interest, index) => (
                  <View key={index} style={styles.interestTag}>
                    <Text style={styles.interestText}>{interest}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>다음 액션</Text>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleInstantMatch}
          >
            <Text style={styles.actionIcon}>💕</Text>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>즉시 매칭</Text>
              <Text style={styles.actionDescription}>
                이 분과 다시 매칭 신청하기
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowReviewForm(!showReviewForm)}
          >
            <Text style={styles.actionIcon}>⭐</Text>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>후기 작성</Text>
              <Text style={styles.actionDescription}>
                통화 경험을 평가해주세요
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleOneOnOneMatch}
          >
            <Text style={styles.actionIcon}>💕</Text>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>1:1 매칭</Text>
              <Text style={styles.actionDescription}>
                개인 연락처 교환 신청
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Review Form */}
        {showReviewForm && (
          <View style={styles.reviewSection}>
            <Text style={styles.sectionTitle}>후기 작성</Text>
            <View style={styles.reviewForm}>
              <Text style={styles.reviewLabel}>별점 평가</Text>
              <StarRating />

              <Text style={styles.reviewLabel}>상세 후기 (선택사항)</Text>
              <TextInput
                style={styles.reviewInput}
                placeholder="통화 경험을 자유롭게 작성해주세요..."
                placeholderTextColor="#9ca3af"
                value={review}
                onChangeText={setReview}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />

              <View style={styles.reviewButtons}>
                <TouchableOpacity
                  style={styles.reviewCancelButton}
                  onPress={() => setShowReviewForm(false)}
                >
                  <Text style={styles.reviewCancelText}>취소</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.reviewSubmitButton}
                  onPress={handleSubmitReview}
                >
                  <Text style={styles.reviewSubmitText}>등록</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Back to Main */}
        <View style={styles.backToMainSection}>
          <TouchableOpacity
            style={styles.backToMainButton}
            onPress={handleBackToMain}
          >
            <Text style={styles.backToMainText}>메인으로 돌아가기</Text>
          </TouchableOpacity>
          <Text style={styles.backToMainDescription}>
            다시 88통화에 참여하거나 다른 기능을 이용하실 수 있습니다.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b', // indigo-900
  },
  scrollView: {
    flex: 1,
  },
  backgroundElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  backgroundIcon: {
    position: 'absolute',
    fontSize: 32,
    opacity: 0.1,
  },
  icon1: {
    top: 100,
    left: 40,
  },
  icon2: {
    top: 200,
    right: 50,
  },
  icon3: {
    top: 400,
    left: 30,
  },
  icon4: {
    top: 600,
    right: 40,
  },
  header: {
    padding: 16,
    paddingTop: 8,
    zIndex: 1,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  backButtonText: {
    color: '#ec4899', // pink-500
    fontSize: 16,
    fontWeight: '600',
  },
  completeSection: {
    alignItems: 'center',
    padding: 32,
    zIndex: 1,
  },
  completeIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  completeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  completeSubtitle: {
    fontSize: 18,
    color: '#ec4899', // pink-500
    fontWeight: '600',
    marginBottom: 16,
  },
  completeDescription: {
    fontSize: 16,
    color: '#d1d5db', // gray-300
    textAlign: 'center',
    lineHeight: 24,
  },
  partnerSection: {
    padding: 24,
    zIndex: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  partnerCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  partnerAvatar: {
    width: 60,
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  partnerAvatarText: {
    fontSize: 32,
    color: '#ffffff',
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  partnerDetails: {
    fontSize: 14,
    color: '#d1d5db', // gray-300
    marginBottom: 8,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  interestTag: {
    backgroundColor: 'rgba(236, 72, 153, 0.2)', // pink-500/20
    borderColor: 'rgba(236, 72, 153, 0.4)', // pink-500/40
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  interestText: {
    fontSize: 12,
    color: '#ec4899', // pink-500
    fontWeight: '500',
  },
  actionsSection: {
    padding: 24,
    zIndex: 1,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  actionIcon: {
    fontSize: 24,
    marginRight: 16,
    width: 32,
    textAlign: 'center',
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 2,
  },
  actionDescription: {
    fontSize: 14,
    color: '#d1d5db', // gray-300
  },
  reviewSection: {
    padding: 24,
    zIndex: 1,
  },
  reviewForm: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
  },
  reviewLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 12,
  },
  starContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  starButton: {
    padding: 8,
  },
  star: {
    fontSize: 32,
  },
  starFilled: {
    opacity: 1,
  },
  starEmpty: {
    opacity: 0.3,
  },
  reviewInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    color: '#ffffff',
    fontSize: 16,
    height: 100,
    marginBottom: 16,
  },
  reviewButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  reviewCancelButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  reviewCancelText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  reviewSubmitButton: {
    flex: 1,
    backgroundColor: '#ec4899', // pink-500
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  reviewSubmitText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  backToMainSection: {
    padding: 24,
    alignItems: 'center',
    zIndex: 1,
  },
  backToMainButton: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)', // blue-500/20
    borderColor: 'rgba(59, 130, 246, 0.5)', // blue-500/50
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 12,
  },
  backToMainText: {
    color: '#3b82f6', // blue-500
    fontSize: 16,
    fontWeight: '600',
  },
  backToMainDescription: {
    fontSize: 14,
    color: '#9ca3af', // gray-400
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default CallEndScreen;
