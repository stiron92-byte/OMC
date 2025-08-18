// src/app/settings/hooks/useSettingsData.ts
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import { useAuthActions } from '../../../shared/contexts/AuthContext';
import { useContacts } from './useContacts';

interface NotificationSettings {
  matching: boolean;
  messages: boolean;
  events: boolean;
  marketing: boolean;
}

interface PrivacySettings {
  profilePublic: boolean;
  allowFriendMatching: boolean;
  showDistance: boolean;
}

export const useSettingsData = () => {
  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>({
      matching: true,
      messages: true,
      events: false,
      marketing: false,
    });

  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    profilePublic: true,
    allowFriendMatching: false,
    showDistance: false,
  });

  const navigation = useNavigation();
  const { logout } = useAuthActions();

  const handleToggle = (section: 'notification' | 'privacy', key: string) => {
    if (section === 'notification') {
      setNotificationSettings(prev => ({
        ...prev,
        [key]: !prev[key as keyof NotificationSettings],
      }));
    } else {
      setPrivacySettings(prev => ({
        ...prev,
        [key]: !prev[key as keyof PrivacySettings],
      }));
    }
  };

  const handleLogout = () => {
    Alert.alert('로그아웃', '정말 로그아웃 하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '로그아웃',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  const handleNavigation = (screen: string) => {
    Alert.alert('알림', `${screen} 기능은 추후 구현될 예정입니다.`);
  };

  const settingSections = [
    {
      title: '계정 설정',
      items: [
        {
          icon: '🔒',
          title: '비밀번호 변경',
          description: '계정 보안을 위해 주기적으로 변경하세요',
          action: () => handleNavigation('비밀번호 변경'),
          type: 'navigation' as const,
        },
        {
          icon: '📱',
          title: '휴대폰 번호 변경',
          description: '로그인 및 인증에 사용되는 번호',
          action: () => handleNavigation('휴대폰 번호 변경'),
          type: 'navigation' as const,
        },
      ],
    },
    {
      title: '알림 설정',
      items: [
        {
          icon: '🔔',
          title: '매칭 알림',
          description: '새로운 매칭 및 하트 수신 알림',
          action: () => handleToggle('notification', 'matching'),
          type: 'toggle' as const,
          value: notificationSettings.matching,
        },
        {
          icon: '💬',
          title: '메시지 알림',
          description: '새로운 채팅 메시지 알림',
          action: () => handleToggle('notification', 'messages'),
          type: 'toggle' as const,
          value: notificationSettings.messages,
        },
        {
          icon: '🔊',
          title: '이벤트 알림',
          description: '특별 이벤트 및 프로모션 알림',
          action: () => handleToggle('notification', 'events'),
          type: 'toggle' as const,
          value: notificationSettings.events,
        },
        {
          icon: '📧',
          title: '마케팅 알림',
          description: '마케팅 및 광고성 정보 수신',
          action: () => handleToggle('notification', 'marketing'),
          type: 'toggle' as const,
          value: notificationSettings.marketing,
        },
      ],
    },
    {
      title: '개인정보 및 보안',
      items: [
        {
          icon: '👁️',
          title: '프로필 공개 설정',
          description: '다른 사용자에게 프로필 공개 여부',
          action: () => handleToggle('privacy', 'profilePublic'),
          type: 'toggle' as const,
          value: privacySettings.profilePublic,
        },
        {
          icon: '👤',
          title: '검색 허용',
          description: '다른 사용자의 검색 결과에 노출 허용',
          action: () => handleToggle('privacy', 'searchable'),
          type: 'toggle' as const,
          value: privacySettings.searchable,
        },
        {
          icon: '🛡️',
          title: '거리 정보 표시',
          description: '상대방에게 거리 정보 표시 여부',
          action: () => handleToggle('privacy', 'showDistance'),
          type: 'toggle' as const,
          value: privacySettings.showDistance,
        },
        {
          icon: '🔐',
          title: '로그인 기록',
          description: '최근 로그인 기록 및 보안 설정',
          action: () => handleNavigation('로그인 기록'),
          type: 'navigation' as const,
        },
      ],
    },
    {
      title: '앱 환경 설정',
      items: [
        {
          icon: '🎨',
          title: '테마 설정',
          description: '라이트/다크 모드 설정',
          action: () => handleNavigation('테마 설정'),
          type: 'navigation' as const,
        },
        {
          icon: '🌍',
          title: '언어 설정',
          description: '앱 표시 언어 변경',
          action: () => handleNavigation('언어 설정'),
          type: 'navigation' as const,
        },
      ],
    },
    {
      title: '고객 지원',
      items: [
        {
          icon: '❓',
          title: '도움말',
          description: '자주 묻는 질문 및 사용 가이드',
          action: () => {
            // @ts-ignore - React Navigation 타입 무시
            navigation.navigate('FAQ');
          },
          type: 'navigation' as const,
        },
        {
          icon: '📞',
          title: '문의하기',
          description: '궁금한 점이나 문제를 신고하세요',
          action: () => {
            // @ts-ignore - React Navigation 타입 무시
            navigation.navigate('CustomerService');
          },
          type: 'navigation' as const,
        },
      ],
    },
    {
      title: '약관 및 정책',
      items: [
        {
          icon: '📄',
          title: '이용약관',
          description: '서비스 이용약관 확인',
          action: () => handleNavigation('이용약관'),
          type: 'navigation' as const,
        },
        {
          icon: '🔒',
          title: '개인정보처리방침',
          description: '개인정보 처리 및 보호 정책',
          action: () => handleNavigation('개인정보처리방침'),
          type: 'navigation' as const,
        },
      ],
    },
  ];

  const dangerZoneItems = [
    {
      icon: '🚪',
      title: '로그아웃',
      action: handleLogout,
      color: 'red',
    },
    {
      icon: '😴',
      title: '계정 비활성화',
      action: () => handleNavigation('계정 비활성화'),
      color: 'orange',
    },
    {
      icon: '🗑️',
      title: '계정 삭제',
      action: () => handleNavigation('계정 삭제'),
      color: 'red-600',
    },
  ];

  return {
    settingSections,
    dangerZoneItems,
    notificationSettings,
    privacySettings,
    handleToggle,
    handleLogout,
  };
};
