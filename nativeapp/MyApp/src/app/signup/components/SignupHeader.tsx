// src/app/signup/components/SignupHeader.tsx - 회원가입 헤더
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface SignupHeaderProps {
  currentStep: number;
  onPrevStep: () => void;
  onNextStep: () => void;
  canGoPrev: boolean;
  canGoNext: boolean;
  totalSteps: number;
}

export const SignupHeader = ({ 
  currentStep, 
  onPrevStep, 
  onNextStep, 
  canGoPrev, 
  canGoNext, 
  totalSteps 
}: SignupHeaderProps) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={onPrevStep}
        disabled={!canGoPrev}
        style={[
          styles.navButton,
          canGoPrev ? styles.navButtonEnabled : styles.navButtonDisabled
        ]}
      >
        <Text style={[
          styles.arrowText,
          { color: canGoPrev ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.3)' }
        ]}>
          ‹
        </Text>
      </TouchableOpacity>
      
      <Text style={styles.stepCounter}>
        {currentStep + 1} / {totalSteps}
      </Text>
      
      <TouchableOpacity
        onPress={onNextStep}
        disabled={!canGoNext}
        style={[
          styles.navButton,
          canGoNext ? styles.navButtonEnabled : styles.navButtonDisabled
        ]}
      >
        <Text style={[
          styles.arrowText,
          { color: canGoNext ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.3)' }
        ]}>
          ›
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
    position: 'relative',
    zIndex: 10,
  },
  navButton: {
    padding: 12,
    borderRadius: 100,
  },
  navButtonEnabled: {
    // 활성화된 버튼 스타일
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  stepCounter: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    fontWeight: '500',
  },
  arrowText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
}); 