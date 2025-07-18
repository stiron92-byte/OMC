// src/app/profile/components/ProfileActions.tsx
'use client'
import React from 'react';
import { Edit3, Share2, Settings, Lock, FileText, Camera, Heart, Users, BookOpen, Star, HelpCircle, Headphones } from 'lucide-react';
import { useRouter } from 'next/navigation';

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

interface ProfileActionsProps {
  userInfo: UserProfile | null;
  authUser: User | null;
}

export const ProfileActions = ({ userInfo, authUser }: ProfileActionsProps) => {
  const router = useRouter();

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
      if (navigator.share) {
        await navigator.share({
          title: `${userInfo?.name || authUser?.name || '사용자'}님의 프로필`,
          text: '매칭 앱에서 만나보세요!',
          url: window.location.href,
        });
      } else {
        // 공유 API가 지원되지 않으면 클립보드에 복사
        await navigator.clipboard.writeText(window.location.href);
        alert('프로필 링크가 클립보드에 복사되었습니다!');
      }
    } catch (error) {
      console.error('공유 실패:', error);
    }
  };

  // 프로필 관리 액션들
  const profileActions = [
    {
      icon: Edit3,
      title: '프로필 편집',
      description: '내 정보 수정하기',
      color: 'from-blue-500 to-indigo-500',
      action: () => router.push('/profile/edit'),
      show: true
    },
    {
      icon: Camera,
      title: '사진 관리',
      description: '프로필 사진 변경',
      color: 'from-purple-500 to-pink-500',
      action: () => router.push('/profile/photos'),
      show: true
    }
  ];

  // 연애유형검사 버튼 (survey_completed가 false일 때만 표시)
  if (!stageStatus?.survey_completed) {
    profileActions.push({
      icon: BookOpen,
      title: '연애유형검사',
      description: '매칭 정확도를 높이는 검사',
      color: 'from-indigo-500 to-purple-500',
      action: () => router.push('/signup/matchingtest'),
      show: true
    });
  }

  // 서류인증 버튼 (document_verified가 false일 때만 표시)
  if (!stageStatus?.document_verified) {
    profileActions.push({
      icon: FileText,
      title: '서류 인증',
      description: '신분증 인증하기',
      color: 'from-orange-500 to-red-500',
      action: () => router.push('/verification'),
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
          icon: Heart,
          title: '하트 충전',
          description: '매칭을 위한 하트 구매',
          color: 'from-pink-500 to-red-500',
          action: () => router.push('/payment')
        },
        {
          icon: Users,
          title: '이상형 설정',
          description: '이상형 및 매칭 조건',
          color: 'from-indigo-500 to-purple-500',
          action: () => router.push('/profile/preferenceeidt')
        },
        {
          icon: Star,
          title: '나의 리뷰',
          description: '받은 리뷰 확인하기',
          color: 'from-teal-500 to-cyan-500',
          action: () => router.push('/reviews')
        }
      ]
    },
    {
      title: '기타',
      actions: [
        {
          icon: Share2,
          title: '프로필 공유',
          description: '내 프로필 링크 공유',
          color: 'from-green-500 to-teal-500',
          action: handleShare
        },
        {
          icon: Settings,
          title: '설정',
          description: '앱 설정 및 환경설정',
          color: 'from-gray-500 to-gray-600',
          action: () => router.push('/settings')
        },
        {
          icon: Lock,
          title: '개인정보 설정',
          description: '공개 범위 및 보안',
          color: 'from-amber-500 to-orange-500',
          action: () => router.push('/privacy')
        },
        {
          icon: HelpCircle,
          title: 'FAQ',
          description: '자주 묻는 질문',
          color: 'from-blue-500 to-indigo-500',
          action: () => router.push('/faq')
        },
                 {
           icon: Headphones,
           title: '고객센터',
           description: '24/7 고객 지원',
           color: 'from-green-500 to-teal-500',
           action: () => router.push('/customer-service')
         }
      ]
    }
  ];

  return (
    <div className="px-6 mb-8">
      {actionGroups.map((group, groupIndex) => (
        <div key={groupIndex} className="mb-8">
          <h3 className="text-white/80 font-semibold text-sm mb-4 px-2">
            {group.title}
          </h3>
          
          <div className="space-y-3">
            {group.actions.map((action, actionIndex) => (
              <button
                key={actionIndex}
                onClick={action.action}
                className="w-full bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-200 group relative overflow-hidden"
              >
                {/* 호버 시 배경 효과 */}
                <div className={`absolute inset-0 bg-gradient-to-r ${action.color} opacity-0 group-hover:opacity-10 transition-opacity duration-200`}></div>
                
                <div className="flex items-center space-x-4 relative z-10">
                  <div className={`w-12 h-12 bg-gradient-to-r ${action.color} rounded-full flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  
                  <div className="flex-1 text-left">
                    <h4 className="text-white font-semibold mb-1 group-hover:text-white transition-colors">
                      {action.title}
                    </h4>
                    <p className="text-white/60 text-sm group-hover:text-white/80 transition-colors">
                      {action.description}
                    </p>
                  </div>
                  
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors">
                    <span className="text-white text-xs">›</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* 계정 위험 구역 */}
      <div className="mt-8 p-4 bg-red-500/10 rounded-2xl border border-red-400/20">
        <h3 className="text-red-300 font-semibold text-sm mb-3">계정 관리</h3>
        <div className="space-y-2">
          <button 
            onClick={() => router.push('/account/deactivate')}
            className="w-full text-left text-red-300 hover:text-red-200 text-sm py-2 transition-colors"
          >
            계정 비활성화
          </button>
          <button 
            onClick={() => router.push('/account/delete')}
            className="w-full text-left text-red-400 hover:text-red-300 text-sm py-2 transition-colors"
          >
            계정 삭제
          </button>
        </div>
      </div>
    </div>
  );
}; 