// src/app/profile/preferenceedit/components/IdealPreferencesHeader.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface IdealPreferencesHeaderProps {
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
}

export const IdealPreferencesHeader = ({ 
  currentStep, 
  totalSteps, 
  onBack 
}: IdealPreferencesHeaderProps) => {
  return (
    <View style={styles.header}>
      {/* 상단 네비게이션 */}
      <View style={styles.nav}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>
        
        <View style={styles.titleContainer}>
          <Text style={styles.title}>이상형 설정</Text>
        </View>
        
        <View style={styles.placeholder} />
      </View>

      {/* 단계 표시 */}
      <View style={styles.stepContainer}>
        <Text style={styles.stepText}>
          {currentStep} / {totalSteps}
        </Text>
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBarBg}>
            <View 
              style={[
                styles.progressBarFill, 
                { width: `${(currentStep / totalSteps) * 100}%` }
              ]} 
            />
          </View>
        </View>
      </View>

      {/* 단계별 설명 */}
      <View style={styles.descriptionContainer}>
        <Text style={styles.stepTitle}>
          {currentStep === 1 ? '관심 조건 선택' : '세부 설정'}
        </Text>
        <Text style={styles.stepDescription}>
          {currentStep === 1 
            ? '어떤 조건들을 설정할지 선택해주세요'
            : '선택한 조건들의 세부사항을 설정해주세요'
          }
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#1e1b4b',
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  stepText: {
    color: '#a5b4fc',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 12,
  },
  progressBarContainer: {
    flex: 1,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#ec4899',
    borderRadius: 2,
  },
  descriptionContainer: {
    paddingHorizontal: 20,
  },
  stepTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  stepDescription: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    lineHeight: 20,
  },
}); 