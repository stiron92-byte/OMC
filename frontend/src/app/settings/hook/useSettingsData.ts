// src/app/settings/hook/useSettingsData.ts
'use client'
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Lock, Phone, Mail, Bell, MessageSquare, Volume2, 
  Eye, User, Shield, Palette, Globe, HelpCircle, 
  FileText, LogOut, UserX, Trash2
} from 'lucide-react';

interface NotificationSettings {
  matching: boolean;
  messages: boolean;
  events: boolean;
  marketing: boolean;
}

interface PrivacySettings {
  profilePublic: boolean;
  searchable: boolean;
  showDistance: boolean;
}

export const useSettingsData = () => {
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    matching: true,
    messages: true,
    events: false,
    marketing: false
  });

  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    profilePublic: true,
    searchable: true,
    showDistance: false
  });

  const router = useRouter();

  const handleToggle = (section: 'notification' | 'privacy', key: string) => {
    if (section === 'notification') {
      setNotificationSettings(prev => ({
        ...prev,
        [key]: !prev[key as keyof NotificationSettings]
      }));
    } else {
      setPrivacySettings(prev => ({
        ...prev,
        [key]: !prev[key as keyof PrivacySettings]
      }));
    }
  };

  const handleLogout = () => {
    if (confirm('정말 로그아웃 하시겠습니까?')) {
      // 로그아웃 로직 구현
      router.push('/login');
    }
  };

  const settingSections = [
    {
      title: '계정 설정',
      items: [
        {
          icon: Lock,
          title: '비밀번호 변경',
          description: '계정 보안을 위해 주기적으로 변경하세요',
          action: () => router.push('/settings/password'),
          type: 'navigation' as const
        },
        {
          icon: Phone,
          title: '휴대폰 번호 변경',
          description: '로그인 및 인증에 사용되는 번호',
          action: () => router.push('/settings/phone'),
          type: 'navigation' as const
        },
      ]
    },
    {
      title: '알림 설정',
      items: [
        {
          icon: Bell,
          title: '매칭 알림',
          description: '새로운 매칭 및 하트 수신 알림',
          action: () => handleToggle('notification', 'matching'),
          type: 'toggle' as const,
          value: notificationSettings.matching
        },
        {
          icon: MessageSquare,
          title: '메시지 알림',
          description: '새로운 채팅 메시지 알림',
          action: () => handleToggle('notification', 'messages'),
          type: 'toggle' as const,
          value: notificationSettings.messages
        },
        {
          icon: Volume2,
          title: '이벤트 알림',
          description: '특별 이벤트 및 프로모션 알림',
          action: () => handleToggle('notification', 'events'),
          type: 'toggle' as const,
          value: notificationSettings.events
        },
        {
          icon: Mail,
          title: '마케팅 알림',
          description: '마케팅 및 광고성 정보 수신',
          action: () => handleToggle('notification', 'marketing'),
          type: 'toggle' as const,
          value: notificationSettings.marketing
        }
      ]
    },
    {
      title: '개인정보 및 보안',
      items: [
        {
          icon: Eye,
          title: '프로필 공개 설정',
          description: '다른 사용자에게 프로필 공개 여부',
          action: () => handleToggle('privacy', 'profilePublic'),
          type: 'toggle' as const,
          value: privacySettings.profilePublic
        },
        {
          icon: User,
          title: '검색 허용',
          description: '다른 사용자의 검색 결과에 노출 허용',
          action: () => handleToggle('privacy', 'searchable'),
          type: 'toggle' as const,
          value: privacySettings.searchable
        },
        {
          icon: Shield,
          title: '거리 정보 표시',
          description: '상대방에게 거리 정보 표시 여부',
          action: () => handleToggle('privacy', 'showDistance'),
          type: 'toggle' as const,
          value: privacySettings.showDistance
        },
        {
          icon: Lock,
          title: '로그인 기록',
          description: '최근 로그인 기록 및 보안 설정',
          action: () => router.push('/settings/security'),
          type: 'navigation' as const
        }
      ]
    },
    {
      title: '앱 환경 설정',
      items: [
        {
          icon: Palette,
          title: '테마 설정',
          description: '라이트/다크 모드 설정',
          action: () => router.push('/settings/theme'),
          type: 'navigation' as const
        },
        {
          icon: Globe,
          title: '언어 설정',
          description: '앱 표시 언어 변경',
          action: () => router.push('/settings/language'),
          type: 'navigation' as const
        }
      ]
    },
    {
      title: '고객 지원',
      items: [
        {
          icon: HelpCircle,
          title: '도움말',
          description: '자주 묻는 질문 및 사용 가이드',
          action: () => router.push('/faq'),
          type: 'navigation' as const
        },
        {
          icon: MessageSquare,
          title: '문의하기',
          description: '궁금한 점이나 문제를 신고하세요',
          action: () => router.push('/customer-service'),
          type: 'navigation' as const
        }
      ]
    },
    {
      title: '약관 및 정책',
      items: [
        {
          icon: FileText,
          title: '이용약관',
          description: '서비스 이용약관 확인',
          action: () => router.push('/terms'),
          type: 'navigation' as const
        },
        {
          icon: Shield,
          title: '개인정보처리방침',
          description: '개인정보 처리 및 보호 정책',
          action: () => router.push('/privacy-policy'),
          type: 'navigation' as const
        }
      ]
    }
  ];

  const dangerZoneItems = [
    {
      icon: LogOut,
      title: '로그아웃',
      action: handleLogout,
      color: 'red'
    },
    {
      icon: UserX,
      title: '계정 비활성화',
      action: () => router.push('/settings/deactivate'),
      color: 'orange'
    },
    {
      icon: Trash2,
      title: '계정 삭제',
      action: () => router.push('/settings/delete'),
      color: 'red-600'
    }
  ];

  return {
    settingSections,
    dangerZoneItems,
    notificationSettings,
    privacySettings,
    handleToggle,
    handleLogout
  };
}; 