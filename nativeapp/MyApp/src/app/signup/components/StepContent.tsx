// src/app/signup/components/StepContent.tsx - 회원가입 스텝 컨텐츠
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { InputStep } from './steps/InputStep';
import { SelectStep } from './steps/SelectStep';
import { LocationStep } from './steps/LocationStep';
import { JobStep } from './steps/JobStep';
import { KeywordsStep } from './steps/KeywordsStep';
import { PhotoStep } from './steps/PhotoStep';
import { TermsStep } from './steps/TermsStep';
// TODO: 나머지 step 컴포넌트들 import 추가 예정

interface StepContentProps {
  currentStepData: {
    type: string;
    question: string;
    icon: string;
    placeholder?: string;
    subtitle?: string;
    field?: string | number;
    options?: Array<{ display: string; value: string }>;
    provinces?: string[];
    [key: string]: unknown;
  };
  currentStep: number;
  totalSteps: number;
  formData: Record<string, unknown> & {
    idealKeywords?: string[];
  };
  errors: Record<string, string | null>;
  forceValidateField: (field: string) => Promise<boolean>;
  showPassword: boolean;
  showConfirmPassword: boolean;
  isCheckingId?: boolean;
  isCheckingNickname?: boolean;
  isSubmitting?: boolean;
  error?: string | null;
  onInputChange: (field: string, value: unknown) => void;
  onKeywordToggle: (keywordId: string) => void;
  onNextStep: () => void;
  onNextStepForSelect?: () => void; // SelectStep 전용 함수
  onTogglePassword: () => void;
  onToggleConfirmPassword: () => void;
  isStepComplete: boolean;
}

