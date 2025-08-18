// src/app/call/[id]/components/CallControls.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface CallControlsProps {
  isConnected: boolean;
  isSpeakerOn: boolean;
  onReport: () => void;
  onToggleSpeaker: () => void;
  onEndCall: () => void;
}

export const CallControls = ({
  isConnected,
  isSpeakerOn,
  onReport,
  onToggleSpeaker,
  onEndCall
}: CallControlsProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.controlButton, styles.reportButton]}
          onPress={onReport}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonIcon}>🚨</Text>
          <Text style={[styles.buttonText, styles.reportText]}>신고하기</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.controlButton,
            isSpeakerOn ? styles.speakerButtonActive : styles.speakerButtonInactive
          ]}
          onPress={onToggleSpeaker}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonIcon}>🔊</Text>
          <Text style={[
            styles.buttonText,
            isSpeakerOn ? styles.activeText : styles.inactiveText
          ]}>스피커</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.controlButton, styles.endCallButton]}
          onPress={onEndCall}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonIcon}>📞</Text>
          <Text style={[styles.buttonText, styles.endCallText]}>통화종료</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.statusText}>
        {isConnected 
          ? '즐거운 대화를 나누세요!' 
          : '잠시만 기다려주세요...'
        }
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    position: 'relative',
    zIndex: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
  },
  controlButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  reportButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  speakerButtonActive: {
    backgroundColor: 'rgba(34, 197, 94, 0.8)',
  },
  speakerButtonInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  endCallButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  buttonIcon: {
    fontSize: 28,
    marginBottom: 4,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  reportText: {
    color: '#ef4444',
  },
  activeText: {
    color: '#ffffff',
  },
  inactiveText: {
    color: '#22c55e',
  },
  endCallText: {
    color: '#d1d5db',
  },
  statusText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 16,
  },
}); 