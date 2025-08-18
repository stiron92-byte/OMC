// src/app/call/components/TimeDisplay.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface TimeDisplayProps {
  mounted: boolean;
  currentTime: Date;
  isEventTime: boolean;
  timeToEvent: string;
}

export const TimeDisplay = ({
  mounted,
  currentTime,
  isEventTime,
  timeToEvent
}: TimeDisplayProps) => {
  if (!mounted) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.currentTimeLabel}>현재 시간</Text>
      <Text style={styles.currentTime}>
        {currentTime.toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })}
      </Text>
      
      {!isEventTime && (
        <View style={styles.countdownContainer}>
          <Text style={styles.countdownLabel}>다음 88통화까지</Text>
          <Text style={styles.countdownTime}>
            {timeToEvent}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  currentTimeLabel: {
    fontSize: 16,
    color: '#d1d5db',
    marginBottom: 8,
  },
  currentTime: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 24,
  },
  countdownContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
  },
  countdownLabel: {
    fontSize: 14,
    color: '#d1d5db',
    marginBottom: 8,
  },
  countdownTime: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ec4899',
  },
}); 