export const StepContent = ({
  currentStepData,
  currentStep,
  totalSteps,
  formData,
  showPassword,
  showConfirmPassword,
  isCheckingId = false,
  isCheckingNickname = false,
  errors,
  forceValidateField,
  isSubmitting = false,
  error = null,
  onInputChange,
  onKeywordToggle,
  onNextStep,
  onNextStepForSelect,
  onTogglePassword,
  onToggleConfirmPassword,
  isStepComplete,
}: StepContentProps) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const questionRef = useRef<View>(null);
  const progress = ((currentStep + 1) / totalSteps) * 100;

  // 스텝이 변경될 때마다 질문 영역으로 스크롤
  useEffect(() => {
    if (questionRef.current && scrollViewRef.current) {
      // 짧은 지연 후 스크롤 (레이아웃 완료 후)
      setTimeout(() => {
        questionRef.current?.measureLayout(
          scrollViewRef.current as any,
          (x, y) => {
            scrollViewRef.current?.scrollTo({
              y: Math.max(0, y - 50), // 질문 위쪽 여백 50px
              animated: true,
            });
          },
          () => {
            // measureLayout 실패 시 기본 스크롤
            scrollViewRef.current?.scrollTo({
              y: 0,
              animated: true,
            });
          },
        );
      }, 100);
    }
  }, [currentStep, currentStepData.id]);

  // currentStepData가 undefined인 경우 방어 처리
  if (!currentStepData) {
    console.error('❌ currentStepData가 undefined입니다:', {
      currentStep,
      totalSteps,
      formDataKeys: Object.keys(formData),
    });

    return (
      <View style={styles.container}>
        <View style={styles.fallbackContainer}>
          <Text style={styles.fallbackText}>단계 데이터를 불러오는 중...</Text>
          <Text style={styles.fallbackSubtext}>
            단계: {currentStep + 1}/{totalSteps}
          </Text>
        </View>
      </View>
    );
  }

  const renderStepContent = () => {
    console.log('🔍 StepContent 렌더링:', {
      id: currentStepData.id,
      type: currentStepData.type,
      isIdealMode: currentStepData.isIdealMode,
      question: currentStepData.question,
    });

    // 로딩 타입 처리
    if (currentStepData.type === 'loading') {
      return (
        <View style={styles.fallbackContainer}>
          <Text style={styles.fallbackText}>데이터를 불러오는 중...</Text>
          <Text style={styles.fallbackSubtext}>잠시만 기다려주세요</Text>
        </View>
      );
    }

    // 기본 input 타입들 (text, password, tel, number 등)
    if (['text', 'password', 'tel', 'number'].includes(currentStepData.type)) {
      return (
        <InputStep
          stepData={currentStepData}
          formData={formData}
          errors={errors}
          forceValidateField={forceValidateField}
          showPassword={showPassword}
          showConfirmPassword={showConfirmPassword}
          isCheckingId={isCheckingId}
          isCheckingNickname={isCheckingNickname}
          onInputChange={onInputChange}
          onTogglePassword={onTogglePassword}
          onToggleConfirmPassword={onToggleConfirmPassword}
          onNextStep={onNextStep}
          isStepComplete={isStepComplete}
          isLastStep={currentStep === totalSteps - 1}
        />
      );
    }

    // 선택 타입들 (select)
    if (currentStepData.type === 'select') {
      // 이상형 단계에서 formData 디버깅
      if (currentStepData.isIdealMode && currentStepData.field) {
        const fieldName = String(currentStepData.field);
        console.log(`🔍 이상형 단계 [${fieldName}] formData:`, {
          currentField: formData[fieldName],
          allIdealFields: Object.keys(formData).filter(key =>
            key.startsWith('ideal_'),
          ),
          personalData: {
            height: formData.height,
            religion: formData.religion,
            education: formData.education,
            location: formData.location,
            job: formData.job,
            smoking: formData.smoking,
            drinking: formData.drinking,
            maritalStatus: formData.maritalStatus,
            children: formData.children,
            income: formData.income,
          },
        });
      }

      return (
        <SelectStep
          stepData={currentStepData}
          formData={formData}
          onInputChange={onInputChange}
          onNextStep={onNextStep}
          forceValidateField={forceValidateField}
          isStepComplete={isStepComplete}
          onNextStepForSelect={onNextStepForSelect}
        />
      );
    }

    // 거주지 선택 (location)
    if (currentStepData.type === 'location') {
      return (
        <LocationStep
          stepData={currentStepData}
          formData={formData}
          onInputChange={onInputChange}
          onNextStep={onNextStep}
          forceValidateField={forceValidateField}
          isStepComplete={isStepComplete}
          onNextStepForSelect={onNextStepForSelect}
        />
      );
    }

    // 직업 선택 (job)
    if (currentStepData.type === 'job') {
      return (
        <JobStep
          stepData={currentStepData}
          formData={formData}
          onInputChange={onInputChange}
          onNextStep={onNextStep}
          forceValidateField={forceValidateField}
          isStepComplete={isStepComplete}
          onNextStepForSelect={onNextStepForSelect}
        />
      );
    }

    // 키워드 선택 (keywords)
    if (currentStepData.type === 'keywords') {
      return (
        <KeywordsStep
          stepData={currentStepData}
          formData={formData}
          onKeywordToggle={onKeywordToggle}
          onInputChange={onInputChange}
          onNextStep={onNextStep}
          forceValidateField={forceValidateField}
          isStepComplete={isStepComplete}
          onNextStepForSelect={onNextStepForSelect}
        />
      );
    }

    // 프로필 사진 타입 처리
    if (currentStepData.type === 'photo') {
      return (
        <PhotoStep
          formData={formData}
          onInputChange={onInputChange}
          onNextStep={onNextStep}
        />
      );
    }

    // 약관동의 타입 처리
    if (currentStepData.type === 'terms') {
      return (
        <TermsStep
          formData={formData}
          onInputChange={onInputChange}
          onNextStep={onNextStep}
          isSubmitting={isSubmitting || false}
        />
      );
    }

    // 기본 fallback - 이상형 단계 포함
    console.log('⚠️ Fallback 처리:', currentStepData.type, currentStepData.id);
    return (
      <View style={styles.fallbackContainer}>
        <Text style={styles.fallbackText}>
          {currentStepData.type} 타입의 스텝 컴포넌트를 준비 중입니다...
        </Text>
        <Text style={styles.fallbackSubtext}>
          단계 ID: {String(currentStepData.id)}
        </Text>
        <Text style={styles.fallbackSubtext}>
          질문: {String(currentStepData.question)}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          ['text', 'password', 'tel', 'number', 'select'].includes(
            currentStepData.type,
          ) && styles.contentContainerInput,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="never"
      >
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>
        </View>

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Question Section */}
        <View
          ref={questionRef}
          style={[
            styles.questionContainer,
            ['location', 'job', 'keywords'].includes(currentStepData.type) &&
              styles.questionContainerCompact,
          ]}
        >
          <Text
            style={[
              styles.icon,
              ['location', 'job', 'keywords'].includes(currentStepData.type) &&
                styles.iconCompact,
            ]}
          >
            {currentStepData.icon}
          </Text>
          <Text
            style={[
              styles.question,
              ['location', 'job', 'keywords'].includes(currentStepData.type) &&
                styles.questionCompact,
            ]}
          >
            {currentStepData.question}
          </Text>
          {currentStepData.subtitle && (
            <Text style={styles.subtitle}>{currentStepData.subtitle}</Text>
          )}
          {currentStepData.placeholder &&
            ![
              'select',
              'location',
              'job',
              'education',
              'income',
              'maritalStatus',
              'hasChildren',
              'religion',
              'smoking',
              'drinking',
              'height',
              'weight',
              'keywords',
            ].includes(currentStepData.type) && (
              <Text style={styles.placeholder}>
                {currentStepData.placeholder}
              </Text>
            )}
        </View>

        {/* Step Content */}
        <View
          style={[
            styles.stepContentContainer,
            ['location', 'job', 'keywords'].includes(currentStepData.type) &&
              styles.stepContentContainerCompact,
          ]}
        >
          {renderStepContent()}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  contentContainerInput: {
    justifyContent: 'flex-start',
    paddingTop: 5,
    paddingBottom: 5,
  },
  progressContainer: {
    marginBottom: 32,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#F472B6', // Pink gradient approximation
    borderRadius: 4,
  },
  errorContainer: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: 8,
  },
  errorText: {
    color: 'rgba(254, 202, 202, 1)',
    fontSize: 14,
    textAlign: 'center',
  },
  questionContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 60,
    minHeight: 200,
  },
  questionContainerCompact: {
    minHeight: 150, // Adjusted for compact layout
  },
  icon: {
    fontSize: 60,
    marginBottom: 24,
  },
  iconCompact: {
    fontSize: 40, // Adjusted for compact layout
    marginBottom: 16,
  },
  question: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 16,
  },
  questionCompact: {
    fontSize: 24, // Adjusted for compact layout
    lineHeight: 32, // Adjusted for compact layout
  },
  subtitle: {
    color: 'rgba(209, 213, 219, 1)',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  placeholder: {
    color: 'rgba(209, 213, 219, 1)',
    fontSize: 18,
    textAlign: 'center',
  },
  stepContentContainer: {
    paddingHorizontal: 16,
  },
  stepContentContainerCompact: {
    paddingHorizontal: 0, // No horizontal padding for compact layout
  },
  fallbackContainer: {
    padding: 20,
    alignItems: 'center',
  },
  fallbackText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 16,
    textAlign: 'center',
  },
  fallbackSubtext: {
    color: 'rgba(209, 213, 219, 1)',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});
