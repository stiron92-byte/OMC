// src/app/call/end/components/BackToMainSection.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface BackToMainSectionProps {
  onBackToMain: () => void;
}

export const BackToMainSection = ({ onBackToMain }: BackToMainSectionProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.infoText}>
        다시 88통화에 참여하거나 다른 기능을 이용해보세요!
      </Text>
      
      <TouchableOpacity style={styles.backButton} onPress={onBackToMain}>
        <Text style={styles.backButtonIcon}>🏠</Text>
        <Text style={styles.backButtonText}>홈으로 돌아가기</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButtonIcon: {
    fontSize: 20,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
}); 