// src/app/profile/components/ProfileInfo.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface UserProfile {
  name: string;
  age: number;
  location: string;
  job: string;
  profileImage: string;
  hearts: number;
  interestReceived: number;
  isVerified: boolean;
  registrationProgress: number;
}

interface User {
  id: string;
  name: string;
  nickname: string;
  userCode?: string;
  [key: string]: unknown;
}

interface ProfileInfoProps {
  userInfo: UserProfile | null;
  authUser: User | null;
}

export const ProfileInfo = ({ userInfo, authUser }: ProfileInfoProps) => {
  // 기본 정보 항목들
  const basicInfo = [
    {
      icon: '💼',
      label: '직업',
      value: userInfo?.job || '정보 없음'
    }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* 배경 장식 */}
        <View style={styles.decorativeCircle} />
        
        <View style={styles.content}>
          <Text style={styles.title}>기본 정보</Text>
          
          <View style={styles.infoList}>
            {basicInfo.map((item, index) => (
              <View key={index} style={styles.infoItem}>
                <View style={styles.iconContainer}>
                  <LinearGradient
                    colors={['#ec4899', '#8b5cf6']}
                    style={styles.iconGradient}
                  >
                    <Text style={styles.icon}>{item.icon}</Text>
                  </LinearGradient>
                </View>
                
                <View style={styles.infoText}>
                  <Text style={styles.label}>{item.label}</Text>
                  <Text style={styles.value}>{item.value}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* 사용자 ID 정보 */}
          <View style={styles.userInfoContainer}>
            <View style={styles.userInfoHeader}>
              <Text style={styles.userInfoIcon}>👥</Text>
              <Text style={styles.userInfoTitle}>사용자 정보</Text>
            </View>
            <View style={styles.userInfoList}>
              <View style={styles.userInfoRow}>
                <Text style={styles.userInfoLabel}>사용자 ID</Text>
                <Text style={styles.userInfoValue}>{authUser?.id || '정보 없음'}</Text>
              </View>
              <View style={styles.userInfoRow}>
                <Text style={styles.userInfoLabel}>닉네임</Text>
                <Text style={styles.userInfoValue}>{authUser?.nickname || '정보 없음'}</Text>
              </View>
            </View>
          </View>

          {/* 정보가 부족한 경우 안내 */}
          {(!userInfo?.job || userInfo.job === '정보 없음') && (
            <View style={styles.tipContainer}>
              <Text style={styles.tipText}>
                💡 프로필 정보를 더 추가하면 더 좋은 매칭을 받을 수 있어요!
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 24,
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  decorativeCircle: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 80,
    height: 80,
    backgroundColor: 'rgba(99, 102, 241, 0.2)', // indigo-400/20
    borderRadius: 40,
  },
  content: {
    position: 'relative',
    zIndex: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
  },
  infoList: {
    marginBottom: 24,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 16,
  },
  iconGradient: {
    flex: 1,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 20,
  },
  infoText: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 2,
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
    color: 'white',
  },
  userInfoContainer: {
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 24,
  },
  userInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfoIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  userInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  userInfoList: {
    gap: 8,
  },
  userInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfoLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  userInfoValue: {
    fontSize: 14,
    color: 'white',
  },
  tipContainer: {
    padding: 16,
    backgroundColor: 'rgba(245, 158, 11, 0.1)', // yellow-500/10
    borderColor: 'rgba(245, 158, 11, 0.2)', // yellow-400/20
    borderWidth: 1,
    borderRadius: 16,
  },
  tipText: {
    fontSize: 14,
    color: '#fbbf24', // yellow-300
    textAlign: 'center',
  },
}); 