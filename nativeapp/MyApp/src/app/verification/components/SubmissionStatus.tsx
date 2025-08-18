// src/app/verification/components/SubmissionStatus.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface SubmissionStatusProps {
  verificationStatus: 'none' | 'submitted' | 'reviewing' | 'approved' | 'rejected';
  canSubmit: boolean;
  onSubmitAll: () => void;
}

export const SubmissionStatus = ({ verificationStatus, canSubmit, onSubmitAll }: SubmissionStatusProps) => {
  const getStatusConfig = () => {
    switch (verificationStatus) {
      case 'none':
        return {
          title: '서류 제출 준비',
          description: '필수 서류를 모두 업로드한 후 제출해주세요',
          bgColor: 'rgba(255, 255, 255, 0.1)',
          borderColor: 'rgba(255, 255, 255, 0.2)',
          textColor: '#ffffff',
          icon: '📋'
        };
      case 'submitted':
      case 'reviewing':
        return {
          title: '검토 진행 중',
          description: '제출하신 서류를 관리자가 검토하고 있습니다. 1-3일 정도 소요됩니다.',
          bgColor: 'rgba(249, 115, 22, 0.2)',
          borderColor: 'rgba(251, 146, 60, 0.3)',
          textColor: '#fdba74',
          icon: '⏰'
        };
      case 'approved':
        return {
          title: '인증 완료! 🎉',
          description: '서류 검토가 완료되어 모든 서비스를 이용하실 수 있습니다.',
          bgColor: 'rgba(34, 197, 94, 0.2)',
          borderColor: 'rgba(74, 222, 128, 0.3)',
          textColor: '#86efac',
          icon: '✅'
        };
      case 'rejected':
        return {
          title: '서류 재제출 필요',
          description: '일부 서류에 문제가 있어 재제출이 필요합니다. 반려 사유를 확인해주세요.',
          bgColor: 'rgba(239, 68, 68, 0.2)',
          borderColor: 'rgba(248, 113, 113, 0.3)',
          textColor: '#fca5a5',
          icon: '⚠️'
        };
      default:
        return {
          title: '서류 제출',
          description: '서류를 업로드해주세요',
          bgColor: 'rgba(255, 255, 255, 0.1)',
          borderColor: 'rgba(255, 255, 255, 0.2)',
          textColor: '#ffffff',
          icon: '📄'
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <View style={styles.container}>
      {/* 현재 상태 표시 */}
      <View style={[
        styles.statusCard,
        { 
          backgroundColor: statusConfig.bgColor,
          borderColor: statusConfig.borderColor 
        }
      ]}>
        <View style={styles.statusContent}>
          <Text style={styles.statusIcon}>{statusConfig.icon}</Text>
          <View style={styles.statusText}>
            <Text style={[styles.statusTitle, { color: statusConfig.textColor }]}>
              {statusConfig.title}
            </Text>
            <Text style={[styles.statusDescription, { color: statusConfig.textColor }]}>
              {statusConfig.description}
            </Text>
          </View>
        </View>
      </View>

      {/* 제출 버튼 */}
      {verificationStatus === 'none' && (
        <TouchableOpacity
          style={[
            styles.submitButton,
            { opacity: canSubmit ? 1 : 0.5 }
          ]}
          onPress={onSubmitAll}
          disabled={!canSubmit}
        >
          <Text style={styles.submitButtonText}>전체 서류 제출</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  statusCard: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
  },
  statusContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  statusIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  statusText: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  statusDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  submitButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
}); 