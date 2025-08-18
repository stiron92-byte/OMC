import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';

interface TermsStepProps {
  formData: {
    serviceAgree?: boolean;
    privacyAgree?: boolean;
    marketingAgree?: boolean;
    [key: string]: unknown;
  };
  onInputChange: (field: string, value: boolean) => void;
  onNextStep: () => void;
  isSubmitting?: boolean;
}

const termsItems = [
  { id: 'serviceAgree', label: '서비스 이용약관 동의', required: true },
  { id: 'privacyAgree', label: '개인정보 수집 및 이용 동의', required: true },
  { id: 'marketingAgree', label: '마케팅 정보 수신 동의', required: false }
];

export const TermsStep = ({ formData, onInputChange, onNextStep, isSubmitting = false }: TermsStepProps) => {
  console.log('📋 TermsStep formData:', formData);
  console.log('📋 privacyAgree 값:', formData.privacyAgree);
  console.log('📋 serviceAgree 값:', formData.serviceAgree);
  
  const handleTermsClick = (itemId: string) => {
    // 제출 중일 때는 클릭 비활성화
    if (isSubmitting) return;
    
    const currentValue = formData[itemId as keyof typeof formData] as boolean;
    const newValue = !currentValue;
    
    console.log(`📋 ${itemId} 클릭: ${currentValue} → ${newValue}`);
    onInputChange(itemId, newValue);
  };

  // 필수 약관이 모두 동의되었는지 확인
  const isAllRequiredAgreed = formData.serviceAgree && formData.privacyAgree;
  
  return (
    <View style={styles.container}>
      {termsItems.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[
            styles.termsItem,
            isSubmitting && styles.disabledItem
          ]}
          onPress={() => handleTermsClick(item.id)}
          disabled={isSubmitting}
          activeOpacity={0.7}
        >
          <View style={styles.checkboxContainer}>
            <View style={[
              styles.checkbox,
              (formData[item.id as keyof typeof formData] as boolean) && styles.checkedCheckbox
            ]}>
              {(formData[item.id as keyof typeof formData] as boolean) && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </View>
          </View>
          
          <View style={styles.labelContainer}>
            <Text style={[
              styles.label,
              item.required ? styles.requiredLabel : styles.optionalLabel
            ]}>
              {item.label}
            </Text>
            <Text style={[
              styles.labelType,
              item.required ? styles.requiredType : styles.optionalType
            ]}>
              {item.required ? '(필수)' : '(선택)'}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
      
      {/* 모든 필수 약관 동의 시 회원가입 버튼 표시 */}
      {isAllRequiredAgreed && (
        <View style={styles.submitContainer}>
          <TouchableOpacity
            onPress={() => {
              if (!isSubmitting) {
                console.log('📋 회원가입 완료 버튼 클릭');
                onNextStep();
              }
            }}
            disabled={isSubmitting}
            style={[
              styles.submitButton,
              isSubmitting && styles.disabledButton
            ]}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="white" />
                <Text style={styles.submitButtonText}>회원가입 진행 중...</Text>
              </View>
            ) : (
              <Text style={styles.submitButtonText}>회원가입 완료</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  termsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  disabledItem: {
    opacity: 0.5,
  },
  checkboxContainer: {
    marginRight: 16,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#666',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  checkedCheckbox: {
    backgroundColor: '#ec4899',
    borderColor: '#ec4899',
  },
  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  labelContainer: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    marginBottom: 2,
  },
  requiredLabel: {
    color: 'white',
    fontWeight: '500',
  },
  optionalLabel: {
    color: '#d1d5db',
  },
  labelType: {
    fontSize: 12,
  },
  requiredType: {
    color: '#f472b6',
  },
  optionalType: {
    color: '#9ca3af',
  },
  submitContainer: {
    marginTop: 32,
    paddingTop: 16,
  },
  submitButton: {
    backgroundColor: '#ec4899',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: '#6b7280',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
}); 