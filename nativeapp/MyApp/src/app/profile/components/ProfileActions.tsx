// src/app/profile/components/ProfileActions.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Share } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { HeartChargeModal } from './HeartChargeModal';
import { useProfilePhoto } from '../hooks/useProfilePhoto';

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
  stage_info?: {
    stage_status?: Record<string, boolean>;
  };
  [key: string]: unknown;
}

interface ProfileActionsProps {
  userInfo: UserProfile | null;
  authUser: User | null;
  onProfileUpdate?: () => void; // 프로필 업데이트 콜백 추가
}

export const ProfileActions = ({ userInfo, authUser, onProfileUpdate }: ProfileActionsProps) => {
  const navigation = useNavigation();
  const [heartChargeModalVisible, setHeartChargeModalVisible] = useState(false);
  
  // 프로필 사진 관리 훅
  const { showPhotoOptions, uploading } = useProfilePhoto(onProfileUpdate);

  // 사진 관리 핸들러
  const handlePhotoManagement = () => {
    if (uploading) {
      Alert.alert('알림', '이미 사진 업로드가 진행 중입니다.');
      return;
    }
    
    showPhotoOptions();
  };

  // stage_status 안전하게 추출
  const getStageStatus = () => {
    if (!authUser || typeof authUser !== 'object' || !('stage_info' in authUser)) {
      return null;
    }
    
    const stageInfo = authUser.stage_info;
    if (!stageInfo || typeof stageInfo !== 'object' || !('stage_status' in stageInfo)) {
      return null;
    }
    
    return stageInfo.stage_status as Record<string, boolean>;
  };

  const stageStatus = getStageStatus();
  
  console.log('🔄 ProfileActions - stage_status:', stageStatus);

  const handleShare = async () => {
    try {
      const result = await Share.share({
        message: `${userInfo?.name || authUser?.name || '사용자'}님의 프로필을 확인해보세요! 매칭 앱에서 만나보세요!`,
        title: `${userInfo?.name || authUser?.name || '사용자'}님의 프로필`,
      });
      
      if (result.action === Share.sharedAction) {
        console.log('프로필 공유 성공');
      }
    } catch (error) {
      console.error('공유 실패:', error);
      Alert.alert('오류', '프로필 공유에 실패했습니다.');
    }
  };

  const handleNavigation = (screen: string, params?: any) => {
    // @ts-ignore - React Navigation 타입 무시
    navigation.navigate(screen, params);
  };

  const handleAlert = (title: string) => {
    Alert.alert('알림', `${title} 기능은 추후 구현될 예정입니다.`);
  };
  //실제 결제 로직을 넣자요
  // 하트충전 처리 함수
  const handleHeartPurchase = (packageId: string, hearts: number, price: number) => {
    console.log('🛒 하트충전 요청:', { packageId, hearts, price });
    
    // TODO: 실제 결제 API 연동
    Alert.alert(
      '하트충전 완료',
      `${hearts}개의 하트가 충전되었습니다!\n(실제 결제는 추후 구현)`,
      [
        {
          text: '확인',
          onPress: () => {
            setHeartChargeModalVisible(false);
            // TODO: 프로필 데이터 새로고침
          }
        }
      ]
    );
  };

  // 프로필 관리 액션들
  const profileActions = [
    {
      icon: '✏️',
      title: '프로필 편집',
      description: '내 정보 수정하기',
      colors: ['#3b82f6', '#6366f1'], // blue-500 to indigo-500
      action: () => handleNavigation('ProfileEdit'),
      show: true
    },
    {
      icon: '💕',
      title: '이상형 설정',
      description: '원하는 조건 설정하기',
      colors: ['#ec4899', '#f97316'], // pink-500 to orange-500
      action: () => handleNavigation('PreferenceEdit'),
      show: true
    },
    {
      icon: '📷',
      title: '사진 관리',
      description: '프로필 사진 변경',
      colors: ['#8b5cf6', '#ec4899'], // purple-500 to pink-500
      action: () => handlePhotoManagement(),
      show: true
    }
  ];

  // 연애유형검사 버튼 (survey_completed가 false일 때만 표시)
  if (!stageStatus?.survey_completed) {
    profileActions.push({
      icon: '📖',
      title: '연애유형검사',
      description: '매칭 정확도를 높이는 검사',
      colors: ['#6366f1', '#8b5cf6'], // indigo-500 to purple-500
      action: () => handleNavigation('MatchingTest'),
      show: true
    });
  }

  // 서류인증 버튼 (document_verified가 false일 때만 표시)
  if (!stageStatus?.document_verified) {
    profileActions.push({
      icon: '📄',
      title: '서류 인증',
      description: '신분증 인증하기',
      colors: ['#f97316', '#ef4444'], // orange-500 to red-500
      action: () => handleNavigation('Verification'),
      show: true
    });
  }

  const actionGroups = [
    {
      title: '프로필 관리',
      actions: profileActions.filter(action => action.show)
    },
    {
      title: '활동 관리',
      actions: [
        {
          icon: '💖',
          title: '하트 충전',
          description: '매칭을 위한 하트 구매',
          colors: ['#ec4899', '#ef4444'], // pink-500 to red-500
          action: () => setHeartChargeModalVisible(true)
        },
        // {
        //   icon: '👥',
        //   title: '이상형 설정',
        //   description: '이상형 및 매칭 조건',
        //   colors: ['#6366f1', '#8b5cf6'], // indigo-500 to purple-500
        //   action: () => handleAlert('이상형 설정')
        // },
        {
          icon: '⭐',
          title: '나의 리뷰',
          description: '받은 리뷰 확인하기',
          colors: ['#14b8a6', '#06b6d4'], // teal-500 to cyan-500
          action: () => handleAlert('나의 리뷰')
        }
      ]
    },
    {
      title: '기타',
      actions: [
        {
          icon: '🔗',
          title: '프로필 공유',
          description: '내 프로필 링크 공유',
          colors: ['#22c55e', '#14b8a6'], // green-500 to teal-500
          action: handleShare
        },
        {
          icon: '🔧',
          title: '설정',
          description: '앱 설정 및 환경설정',
          colors: ['#6b7280', '#4b5563'], // gray-500 to gray-600
          action: () => handleNavigation('Settings')
        },
        {
          icon: '🔒',
          title: '개인정보 설정',
          description: '공개 범위 및 보안',
          colors: ['#f59e0b', '#f97316'], // amber-500 to orange-500
          action: () => handleAlert('개인정보 설정')
        }
      ]
    }
  ];

  return (
    <View style={styles.container}>
      {actionGroups.map((group, groupIndex) => (
        <View key={groupIndex} style={styles.group}>
          <Text style={styles.groupTitle}>{group.title}</Text>
          
          <View style={styles.actionsList}>
            {group.actions.map((action, actionIndex) => (
              <TouchableOpacity
                key={actionIndex}
                style={styles.actionItem}
                onPress={action.action}
                activeOpacity={0.7}
              >
                {/* 호버 시 배경 효과 */}
                <LinearGradient
                  colors={[...action.colors.map(color => `${color}10`)]}
                  style={styles.actionBackground}
                />
                
                <View style={styles.actionContent}>
                  <View style={styles.actionIcon}>
                    <LinearGradient
                      colors={action.colors}
                      style={styles.iconGradient}
                    >
                      <Text style={styles.iconText}>{action.icon}</Text>
                    </LinearGradient>
                  </View>
                  
                  <View style={styles.actionText}>
                    <Text style={styles.actionTitle}>{action.title}</Text>
                    <Text style={styles.actionDescription}>{action.description}</Text>
                  </View>
                  
                  <View style={styles.chevronContainer}>
                    <Text style={styles.chevron}>›</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* 계정 위험 구역 */}
      <View style={styles.dangerZone}>
        <Text style={styles.dangerTitle}>계정 관리</Text>
        <View style={styles.dangerActions}>
          <TouchableOpacity 
            style={styles.dangerItem}
            onPress={() => handleAlert('계정 비활성화')}
          >
            <Text style={styles.dangerText}>계정 비활성화</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.dangerItem}
            onPress={() => handleAlert('계정 삭제')}
          >
            <Text style={[styles.dangerText, styles.deleteText]}>계정 삭제</Text>
          </TouchableOpacity>
        </View>
      </View>

      <HeartChargeModal
        visible={heartChargeModalVisible}
        onClose={() => setHeartChargeModalVisible(false)}
        currentHearts={userInfo?.hearts || 0}
        onPurchase={handleHeartPurchase}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  group: {
    marginBottom: 32,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  actionsList: {
    gap: 12,
  },
  actionItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  actionBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    position: 'relative',
    zIndex: 10,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 16,
  },
  iconGradient: {
    flex: 1,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 24,
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    lineHeight: 18,
  },
  chevronContainer: {
    width: 24,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  chevron: {
    fontSize: 12,
    color: 'white',
  },
  dangerZone: {
    marginTop: 32,
    padding: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.1)', // red-500/10
    borderColor: 'rgba(239, 68, 68, 0.2)', // red-400/20
    borderWidth: 1,
    borderRadius: 16,
  },
  dangerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fca5a5', // red-300
    marginBottom: 12,
  },
  dangerActions: {
    gap: 8,
  },
  dangerItem: {
    paddingVertical: 8,
  },
  dangerText: {
    fontSize: 14,
    color: '#fca5a5', // red-300
  },
  deleteText: {
    color: '#f87171', // red-400
  },
}); 