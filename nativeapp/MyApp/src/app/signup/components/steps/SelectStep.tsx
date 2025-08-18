// src/app/signup/components/steps/SelectStep.tsx - 선택 스텝 컴포넌트
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

interface SelectStepProps {
  stepData: {
    field?: string | number;
    options?: Array<{ display: string; value: string; code?: string }>;
    [key: string]: unknown;
  };
  formData: Record<string, unknown>;
  onInputChange: (field: string, value: unknown) => void;
  onNextStep: () => void;
  onNextStepForSelect?: () => void; // SelectStep 전용 함수
  forceValidateField?: (field: string) => Promise<boolean>;
  isStepComplete?: boolean;
}

export const SelectStep = ({
  stepData,
  formData,
  onInputChange,
  onNextStep,
  onNextStepForSelect,
  forceValidateField: _forceValidateField,
  isStepComplete: _isStepComplete,
}: SelectStepProps) => {
  const field = String(stepData.field);
  const rawOptions = stepData.options || [];

  // 옵션 유효성 검사 및 중복 제거
  const validOptions = rawOptions.filter((option, index, arr) => {
    // 유효한 옵션인지 확인
    const isValid =
      option &&
      typeof option.display === 'string' &&
      typeof option.value === 'string' &&
      option.display.trim() !== '' &&
      option.value.trim() !== '';

    if (!isValid) {
      console.warn(`⚠️ ${field} 필드에 유효하지 않은 옵션:`, option);
      return false;
    }

    // 중복 value 확인
    const firstIndex = arr.findIndex(item => item.value === option.value);
    if (firstIndex !== index) {
      console.warn(`⚠️ ${field} 필드에 중복된 value:`, option.value);
      return false;
    }

    return true;
  });

  // 이상형 모드일 때는 이상형 필드만 참조 (개인정보와 별개)
  const selectedValue = (() => {
    if (stepData.isIdealMode) {
      // 이상형 모드: 해당 이상형 필드에서만 값 가져오기 (개인정보 필드는 무시)
      return (formData[field] as string) || '';
    } else {
      // 개인정보 모드: 기존 값 유지
      return (formData[field] as string) || '';
    }
  })();

  console.log(`🔍 SelectStep ${field} (이상형모드: ${stepData.isIdealMode})`, {
    selectedValue,
    formDataValue: formData[field],
    isIdealMode: stepData.isIdealMode,
  });

  const handleSelect = (value: string) => {
    console.log(`🔧 ${field} 선택:`, value);
    onInputChange(field, value);

    // 이상형 모드와 개인정보 모드 모두에서 자동으로 다음 단계로 이동
    console.log(
      `🔍 ${
        stepData.isIdealMode ? '이상형' : '개인정보'
      } 모드 - 자동 이동: ${field} = ${value}`
    );

    // 짧은 지연 후 자동 이동 (상태 업데이트 시간 확보)
    setTimeout(() => {
      // SelectStep 전용 함수가 있으면 그것을 사용, 없으면 기본 onNextStep 사용
      if (onNextStepForSelect) {
        onNextStepForSelect();
      } else {
        onNextStep();
      }
    }, 200);
  };

  // 디버깅 로그
  console.log(
    `🔍 ${field} - 선택된 값: "${selectedValue}", 옵션 수: ${validOptions.length}`,
  );

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.optionsContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {validOptions.map((option, index) => {
          const isSelected = selectedValue === option.value;
          const uniqueKey = `${field}-${option.value}-${index}`; // 더 고유한 key

          // 개별 옵션 선택 상태 로그
          if (isSelected) {
            console.log(
              `✅ ${field} - "${option.display}" 선택됨 (value: "${option.value}")`,
            );
          }

          return (
            <TouchableOpacity
              key={uniqueKey}
              style={[
                styles.optionButton,
                isSelected && styles.optionButtonSelected,
              ]}
              onPress={() => handleSelect(option.value)}
            >
              <Text
                style={[
                  styles.optionText,
                  isSelected && styles.optionTextSelected,
                ]}
              >
                {option.display}
              </Text>
              {isSelected && (
                <View style={styles.checkmark}>
                  <Text style={styles.checkmarkText}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    zIndex: 1,
  },
  scrollView: {
    flex: 1,
  },
  optionsContainer: {
    paddingBottom: 20,
    paddingTop: 10,
    zIndex: 2,
  },
  optionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 24,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 60,
    zIndex: 3,
    elevation: 3, // Android shadow/elevation
  },
  optionButtonSelected: {
    backgroundColor: 'rgba(244, 114, 182, 0.2)',
    borderColor: '#F472B6',
  },
  optionText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  optionTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
  checkmark: {
    width: 24,
    height: 24,
    backgroundColor: '#F472B6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});