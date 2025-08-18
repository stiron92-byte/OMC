// src/app/signup/components/steps/InputStep.tsx - 입력 스텝 컴포넌트
import React from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

interface InputStepProps {
  stepData: {
    field?: string | number;
    type?: string;
    placeholder?: string;
    [key: string]: unknown;
  };
  formData: Record<string, unknown>;
  errors: Record<string, string | null>;
  forceValidateField: (field: string) => Promise<boolean>;
  showPassword: boolean;
  showConfirmPassword: boolean;
  isCheckingId?: boolean;
  isCheckingNickname?: boolean;
  onInputChange: (field: string, value: unknown) => void;
  onTogglePassword: () => void;
  onToggleConfirmPassword: () => void;
  onNextStep: () => void;
  isStepComplete: boolean;
  isLastStep: boolean;
}

export const InputStep = ({
  stepData,
  formData,
  errors,
  forceValidateField,
  showPassword,
  showConfirmPassword,
  isCheckingId = false,
  isCheckingNickname = false,
  onInputChange,
  onTogglePassword,
  onToggleConfirmPassword,
  onNextStep,
  isStepComplete,
  isLastStep,
}: InputStepProps) => {
  const field = String(stepData.field);
  const value = (formData[field] as string) || '';
  const error = errors[field];
  const isPassword = stepData.type === 'password';
  const isConfirmPassword = field === 'confirmPassword';
  const isUserId = field === 'user_id';
  const isNickname = field === 'nickname';

  const handleTextChange = (text: string) => {
    // 휴대폰번호는 숫자만 허용 (하이픈, 공백 제거)
    if (stepData.type === 'tel') {
      const cleanedText = text.replace(/[^0-9]/g, '');
      // 최대 11자리로 제한 (01012345678)
      const limitedText = cleanedText.slice(0, 11);
      onInputChange(field, limitedText);
    } else if (stepData.type === 'number') {
      // 생년월일은 숫자만 허용, 6자리로 제한
      const cleanedText = text.replace(/[^0-9]/g, '');
      const limitedText = cleanedText.slice(0, 6);
      onInputChange(field, limitedText);
    } else {
      onInputChange(field, text);
    }
  };

  const handleSubmit = async () => {
    const isValid = await forceValidateField(field);
    if (isValid && isStepComplete) {
      onNextStep();
    }
  };

  const getSecureTextEntry = () => {
    if (isPassword && !isConfirmPassword) {
      return !showPassword;
    }
    if (isConfirmPassword) {
      return !showConfirmPassword;
    }
    return false;
  };

  const getKeyboardType = () => {
    if (stepData.type === 'tel') {
      return 'phone-pad';
    }
    if (stepData.type === 'number') {
      return 'number-pad';
    }
    if (stepData.type === 'email') {
      return 'email-address';
    }
    return 'default';
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          style={[
            styles.input,
            error ? styles.inputError : null,
            isCheckingId || isCheckingNickname ? styles.inputChecking : null,
          ]}
          value={value}
          onChangeText={handleTextChange}
          placeholder={stepData.placeholder}
          placeholderTextColor="rgba(255, 255, 255, 0.5)"
          secureTextEntry={getSecureTextEntry()}
          keyboardType={getKeyboardType()}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus={true}
          onSubmitEditing={handleSubmit}
          returnKeyType={isLastStep ? 'done' : 'next'}
        />

        {/* Password toggle button */}
        {isPassword && (
          <TouchableOpacity
            style={styles.passwordToggle}
            onPress={
              isConfirmPassword ? onToggleConfirmPassword : onTogglePassword
            }
          >
            <Text style={styles.passwordToggleText}>
              {getSecureTextEntry() ? '🙈' : '👁️'}
            </Text>
          </TouchableOpacity>
        )}

        {/* ID check loading */}
        {isUserId && isCheckingId && (
          <View style={styles.checkingContainer}>
            <Text style={styles.loadingText}>⟳</Text>
          </View>
        )}

        {/* Nickname check loading */}
        {isNickname && isCheckingNickname && (
          <View style={styles.checkingContainer}>
            <Text style={styles.loadingText}>⟳</Text>
          </View>
        )}
      </View>

      {/* Error message */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* ID check success message */}
      {isUserId && !error && value && !isCheckingId && (
        <Text style={styles.successText}>사용 가능한 아이디입니다</Text>
      )}

      {/* Nickname check success message */}
      {isNickname && !error && value && !isCheckingNickname && (
        <Text style={styles.successText}>사용 가능한 닉네임입니다</Text>
      )}

      {/* Continue button */}
      <TouchableOpacity
        style={[
          styles.continueButton,
          isStepComplete
            ? styles.continueButtonEnabled
            : styles.continueButtonDisabled,
        ]}
        onPress={handleSubmit}
        disabled={!isStepComplete || isCheckingId || isCheckingNickname}
      >
        <Text style={styles.continueButtonText}>
          {isLastStep ? '완료' : '계속'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    justifyContent: 'center',
    minHeight: 300,
  },
  inputContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: 'white',
    minHeight: 56,
  },
  inputError: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  inputChecking: {
    borderColor: '#F472B6',
  },
  passwordToggle: {
    position: 'absolute',
    right: 16,
    top: 16,
    padding: 4,
  },
  checkingContainer: {
    position: 'absolute',
    right: 16,
    top: 18,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  successText: {
    color: '#10B981',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  continueButtonEnabled: {
    backgroundColor: '#F472B6',
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  passwordToggleText: {
    fontSize: 24,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  loadingText: {
    fontSize: 20,
    color: '#F472B6',
    fontWeight: 'bold',
  },
});
