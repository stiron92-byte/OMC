// src/app/signup/matchingtest/components/TestResultScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, StatusBar } from 'react-native';

interface Guide {
  icon: string;
  title: string;
  description: string;
  bgColor: string;
  special: boolean;
}

const guides: Guide[] = [
  {
    icon: '🛡️',
    title: "보안과 진실성을 위해",
    description: "우리의 서비스는 안전하고 신뢰할 수 있는 만남을 위해 작성해주신 정보를 뒷받침하는 서류를 받고 있습니다.",
    bgColor: '#3B82F6',
    special: false
  },
  {
    icon: '📄',
    title: "서류 제출 필요",
    description: "마이페이지에서 신분증, 직업증명서 등의 인증 서류를 제출해주시면 됩니다.",
    bgColor: '#8B5CF6',
    special: false
  },
  {
    icon: '⏰',
    title: "14일 이내 제출",
    description: "서류 제출 후 검토를 거쳐 최종 가입이 완료됩니다.",
    bgColor: '#F59E0B',
    special: true
  }
];

interface ProgressStep {
  id: number;
  title: string;
  status: 'completed' | 'current' | 'pending';
  icon: string;
  bgColor: string;
}

const progressSteps: ProgressStep[] = [
  {
    id: 1,
    title: '기본 정보 작성 완료',
    status: 'completed',
    icon: '✅',
    bgColor: '#10B981'
  },
  {
    id: 2,
    title: '매칭 테스트 완료',
    status: 'completed',
    icon: '✅',
    bgColor: '#10B981'
  },
  {
    id: 3,
    title: '마이페이지에서 서류 제출',
    status: 'current',
    icon: '3',
    bgColor: '#F59E0B'
  },
  {
    id: 4,
    title: '검토 후 최종 가입 완료',
    status: 'pending',
    icon: '4',
    bgColor: '#6B7280'
  }
];

interface TestResultScreenProps {
  onRestart: () => void;
  onGoHome: () => void;
  isSubmitting?: boolean;
  submitError?: string | null;
}

export const TestResultScreen = ({ 
  onGoHome,
  isSubmitting = false,
  submitError = null
}: TestResultScreenProps) => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      <View style={styles.gradient}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Success Message */}
          <View style={styles.successContainer}>
            <View style={styles.successIcon}>
              <Text style={styles.successIconText}>✅</Text>
            </View>
            <Text style={styles.successTitle}>
              회원가입 및 매칭 테스트 완료!
            </Text>
            <Text style={styles.successSubtitle}>
              회원가입과 매칭 테스트까지{'\n'}
              모두 완료해주시느라 정말 수고하셨습니다
            </Text>
            <Text style={styles.successMessage}>
              고생해주신만큼 최선의 상대를{'\n'}
              매칭시켜드리기 위해 노력하겠습니다{'\n'}
              감사합니다
            </Text>
            
            {/* 답변 제출 상태 표시 */}
            {isSubmitting && (
              <View style={styles.statusContainer}>
                <Text style={styles.statusText}>
                  💫 답변 제출 중입니다...
                </Text>
              </View>
            )}
            
            {/* 답변 제출 오류가 있었을 때 알림 */}
            {submitError && (
              <View style={styles.warningContainer}>
                <Text style={styles.warningText}>
                  💡 참고: 답변 제출 중 일부 오류가 발생했지만, 회원가입은 성공적으로 완료되었습니다.
                </Text>
              </View>
            )}
          </View>

          {/* Guide Cards */}
          <View style={styles.guidesContainer}>
            {guides.map((guide, index) => (
              <View 
                key={index}
                style={[
                  styles.guideCard,
                  guide.special && styles.guideCardSpecial
                ]}
              >
                <View style={styles.guideContent}>
                  <View style={[styles.guideIcon, { backgroundColor: guide.bgColor }]}>
                    <Text style={styles.guideIconText}>{guide.icon}</Text>
                  </View>
                  <View style={styles.guideTextContainer}>
                    <Text style={styles.guideTitle}>{guide.title}</Text>
                    <Text style={styles.guideDescription}>{guide.description}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Progress Steps */}
          <View style={styles.progressContainer}>
            <Text style={styles.progressTitle}>다음 단계</Text>
            <View style={styles.stepsContainer}>
              {progressSteps.map((step) => (
                <View key={step.id} style={styles.stepRow}>
                  <View style={[styles.stepIcon, { backgroundColor: step.bgColor }]}>
                    <Text style={styles.stepIconText}>{step.icon}</Text>
                  </View>
                  <Text style={[
                    styles.stepTitle,
                    step.status === 'completed' && styles.stepTitleCompleted,
                    step.status === 'current' && styles.stepTitleCurrent,
                    step.status === 'pending' && styles.stepTitlePending,
                  ]}>
                    {step.title}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              onPress={onGoHome}
              style={styles.homeButton}
            >
              <Text style={styles.homeButtonText}>홈으로 이동</Text>
            </TouchableOpacity>
            <Text style={styles.infoText}>
              마이페이지는 상단 메뉴에서 확인하실 수 있습니다
            </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  gradient: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 64,
  },
  successContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  successIcon: {
    width: 80,
    height: 80,
    backgroundColor: '#10B981',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  successIconText: {
    fontSize: 40,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 16,
  },
  successSubtitle: {
    fontSize: 18,
    color: '#D1D5DB',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 16,
  },
  successMessage: {
    fontSize: 16,
    color: '#F472B6',
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  statusContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  statusText: {
    color: '#93C5FD',
    fontSize: 14,
    textAlign: 'center',
  },
  warningContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  warningText: {
    color: '#FCD34D',
    fontSize: 14,
    textAlign: 'center',
  },
  guidesContainer: {
    marginBottom: 32,
  },
  guideCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  guideCardSpecial: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  guideContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  guideIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  guideIconText: {
    fontSize: 24,
  },
  guideTextContainer: {
    flex: 1,
  },
  guideTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginBottom: 8,
  },
  guideDescription: {
    fontSize: 14,
    color: '#E5E7EB',
    lineHeight: 20,
  },
  progressContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
    marginBottom: 16,
  },
  stepsContainer: {
    gap: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepIconText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stepTitle: {
    fontSize: 14,
    flex: 1,
  },
  stepTitleCompleted: {
    color: '#D1D5DB',
  },
  stepTitleCurrent: {
    color: 'white',
  },
  stepTitlePending: {
    color: '#9CA3AF',
  },
  buttonContainer: {
    alignItems: 'center',
  },
  homeButton: {
    width: '100%',
    backgroundColor: '#EC4899',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  homeButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
}); 