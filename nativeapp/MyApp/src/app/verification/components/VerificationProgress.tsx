// src/app/verification/components/VerificationProgress.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface VerificationProgressProps {
  currentStep: number;
  submittedDocuments: any[];
}

export const VerificationProgress = ({ currentStep, submittedDocuments }: VerificationProgressProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>진행률: {currentStep}/3</Text>
      <Text style={styles.subtitle}>제출된 서류: {submittedDocuments.length}개</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  title: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    color: '#d1d5db',
    fontSize: 14,
  },
}); 