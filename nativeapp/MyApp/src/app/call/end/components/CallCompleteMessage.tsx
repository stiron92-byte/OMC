// src/app/call/end/components/CallCompleteMessage.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CallCompleteMessageProps {
  callDuration: number;
}

export const CallCompleteMessage = ({ callDuration }: CallCompleteMessageProps) => {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}분 ${secs}초`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🎉</Text>
      <Text style={styles.title}>즐거운 통화였습니다!</Text>
      <Text style={styles.subtitle}>
        총 통화 시간: {formatTime(callDuration)}
      </Text>
      <Text style={styles.description}>
        소중한 시간을 함께해주셔서 감사합니다.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#ec4899',
    fontWeight: '600',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#d1d5db',
    textAlign: 'center',
    lineHeight: 20,
  },
}); 