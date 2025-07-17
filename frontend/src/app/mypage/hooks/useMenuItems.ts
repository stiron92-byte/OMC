// src/app/mypage/hooks/useMenuItems.ts
'use client'
import { useRouter } from 'next/navigation';
import { Edit3, Camera, Heart, Star, Users, HelpCircle, FileText } from 'lucide-react';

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

export const useMenuItems = (userInfo: UserProfile | null) => {
  const router = useRouter();

  const menuItems = [
    {
      category: '내 정보',
      items: [
        {
          id: 'edit-profile',
          icon: Edit3,
          title: '내 정보 수정',
          subtitle: '프로필 정보를 업데이트하세요',
          action: () => router.push('/profile/edit')
        },
        {
          id: 'my-photos',
          icon: Camera,
          title: '내 이상형',
          subtitle: '이상형 정보를 설정하세요',
          action: () => router.push('/ideal-type')
        }
      ]
    },
    {
      category: '나의 활동',
      items: [
        {
          id: 'received-interest',
          icon: Star,
          title: '받은 관심표시 / 이상형 선택',
          subtitle: `${userInfo?.interestReceived || 0}명이 관심을 표현했습니다`,
          badge: userInfo?.interestReceived || 0,
          action: () => router.push('/received-interest')
        },
        {
          id: 'riveiws',
          icon: Heart,
          title: '리뷰',
          subtitle: '내가 좋아요한 상대들',
          action: () => router.push('/riveiws')
        },//리뷰로 변경
      ]
    },
    {
      category: '고객 지원',
      items: [
        {
          id: 'faq',
          icon: HelpCircle,
          title: '자주묻는질문',
          subtitle: 'FAQ 및 도움말',
          action: () => router.push('/faq')
        },
        {
          id: 'inquiry',
          icon: FileText,
          title: '고객센터',
          subtitle: '문의사항이나 신고하기',
          action: () => router.push('/customer-service')
        }
      ]
    }
  ];

  return menuItems;
};