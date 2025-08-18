// src/app/main/components/DocumentSubmissionBanner.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

interface DocumentSubmissionBannerProps {
  user: any;
  isAuthenticated: boolean;
}

export const DocumentSubmissionBanner = ({ user, isAuthenticated: _isAuthenticated }: DocumentSubmissionBannerProps) => {
  const [isDocumentSubmitted] = useState(false);
  const navigation = useNavigation<any>();

  console.log('DocumentSubmissionBanner - user:', user);
  console.log('DocumentSubmissionBanner - user.id:', user?.id);

  // 🔒 비로그인 사용자는 배너를 보여주지 않음
  if (!user) {
    console.log('User not authenticated, hiding DocumentSubmissionBanner');
    return null;
  }

  // 서류가 이미 제출된 경우 컴포넌트를 렌더링하지 않음
  if (isDocumentSubmitted) {
    console.log('isDocumentSubmitted is true, hiding banner');
    return null;
  }

  // stage_status에서 값 추출 - 안전한 속성 접근
  let surveyCompleted = false;
  let documentVerified = false;
  
  try {
    const stageStatus = user?.stage_info?.stage_status;
    console.log('stageStatus', stageStatus);
    surveyCompleted = stageStatus?.survey_completed || false;
    documentVerified = stageStatus?.document_verified || false;
  } catch (error) {
    console.log('Error accessing stage_status:', error);
    // 기본값 유지
  }
  
  console.log('surveyCompleted:', surveyCompleted);
  console.log('documentVerified:', documentVerified);

  // 진행률과 액션 결정
  let registrationProgress = 100; // 기본값
  let actionText = '완료됨';
  let actionHandler = () => {};
  let actionIcon = '✨';
  let titleText = '모든 단계 완료';
  let descriptionText = '모든 인증이 완료되었습니다';

  if (!surveyCompleted) {
    // 설문조사 미완료 시 50%
    registrationProgress = 50;
    actionText = '매칭 테스트 하기';
    actionHandler = () => navigation.navigate('MatchingTest');
    actionIcon = '📖';
    titleText = '매칭 테스트 필요';
    descriptionText = '매칭 테스트를 완료해야 매칭을 할 수 있어요';
  } else if (!documentVerified) {
    // 서류 미인증 시 75%
    registrationProgress = 75;
    actionText = '인증하러 가기';
    actionHandler = () => navigation.navigate('Verification');
    actionIcon = '📋';
    titleText = '서류 인증 필요';
    descriptionText = '서류 인증을 완료해야 매칭을 할 수 있어요';
  }

  // 모든 단계가 완료된 경우 컴포넌트를 렌더링하지 않음
  if (surveyCompleted && documentVerified) {
    console.log('Both survey and document completed, hiding banner');
    return null;
  }
  
  console.log('Banner should be visible now!');

  return (
    <View style={styles.container}>
      {/* 글로우 효과 */}
      <LinearGradient
        colors={['rgba(236, 72, 153, 0.15)', 'rgba(168, 85, 247, 0.15)', 'rgba(99, 102, 241, 0.15)']}
        style={styles.glowEffect}
      />
      
      {/* 메인 카드 */}
      <View style={styles.mainCard}>
        {/* 배경 패턴 */}
        <View style={styles.backgroundPattern} />

        <View style={styles.cardContent}>
          {/* 헤더 섹션 */}
          <View style={styles.header}>
            <View style={styles.leftSection}>
              <View style={styles.iconContainer}>
                <Text style={styles.mainIcon}>✨</Text>
                <View style={styles.alertBadge}>
                  <Text style={styles.alertText}>!</Text>
                </View>
              </View>
              
              <View style={styles.textSection}>
                <Text style={styles.title}>{titleText}</Text>
                <Text style={styles.description}>{descriptionText}</Text>
              </View>
            </View>

            <View style={styles.progressSection}>
              <Text style={styles.progressNumber}>{registrationProgress}%</Text>
              <Text style={styles.progressLabel}>진행률</Text>
            </View>
          </View>

          {/* 진행률 바 */}
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBackground}>
              <View 
                style={[
                  styles.progressBarFill,
                  { width: `${registrationProgress}%` }
                ]}
              />
            </View>
          </View>

          {/* 액션 버튼 */}
          <TouchableOpacity
            onPress={actionHandler}
            style={styles.actionButton}
          >
            <LinearGradient
              colors={['#ec4899', '#a855f7', '#6366f1']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <View style={styles.buttonContent}>
                <Text style={styles.buttonIcon}>{actionIcon}</Text>
                <Text style={styles.buttonText}>{actionText}</Text>
                <Text style={styles.buttonArrow}>→</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      {/* 추가 장식 요소 */}
      <View style={[styles.decorativeDot, styles.dot1]} />
      <View style={[styles.decorativeDot, styles.dot2]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
    marginTop: 24,
    position: 'relative',
  },
  glowEffect: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    opacity: 0.5,
  },
  mainCard: {
    backgroundColor: 'rgba(236, 72, 153, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 80,
    height: 80,
    backgroundColor: 'rgba(236, 72, 153, 0.1)',
    borderRadius: 40,
    transform: [{ translateY: -32 }, { translateX: 32 }],
  },
  cardContent: {
    position: 'relative',
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    position: 'relative',
    width: 40,
    height: 40,
    backgroundColor: 'rgba(236, 72, 153, 0.8)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  mainIcon: {
    fontSize: 20,
    color: '#ffffff',
  },
  alertBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    backgroundColor: '#f59e0b',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  textSection: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    color: '#d1d5db',
  },
  progressSection: {
    alignItems: 'flex-end',
  },
  progressNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  progressLabel: {
    fontSize: 12,
    color: '#9ca3af',
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#ec4899',
    borderRadius: 4,
  },
  actionButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  buttonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  buttonArrow: {
    fontSize: 16,
    color: '#ffffff',
    marginLeft: 8,
  },
  decorativeDot: {
    position: 'absolute',
    backgroundColor: '#ec4899',
    borderRadius: 10,
  },
  dot1: {
    top: 8,
    right: 16,
    width: 6,
    height: 6,
  },
  dot2: {
    bottom: 16,
    left: 8,
    width: 4,
    height: 4,
    backgroundColor: '#a855f7',
  },
}); 