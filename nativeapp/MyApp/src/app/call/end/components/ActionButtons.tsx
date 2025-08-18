// src/app/call/end/components/ActionButtons.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface ActionButtonsProps {
  onOneOnOneMatch: () => void;
  onToggleReview: () => void;
  onBackToMain: () => void;
}

export const ActionButtons = ({
  onOneOnOneMatch,
  onToggleReview,
  onBackToMain,
}: ActionButtonsProps) => {
  return (
    <View style={styles.container}>
      {/* 1:1 매칭 신청 */}
      <TouchableOpacity style={styles.primaryButton} onPress={onOneOnOneMatch}>
        <Text style={styles.primaryButtonIcon}>💕</Text>
        <Text style={styles.primaryButtonText}>1:1 매칭 신청</Text>
      </TouchableOpacity>

      {/* 후기 작성 */}
      <TouchableOpacity style={styles.secondaryButton} onPress={onToggleReview}>
        <Text style={styles.secondaryButtonIcon}>⭐</Text>
        <Text style={styles.secondaryButtonText}>후기 작성</Text>
      </TouchableOpacity>

      {/* 홈으로 돌아가기 */}
      <TouchableOpacity style={styles.homeButton} onPress={onBackToMain}>
        <Text style={styles.homeButtonIcon}>🏠</Text>
        <Text style={styles.homeButtonText}>홈으로 돌아가기</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 16,
  },
  // 1:1 매칭 신청 (주요 버튼)
  primaryButton: {
    backgroundColor: 'rgba(236, 72, 153, 0.9)',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    shadowColor: '#ec4899',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  primaryButtonIcon: {
    fontSize: 20,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  // 후기 작성 (보조 버튼)
  secondaryButton: {
    backgroundColor: 'rgba(139, 69, 19, 0.8)',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    shadowColor: '#8b4513',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  secondaryButtonIcon: {
    fontSize: 20,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  // 홈으로 돌아가기 (일반 버튼)
  homeButton: {
    backgroundColor: 'rgba(75, 85, 99, 0.8)',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    shadowColor: '#4b5563',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  homeButtonIcon: {
    fontSize: 20,
  },
  homeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});
