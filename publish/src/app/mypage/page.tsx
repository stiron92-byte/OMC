'use client'
import React, { useState, useEffect } from 'react';
import { Heart, User, Settings, FileText, HelpCircle, Shield, Star, Edit3, Camera, ChevronRight, Gift, Clock, Award, Home, Users, Phone, Bell } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';

const MyPage = () => {
  const [mounted, setMounted] = useState(false);
  const [showHeartDetails, setShowHeartDetails] = useState(false);
  const router = useRouter();

  const tabItems = [
    { id: 'home', icon: Home, label: '홈', path: '/' },
    { id: 'matching', icon: Users, label: '1:1매칭', path: '/matching' },
    { id: 'call', icon: Phone, label: '88통화', path: '/call' },
    { id: 'notification', icon: Bell, label: '알림', path: '/notification' },
    { id: 'mypage', icon: User, label: '마이페이지', path: '/mypage' },
  ];

  // 사용자 정보
  const userInfo = {
    name: '지민',
    age: 28,
    location: '서울 강남구',
    job: 'UX 디자이너',
    profileImage: '/img/profile.jpg',
    hearts: 3, // 현재 보유 하트 (유료 구매)
    interestReceived: 12, // 받은 관심표시
    isVerified: true, // 인증 완료 여부
    registrationProgress: 100 // 회원가입 완료율
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  // 메뉴 아이템들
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
          id: 'my-hearts',
          icon: Heart,
          title: '나의 하트 수',
          subtitle: `현재 ${userInfo.hearts}개 보유 (유료)`,
          badge: userInfo.hearts,
          action: () => setShowHeartDetails(true)
        },
        {
          id: 'received-interest',
          icon: Star,
          title: '받은 관심표시 / 이상형 선택',
          subtitle: `${userInfo.interestReceived}명이 관심을 표현했습니다`,
          badge: userInfo.interestReceived,
          action: () => router.push('/received-interest')
        },
        {
          id: 'my-likes',
          icon: Heart,
          title: '나의 좋기',
          subtitle: '내가 좋아요한 상대들',
          action: () => router.push('/my-likes')
        },
        {
          id: 'matching-results',
          icon: Users,
          title: '매칭 Y/N 결과',
          subtitle: '나의 수락/거절 비율을 확인하세요',
          action: () => router.push('/matching-results')
        }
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

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Heart className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-pulse" />
        <Heart className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-pulse" style={{animationDelay: '1s'}} />
        <Heart className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-pulse" style={{animationDelay: '0.5s'}} />
        <Heart className="absolute top-60 left-6 text-indigo-400/20 w-4 h-4 animate-pulse" style={{animationDelay: '2s'}} />
        <Heart className="absolute bottom-60 left-12 text-purple-400/30 w-7 h-7 animate-pulse" style={{animationDelay: '1.5s'}} />
      </div>

      <Header />

      {/* Main Content */}
      <div className="flex-1 relative z-10 pb-24">
        {/* 프로필 섹션 */}
        <div className="px-6 py-6">
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
            <div className="flex items-center space-x-4 mb-4">
              {/* 프로필 이미지 */}
              <div className="relative">
                <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white/20 bg-gradient-to-r from-pink-500 to-purple-500">
                  <img
                    src={userInfo.profileImage}
                    alt="프로필"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="w-full h-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-3xl" style={{display: 'none'}}>
                    👤
                  </div>
                </div>
                {/* 인증 배지 */}
                {userInfo.isVerified && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                    <Shield className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>

              {/* 기본 정보 */}
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h2 className="text-xl font-bold text-white">{userInfo.name}</h2>
                  <span className="text-white/60">({userInfo.age})</span>
                </div>
                <p className="text-white/80 text-sm mb-1">{userInfo.job}</p>
                <p className="text-white/60 text-sm">{userInfo.location}</p>
              </div>

              {/* 설정 버튼 */}
              <button
                onClick={() => router.push('/settings')}
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-200"
              >
                <Settings className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* 하트 상태 */}
            <div className="bg-gradient-to-r from-pink-500/20 to-red-500/20 rounded-2xl p-4 border border-pink-400/30">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Heart className="w-5 h-5 text-pink-400" fill="currentColor" />
                  <span className="text-white font-semibold">보유 하트</span>
                </div>
                <span className="text-pink-400 font-bold text-xl">{userInfo.hearts}개</span>
              </div>
              
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="text-white/70">실제 만남 후 하트 1개 차감</span>
                <button
                  onClick={() => setShowHeartDetails(true)}
                  className="text-pink-300 hover:text-pink-200 transition-colors"
                >
                  충전하기
                </button>
              </div>

              {/* 관심표시 정보 */}
              <div className="bg-white/10 rounded-xl p-3 mt-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-yellow-400" fill="currentColor" />
                    <span className="text-white/90 text-sm">받은 관심표시</span>
                  </div>
                  <span className="text-yellow-400 font-bold">{userInfo.interestReceived}개</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 메뉴 섹션 */}
        <div className="px-6">
          {menuItems.map((category, categoryIndex) => (
            <div key={categoryIndex} className="mb-8">
              <h3 className="text-white/80 font-semibold text-sm mb-4 px-2">
                {category.category}
              </h3>
              <div className="space-y-3">
                {category.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={item.action}
                    className="w-full bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-200 group"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-6 h-6 text-white" />
                      </div>
                      
                      <div className="flex-1 text-left">
                        <h4 className="text-white font-semibold mb-1">{item.title}</h4>
                        <p className="text-white/60 text-sm">{item.subtitle}</p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {item.badge && (
                          <span className="bg-pink-500/20 text-pink-400 px-2 py-1 rounded-full text-xs font-medium">
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight className="w-5 h-5 text-white/40 group-hover:text-white/60 transition-colors" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 하트 상세 모달 */}
      {showHeartDetails && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 w-full max-w-sm">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-red-500 rounded-full mx-auto flex items-center justify-center mb-4">
                <Heart className="w-8 h-8 text-white" fill="currentColor" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">하트 구매</h3>
              <p className="text-white/70 text-sm">실제 만남 후 하트 1개가 차감됩니다</p>
            </div>

            <div className="space-y-4 mb-6">
              <div className="bg-white/10 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">현재 보유</span>
                  <span className="text-pink-400 font-bold">{userInfo.hearts}개</span>
                </div>
                <p className="text-white/60 text-sm">실제 만남이 성사된 후에만 차감됩니다</p>
              </div>

              <div className="space-y-3">
                <div className="bg-white/10 rounded-2xl p-4 border border-purple-400/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-white font-medium block">하트 5개</span>
                      <span className="text-white/60 text-sm">가장 인기</span>
                    </div>
                    <span className="text-purple-400 font-bold">₩9,900</span>
                  </div>
                </div>
                
                <div className="bg-white/10 rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">하트 10개</span>
                    <span className="text-green-400 font-bold">₩17,900</span>
                  </div>
                </div>
                
                <div className="bg-white/10 rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">하트 20개</span>
                    <span className="text-yellow-400 font-bold">₩32,900</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => router.push('/payment')}
                className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-3 rounded-2xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
              >
                하트 구매하기
              </button>
              <button
                onClick={() => setShowHeartDetails(false)}
                className="w-full bg-gray-600/60 text-gray-300 py-3 rounded-2xl font-semibold hover:bg-gray-600/80 transition-all duration-200"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      <TabBarNavigation tabItems={tabItems} />
    </div>
  );
};

export default MyPage;