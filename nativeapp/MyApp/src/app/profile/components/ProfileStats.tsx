// src/app/profile/components/ProfileStats.tsx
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

interface ProfileStatsProps {
  userInfo: UserProfile | null;
}

export const ProfileStats = ({ userInfo }: ProfileStatsProps) => {
  const stats = [
    {
      icon: '💖',
      label: '보유 하트',
      value: userInfo?.hearts || 0,
      description: '매칭 사용 가능',
      colors: ['#ec4899', '#ef4444'], // pink-500 to red-500
      bgColors: ['rgba(236, 72, 153, 0.2)', 'rgba(239, 68, 68, 0.2)'],
      borderColor: 'rgba(244, 114, 182, 0.3)' // pink-400/30
    },
    {
      icon: '⭐',
      label: '받은 관심표시',
      value: userInfo?.interestReceived || 0,
      description: '나를 좋아하는 사람',
      colors: ['#eab308', '#f97316'], // yellow-500 to orange-500
      bgColors: ['rgba(234, 179, 8, 0.2)', 'rgba(249, 115, 22, 0.2)'],
      borderColor: 'rgba(251, 191, 36, 0.3)' // yellow-400/30
    },
    {
      icon: '📈',
      label: '프로필 완성도',
      value: `${userInfo?.registrationProgress || 0}%`,
      description: '매칭 정확도 향상',
      colors: ['#3b82f6', '#6366f1'], // blue-500 to indigo-500
      bgColors: ['rgba(59, 130, 246, 0.2)', 'rgba(99, 102, 241, 0.2)'],
      borderColor: 'rgba(96, 165, 250, 0.3)' // blue-400/30
    },
    {
      icon: '🏆',
      label: '인증 상태',
      value: userInfo?.isVerified ? '완료' : '미완료',
      description: userInfo?.isVerified ? '신뢰도 높음' : '서류 인증 필요',
      colors: userInfo?.isVerified ? ['#22c55e', '#10b981'] : ['#6b7280', '#4b5563'],
      bgColors: userInfo?.isVerified 
        ? ['rgba(34, 197, 94, 0.2)', 'rgba(16, 185, 129, 0.2)'] 
        : ['rgba(107, 114, 128, 0.2)', 'rgba(75, 85, 99, 0.2)'],
      borderColor: userInfo?.isVerified 
        ? 'rgba(74, 222, 128, 0.3)' 
        : 'rgba(156, 163, 175, 0.3)'
    }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* 배경 장식 */}
        <View style={styles.decorativeCircle} />
        
        <View style={styles.content}>
          <Text style={styles.title}>나의 활동</Text>
          
          <View style={styles.statsGrid}>
            {stats.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                {/* 카드 내부 글로우 효과 */}
                <LinearGradient
                  colors={stat.bgColors}
                  style={styles.statCardBackground}
                />
                
                <View style={styles.statContent}>
                  {/* 아이콘 */}
                  <View style={styles.statIconContainer}>
                    <LinearGradient
                      colors={stat.colors}
                      style={styles.statIcon}
                    >
                      <Text style={styles.iconText}>{stat.icon}</Text>
                    </LinearGradient>
                  </View>
                  
                  {/* 값 */}
                  <View style={styles.statValues}>
                    <Text style={styles.statValue}>{stat.value}</Text>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                  </View>
                  
                  {/* 설명 */}
                  <Text style={styles.statDescription}>{stat.description}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* 프로필 조회수 (추가 정보가 있다면) */}
          <View style={styles.viewsContainer}>
            <View style={styles.viewsContent}>
              <View style={styles.viewsIcon}>
                <LinearGradient
                  colors={['#6366f1', '#8b5cf6']}
                  style={styles.viewsIconGradient}
                >
                  <Text style={styles.viewsIconText}>👁️</Text>
                </LinearGradient>
              </View>
              <View style={styles.viewsInfo}>
                <Text style={styles.viewsTitle}>프로필 조회수</Text>
                <Text style={styles.viewsSubtitle}>이번 주 나를 본 사람</Text>
              </View>
            </View>
            <View style={styles.viewsStats}>
              <Text style={styles.viewsValue}>--</Text>
              <Text style={styles.viewsLabel}>준비 중</Text>
            </View>
          </View>

          {/* 활동 팁 */}
          <View style={styles.tipContainer}>
            <Text style={styles.tipText}>
              💫 매일 로그인하고 활발하게 활동하면 더 많은 매칭 기회를 얻을 수 있어요!
            </Text>
          </View>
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
    top: 0,
    right: 0,
    width: 128,
    height: 128,
    backgroundColor: 'rgba(139, 92, 246, 0.1)', // purple-400/10
    borderRadius: 64,
  },
  content: {
    position: 'relative',
    zIndex: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    width: '48%',
    borderRadius: 16,
    marginBottom: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  statCardBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  statContent: {
    padding: 16,
    position: 'relative',
    zIndex: 10,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 12,
  },
  statIcon: {
    flex: 1,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 20,
  },
  statValues: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  statDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  viewsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  viewsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewsIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  viewsIconGradient: {
    flex: 1,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewsIconText: {
    fontSize: 20,
  },
  viewsInfo: {
    flex: 1,
    marginLeft: 12,
  },
  viewsTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: 'white',
    marginBottom: 2,
  },
  viewsSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  viewsStats: {
    alignItems: 'flex-end',
  },
  viewsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 2,
  },
  viewsLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  tipContainer: {
    padding: 12,
    backgroundColor: 'rgba(99, 102, 241, 0.1)', // indigo-500/10
    borderColor: 'rgba(99, 102, 241, 0.2)', // indigo-400/20
    borderWidth: 1,
    borderRadius: 16,
  },
  tipText: {
    fontSize: 14,
    color: '#a5b4fc', // indigo-300
    textAlign: 'center',
  },
}); 