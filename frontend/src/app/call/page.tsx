'use client'
import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { Heart, Phone, Clock, Users, Zap, Shield, Home, Bell, User } from 'lucide-react';
import TabBarNavigation from '@/components/TabBarNavigation';
import { useRouter } from 'next/navigation';

// lucide-react 아이콘 JSX 타입 오류 우회용 래퍼
const HeartIcon = Heart as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const PhoneIcon = Phone as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const ClockIcon = Clock as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const UsersIcon = Users as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const ZapIcon = Zap as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const ShieldIcon = Shield as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const HomeIcon = Home as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const BellIcon = Bell as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const UserIcon = User as React.ComponentType<React.SVGProps<SVGSVGElement>>;

const CallPage = () => {
    const tabItems = [
        { id: 'home', icon: HomeIcon, label: '홈', path: '/' },
        { id: 'matching', icon: UsersIcon, label: '1:1매칭', path: '/matching' },
        { id: 'call', icon: PhoneIcon, label: '88통화', path: '/call' },
        { id: 'notification', icon: BellIcon, label: '알림', path: '/notification' },
        { id: 'login', icon: UserIcon, label: '로그인', path: '/login' },
      ];
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isEventTime, setIsEventTime] = useState(false);
  const [timeToEvent, setTimeToEvent] = useState('');
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  // 클라이언트에서만 마운트 상태 설정
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      // 매일 저녁 8시 체크 (20:00)
      const eventHour = 20;
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      
      // 8시 정각부터 8분간 (20:00 ~ 20:08)
      const isNowEventTime = currentHour === eventHour && currentMinute < 8;
      setIsEventTime(isNowEventTime);
      
      // 다음 이벤트까지 남은 시간 계산
      if (!isNowEventTime) {
        const nextEvent = new Date(now);
        
        if (currentHour < eventHour || (currentHour === eventHour && currentMinute >= 8)) {
          // 오늘 8시가 지났거나 아직 안됐으면
          if (currentHour >= eventHour) {
            // 내일 8시로 설정
            nextEvent.setDate(nextEvent.getDate() + 1);
          }
          nextEvent.setHours(eventHour, 0, 0, 0);
        }
        
        const timeDiff = nextEvent.getTime() - now.getTime();
        const hours = Math.floor(timeDiff / (1000 * 60 * 60));
        const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
        
        setTimeToEvent(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [mounted]);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes slide-up {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes pulse-glow {
        0%, 100% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.4); }
        50% { box-shadow: 0 0 30px rgba(34, 197, 94, 0.6); }
      }
      .animate-fade-in {
        animation: fade-in 0.5s ease-out;
      }
      .animate-slide-up {
        animation: slide-up 0.5s ease-out 0.2s both;
      }
      .animate-pulse-glow {
        animation: pulse-glow 2s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handleEventClick = () => {
    // 랜덤 8자리 아이디 생성 후 해당 call/[id]로 이동
    const randomId = Math.random().toString(36).slice(2, 10);
    router.push(`/call/${randomId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <HeartIcon className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-pulse" />
        <HeartIcon className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-bounce" style={{animationDelay: '1s'}} />
        <HeartIcon className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
        <HeartIcon className="absolute top-60 left-6 text-indigo-400/20 w-4 h-4 animate-pulse" style={{animationDelay: '2s'}} />
        <HeartIcon className="absolute bottom-60 left-12 text-purple-400/30 w-7 h-7 animate-pulse" style={{animationDelay: '1.5s'}} />
      </div>

      {/* Header */}
      <Header />

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center p-6 relative z-10 pb-24">
        {/* Title Section */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="w-24 h-24 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6 animate-pulse">
            <PhoneIcon className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-4 leading-tight">
            <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              88통화
            </span>
          </h1>
          <p className="text-gray-300 text-lg leading-relaxed">
            매일 저녁 8시, 8분간<br />
            랜덤 이성과의 특별한 만남
          </p>
        </div>

        {/* Gender Photos */}
        <div className="flex justify-center items-center space-x-8 mb-8 animate-slide-up">
          {/* Male Photo */}
          <div className="flex flex-col items-center">
            <div className="w-28 h-36 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl shadow-xl mb-3 overflow-hidden border-2 border-white/20">
              <img 
                src="/img/senior_man.png"
                alt="남성 프로필"
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  if (target.nextSibling instanceof HTMLElement) {
                    target.nextSibling.style.display = 'flex';
                  }
                }}
              />
              <div className="w-full h-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-4xl" style={{display: 'none'}}>
                👨
              </div>
            </div>
            <span className="text-white/80 text-sm font-medium">남성</span>
          </div>

          {/* Heart Connection */}
          <div className="flex items-center">
            <HeartIcon className="w-8 h-8 text-pink-400 animate-pulse" fill="currentColor" />
          </div>

          {/* Female Photo */}
          <div className="flex flex-col items-center">
            <div className="w-28 h-36 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl shadow-xl mb-3 overflow-hidden border-2 border-white/20">
              <img 
                src="/img/senior_woman.png"
                alt="여성 프로필"
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  if (target.nextSibling instanceof HTMLElement) {
                    target.nextSibling.style.display = 'flex';
                  }
                }}
              />
              <div className="w-full h-full bg-gradient-to-r from-pink-500 to-rose-500 flex items-center justify-center text-4xl" style={{display: 'none'}}>
                👩
              </div>
            </div>
            <span className="text-white/80 text-sm font-medium">여성</span>
          </div>
        </div>

        {/* Features */}
        <div className="space-y-4 mb-8 animate-slide-up">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/20">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                <ClockIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">매일 저녁 8시 정각</h3>
                <p className="text-sm text-gray-300">8분간 진행되는 특별한 시간</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/20">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <UsersIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">랜덤 매칭</h3>
                <p className="text-sm text-gray-300">AI가 선별한 이성과의 자연스러운 만남</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/20">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                <ShieldIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">안전한 환경</h3>
                <p className="text-sm text-gray-300">신원 확인된 회원들과의 안전한 통화</p>
              </div>
            </div>
          </div>
        </div>

        {/* Time Display & Event Button */}
        <div className="space-y-6 animate-slide-up">
          {/* Current Time Display */}
          <div className="text-center">
            <div className="text-white/60 text-sm mb-2">현재 시간</div>
            <div className="text-2xl font-bold text-white">
              {mounted ? currentTime.toLocaleTimeString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
              }) : '--:--:--'}
            </div>
          </div>

          {/* Event Status */}
          {mounted && isEventTime ? (
            <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-md rounded-2xl p-6 border border-green-400/30 text-center">
              <div className="w-12 h-12 bg-green-500 rounded-full mx-auto flex items-center justify-center mb-4 animate-pulse">
                <ZapIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-green-400 mb-2">88통화 진행중!</h3>
              <p className="text-sm text-gray-300">지금 바로 참여하실 수 있습니다</p>
            </div>
          ) : (
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center">
              <div className="w-12 h-12 bg-orange-500 rounded-full mx-auto flex items-center justify-center mb-4">
                <ClockIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">다음 88통화까지</h3>
              <div className="text-3xl font-bold text-orange-400 mb-2">
                {mounted ? timeToEvent : '--:--:--'}
              </div>
              <p className="text-sm text-gray-300">매일 저녁 8시에 만나요!</p>
            </div>
          )}

          {/* Event Button */}
          <button
            onClick={handleEventClick}
            className="w-full py-5 rounded-2xl font-bold text-xl transition-all duration-200 flex items-center justify-center space-x-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-xl hover:shadow-2xl transform hover:scale-[1.02] animate-pulse-glow"
          >
            <PhoneIcon className="w-6 h-6" />
            <span>88통화 참여하기</span>
          </button>

          {(!mounted || !isEventTime) && (
            <p className="text-center text-sm text-gray-400">
              매일 저녁 8시부터 8분간 진행됩니다
            </p>
          )}
        </div>
      </div>
      <TabBarNavigation tabItems={tabItems} />
    </div>
  );
};

export default CallPage;