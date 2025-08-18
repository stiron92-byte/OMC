// src/app/call/[id]/components/CallHeader.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CallHeaderProps {
  isConnected: boolean;
  callDuration: number;
  formatTime: (seconds: number) => string;
}

export const CallHeader = ({ isConnected, callDuration, formatTime }: CallHeaderProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {isConnected ? "상대방이 연결되었습니다!" : "상대방을 기다리는 중..."}
      </Text>
      <Text style={styles.subtitle}>
        {isConnected ? "즐거운 대화를 시작해보세요!" : "최대 8분간 통화가 진행됩니다."}
      </Text>
      
      {/* 통화 시간 표시 */}
      {isConnected && (
        <View style={styles.timeContainer}>
          <Text style={styles.timeIcon}>🕐</Text>
          <Text style={styles.timeText}>{formatTime(callDuration)}</Text>
          <Text style={styles.timeLimit}>/ 8:00</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 24,
    position: 'relative',
    zIndex: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#d1d5db',
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  timeIcon: {
    fontSize: 16,
    color: '#ec4899',
  },
  timeText: {
    color: '#ec4899',
    fontWeight: 'bold',
    fontSize: 16,
  },
  timeLimit: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
  },
}); 