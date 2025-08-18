// src/app/call/components/EventButton.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface EventButtonProps {
  mounted: boolean;
  isEventTime: boolean;
  onEventClick: () => void;
}

export const EventButton = ({ mounted, isEventTime, onEventClick }: EventButtonProps) => {
  if (!mounted) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          isEventTime ? styles.buttonActive : styles.buttonInactive
        ]}
        onPress={onEventClick}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonIcon}>📞</Text>
        <Text style={[
          styles.buttonText,
          isEventTime ? styles.buttonTextActive : styles.buttonTextInactive
        ]}>
          88통화 참여하기
        </Text>
      </TouchableOpacity>

      {(!isEventTime) && (
        <Text style={styles.infoText}>
          매일 저녁 8시부터 8분간 진행됩니다
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonActive: {
    backgroundColor: '#22c55e', // green-500
  },
  buttonInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
  },
  buttonIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonTextActive: {
    color: '#ffffff',
  },
  buttonTextInactive: {
    color: '#d1d5db',
  },
  infoText: {
    marginTop: 16,
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
}); 