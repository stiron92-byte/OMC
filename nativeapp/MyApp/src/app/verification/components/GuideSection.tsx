// src/app/verification/components/GuideSection.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const GuideSection = () => {
  return (
    <View style={styles.container}>
      {/* 안내 메시지 */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>🔒 가족관계 서류 인증</Text>
        <Text style={styles.infoDescription}>
          정확한 가족관계 정보 확인을 위해 공식 서류를 제출받고 있습니다.{'\n'}
          모든 개인정보는 암호화되어 안전하게 보관되며, 인증 목적으로만 사용됩니다.
        </Text>
      </View>

      {/* 주의사항 */}
      <View style={styles.warningCard}>
        <Text style={styles.warningTitle}>⚠️ 서류 제출 주의사항</Text>
        <View style={styles.warningList}>
          <Text style={styles.warningItem}>• 서류는 선명하고 글자가 잘 보이도록 촬영해주세요</Text>
          <Text style={styles.warningItem}>• 가족관계증명서는 반드시 본인 기준으로 발급받아야 합니다</Text>
          <Text style={styles.warningItem}>• 주민등록등본은 최근 3개월 이내 발급된 것만 유효합니다</Text>
          <Text style={styles.warningItem}>• 혼인관계증명서는 기혼자만 제출하시면 됩니다</Text>
          <Text style={styles.warningItem}>• 서류 검토에는 1-3일 정도 소요됩니다</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  infoCard: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)', // blue-500/20
    borderColor: 'rgba(59, 130, 246, 0.3)', // blue-400/30
    borderWidth: 1,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  infoTitle: {
    color: '#93c5fd', // blue-300
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  infoDescription: {
    color: '#bfdbfe', // blue-200
    fontSize: 14,
    lineHeight: 20,
  },
  warningCard: {
    backgroundColor: 'rgba(249, 115, 22, 0.2)', // orange-500/20
    borderColor: 'rgba(251, 146, 60, 0.3)', // orange-400/30
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
  },
  warningTitle: {
    color: '#fdba74', // orange-300
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  warningList: {
    gap: 4,
  },
  warningItem: {
    color: '#fed7aa', // orange-200
    fontSize: 14,
    lineHeight: 18,
  },
}); 