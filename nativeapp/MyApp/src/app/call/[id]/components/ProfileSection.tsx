// src/app/call/[id]/components/ProfileSection.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ProfileAvatar } from './ProfileAvatar';

interface ProfileSectionProps {
  isConnected: boolean;
  callDuration: number;
  formatTime: (seconds: number) => string;
}

export const ProfileSection = ({ isConnected, callDuration, formatTime }: ProfileSectionProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.profileContainer}>
        <ProfileAvatar
          name="민수"
          age={29}
          location="서울 강남구"
          highlight={isConnected}
          isUser={true}
        />
        
        {/* 연결 상태 표시 */}
        <View style={styles.connectionContainer}>
          <View style={[
            styles.connectionDot,
            { 
              backgroundColor: isConnected ? '#22c55e' : '#fb923c',
            }
          ]} />
          <Text style={styles.heartIcon}>💖</Text>
          <View style={[
            styles.connectionDot,
            { 
              backgroundColor: isConnected ? '#22c55e' : '#fb923c',
            }
          ]} />
        </View>
        
        <ProfileAvatar
          name="지현"
          age={28}
          location="서울 서초구"
          highlight={isConnected}
          isUser={false}
        />
      </View>

      {/* 연결 상태 메시지 */}
      <View style={[
        styles.statusContainer,
        { 
          backgroundColor: isConnected 
            ? 'rgba(34, 197, 94, 0.2)' 
            : 'rgba(251, 146, 60, 0.2)',
          borderColor: isConnected 
            ? 'rgba(34, 197, 94, 0.3)' 
            : 'rgba(251, 146, 60, 0.3)',
        }
      ]}>
        <View style={[
          styles.statusDot,
          { 
            backgroundColor: isConnected ? '#22c55e' : '#fb923c',
          }
        ]} />
        <Text style={[
          styles.statusText,
          { 
            color: isConnected ? '#22c55e' : '#fb923c',
          }
        ]}>
          {isConnected ? '통화 연결됨' : '연결 대기 중...'}
        </Text>
      </View>

      {/* 남은 시간 표시 */}
      {isConnected && (
        <View style={styles.timeContainer}>
          <Text style={styles.timeLabel}>남은 시간</Text>
          <Text style={styles.timeValue}>
            {formatTime(480 - callDuration)}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    position: 'relative',
    zIndex: 10,
    gap: 32,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
  },
  connectionContainer: {
    alignItems: 'center',
    gap: 8,
  },
  connectionDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  heartIcon: {
    fontSize: 32,
    color: '#ec4899',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    borderWidth: 1,
    gap: 8,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  timeContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  timeLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
}); 