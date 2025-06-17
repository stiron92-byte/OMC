'use client'
import React, { useEffect, useState, useRef } from 'react';
import { AlertCircle, Volume2, PhoneOff, Clock, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';

// 프로필 아바타 컴포넌트
const ProfileAvatar = ({ 
  src, 
  alt, 
  name, 
  age, 
  location, 
  highlight, 
  isUser = false 
}) => (
  <div className={`flex flex-col items-center transition-all duration-500 ${
    highlight ? '' : 'opacity-60 blur-[2px]'
  }`}>
    <div className={`w-28 h-28 rounded-full overflow-hidden border-4 transition-all duration-300 ${
      highlight 
        ? 'border-green-400 shadow-lg shadow-green-400/30' 
        : 'border-white/20'
    } bg-gradient-to-r ${
      isUser ? 'from-blue-500 to-cyan-500' : 'from-pink-500 to-purple-500'
    } mb-3`}>
      <img 
        src={src} 
        alt={alt} 
        className="w-full h-full object-cover"
        onError={(e) => {
          e.target.style.display = 'none';
          e.target.nextSibling.style.display = 'flex';
        }}
      />
      <div className={`w-full h-full bg-gradient-to-r ${
        isUser ? 'from-blue-500 to-cyan-500' : 'from-pink-500 to-purple-500'
      } flex items-center justify-center text-4xl`} style={{display: 'none'}}>
        {isUser ? '👨' : '👩'}
      </div>
    </div>
    <span className="text-white/90 text-base font-semibold">{name}, {age}</span>
    <span className="text-white/60 text-xs">{location}</span>
    {isUser && (
      <span className="text-blue-400 text-xs font-medium mt-1">나</span>
    )}
  </div>
);

const CallRoomPage = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const styleAdded = useRef(false);

  // 시간 포맷 함수
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // CSS 애니메이션 추가
  useEffect(() => {
    if (styleAdded.current) return;
    
    const style = document.createElement('style');
    style.id = 'call-room-animations';
    style.textContent = `
      @keyframes fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes pulse-glow {
        0%, 100% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.4); }
        50% { box-shadow: 0 0 30px rgba(34, 197, 94, 0.6); }
      }
      @keyframes heartbeat {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
      .animate-fade-in {
        animation: fade-in 0.6s ease-out forwards;
      }
      .animate-pulse-glow {
        animation: pulse-glow 2s ease-in-out infinite;
      }
      .animate-heartbeat {
        animation: heartbeat 3s ease-in-out infinite;
      }
    `;
    
    if (!document.getElementById('call-room-animations')) {
      document.head.appendChild(style);
    }
    
    styleAdded.current = true;
  }, []);

  // 컴포넌트 마운트 및 연결 처리
  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => setIsConnected(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  // 통화 시간 카운터
  useEffect(() => {
    if (!isConnected || !mounted) return;

    const timer = setInterval(() => {
      setCallDuration(prev => {
        const newDuration = prev + 1;
        // 8분(480초) 도달 시 자동으로 종료 페이지로 이동
        if (newDuration >= 480) {
          router.push('/call/end');
          return prev;
        }
        return newDuration;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isConnected, mounted, router]);

  // 이벤트 핸들러들
  const handleReport = () => {
    if (confirm('이 사용자를 신고하시겠습니까?')) {
      alert('신고가 접수되었습니다.');
    }
  };

  const handleToggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);
  };

  const handleEndCall = () => {
    if (confirm('통화를 종료하시겠습니까?')) {
      // 수동 종료 시 88통화 메인으로 이동
      router.push('/call');
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">연결 중...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Heart className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-heartbeat" />
        <Heart className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-heartbeat" />
        <Heart className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-heartbeat" />
        <Heart className="absolute top-60 left-6 text-indigo-400/20 w-4 h-4 animate-heartbeat" />
        <Heart className="absolute bottom-60 left-12 text-purple-400/30 w-7 h-7 animate-heartbeat" />
      </div>

      {/* 상단 안내 */}
      <div className="text-center pt-10 pb-6 animate-fade-in relative z-10">
        <h1 className="text-2xl font-bold text-white mb-2">
          {isConnected ? "상대방이 연결되었습니다!" : "상대방을 기다리는 중..."}
        </h1>
        <p className="text-gray-300 text-sm mb-4">
          {isConnected ? "즐거운 대화를 시작해보세요!" : "최대 8분간 통화가 진행됩니다."}
        </p>
        
        {/* 통화 시간 표시 */}
        {isConnected && (
          <div className="flex items-center justify-center space-x-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 inline-flex border border-white/20">
            <Clock className="w-4 h-4 text-pink-400" />
            <span className="text-pink-400 font-bold">{formatTime(callDuration)}</span>
            <span className="text-white/60 text-sm">/ 8:00</span>
          </div>
        )}
      </div>

      {/* 프로필 영역 */}
      <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6 relative z-10">
        <div className="flex items-center gap-8">
          <ProfileAvatar
            src="/img/senior_man.png"
            alt="사용자 프로필"
            name="민수"
            age={29}
            location="서울 강남구"
            highlight={isConnected}
            isUser={true}
          />
          
          {/* 연결 상태 표시 */}
          <div className="flex flex-col items-center">
            <div className={`w-6 h-6 rounded-full mb-2 transition-all duration-300 ${
              isConnected 
                ? 'bg-green-400 animate-pulse-glow' 
                : 'bg-orange-400 animate-ping'
            }`}></div>
            <Heart className={`w-8 h-8 text-pink-400 ${
              isConnected ? 'animate-heartbeat' : 'animate-pulse'
            }`} fill="currentColor" />
            <div className={`w-6 h-6 rounded-full mt-2 transition-all duration-300 ${
              isConnected 
                ? 'bg-green-400 animate-pulse-glow' 
                : 'bg-orange-400 animate-ping'
            }`}></div>
          </div>
          
          <ProfileAvatar
            src="/img/senior_woman.png"
            alt="상대방 프로필"
            name="지현"
            age={28}
            location="서울 서초구"
            highlight={isConnected}
            isUser={false}
          />
        </div>

        {/* 연결 상태 메시지 */}
        <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-500 ${
          isConnected 
            ? 'bg-green-500/20 border border-green-400/30' 
            : 'bg-orange-500/20 border border-orange-400/30'
        }`}>
          <div className={`w-3 h-3 rounded-full ${
            isConnected 
              ? 'bg-green-400 animate-pulse' 
              : 'bg-orange-400 animate-ping'
          }`}></div>
          <span className={`text-sm font-medium ${
            isConnected 
              ? 'text-green-400' 
              : 'text-orange-400'
          }`}>
            {isConnected ? '통화 연결됨' : '연결 대기 중...'}
          </span>
        </div>

        {/* 남은 시간 표시 */}
        {isConnected && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
            <div className="text-center">
              <p className="text-white/60 text-sm mb-1">남은 시간</p>
              <p className="text-2xl font-bold text-white">
                {formatTime(480 - callDuration)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 하단 버튼 영역 */}
      <div className="px-6 pb-8 relative z-20">
        <div className="flex justify-between items-center gap-4">
          <button 
            onClick={handleReport}
            className="flex flex-col items-center justify-center w-20 h-20 bg-white/10 hover:bg-red-500/80 text-red-400 hover:text-white rounded-2xl shadow-lg transition-all duration-200 backdrop-blur-md border border-white/20"
          >
            <AlertCircle className="w-7 h-7 mb-1" />
            <span className="text-xs font-semibold">신고하기</span>
          </button>
          
          <button 
            onClick={handleToggleSpeaker}
            className={`flex flex-col items-center justify-center w-20 h-20 backdrop-blur-md rounded-2xl shadow-lg transition-all duration-200 border border-white/20 ${
              isSpeakerOn 
                ? 'bg-green-500/80 text-white' 
                : 'bg-white/10 hover:bg-green-500/80 text-green-400 hover:text-white'
            }`}
          >
            <Volume2 className="w-7 h-7 mb-1" />
            <span className="text-xs font-semibold">스피커</span>
          </button>
          
          <button 
            onClick={handleEndCall}
            className="flex flex-col items-center justify-center w-20 h-20 bg-white/10 hover:bg-red-500/80 text-gray-300 hover:text-white rounded-2xl shadow-lg transition-all duration-200 backdrop-blur-md border border-white/20"
          >
            <PhoneOff className="w-7 h-7 mb-1" />
            <span className="text-xs font-semibold">통화종료</span>
          </button>
        </div>
        
        <p className="text-center text-sm text-gray-400 mt-4">
          {isConnected 
            ? '즐거운 대화를 나누세요!' 
            : '잠시만 기다려주세요...'
          }
        </p>
      </div>
    </div>
  );
};

export default CallRoomPage;





//2번 째

// 'use client'
// import React, { useState, useEffect } from 'react';
// import Header from '@/components/Header';
// import { Heart, Phone, Clock, Users, Zap, Shield, Home, Bell, User } from 'lucide-react';
// import TabBarNavigation from '@/components/TabBarNavigation';

// const CallPage = () => {
//     const tabItems = [
//         { id: 'home', icon: Home, label: '홈', path: '/' },
//         { id: 'matching', icon: Users, label: '1:1매칭', path: '/matching' },
//         { id: 'call', icon: Phone, label: '88통화', path: '/call' },
//         { id: 'notification', icon: Bell, label: '알림', path: '/notification' },
//         { id: 'login', icon: User, label: '로그인', path: '/login' },
//       ];
//   const [currentTime, setCurrentTime] = useState(new Date());
//   const [isEventTime, setIsEventTime] = useState(false);
//   const [timeToEvent, setTimeToEvent] = useState('');
//   const [mounted, setMounted] = useState(false);

//   // 클라이언트에서만 마운트 상태 설정
//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   useEffect(() => {
//     if (!mounted) return;

//     const timer = setInterval(() => {
//       const now = new Date();
//       setCurrentTime(now);
      
//       // 매일 저녁 8시 체크 (20:00)
//       const eventHour = 20;
//       const currentHour = now.getHours();
//       const currentMinute = now.getMinutes();
      
//       // 8시 정각부터 8분간 (20:00 ~ 20:08)
//       const isNowEventTime = currentHour === eventHour && currentMinute < 8;
//       setIsEventTime(isNowEventTime);
      
//       // 다음 이벤트까지 남은 시간 계산
//       if (!isNowEventTime) {
//         const nextEvent = new Date(now);
        
//         if (currentHour < eventHour || (currentHour === eventHour && currentMinute >= 8)) {
//           // 오늘 8시가 지났거나 아직 안됐으면
//           if (currentHour >= eventHour) {
//             // 내일 8시로 설정
//             nextEvent.setDate(nextEvent.getDate() + 1);
//           }
//           nextEvent.setHours(eventHour, 0, 0, 0);
//         }
        
//         const timeDiff = nextEvent.getTime() - now.getTime();
//         const hours = Math.floor(timeDiff / (1000 * 60 * 60));
//         const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
//         const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
        
//         setTimeToEvent(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
//       }
//     }, 1000);

//     return () => clearInterval(timer);
//   }, [mounted]);

//   useEffect(() => {
//     const style = document.createElement('style');
//     style.textContent = `
//       @keyframes fade-in {
//         from { opacity: 0; transform: translateY(20px); }
//         to { opacity: 1; transform: translateY(0); }
//       }
//       @keyframes slide-up {
//         from { opacity: 0; transform: translateY(30px); }
//         to { opacity: 1; transform: translateY(0); }
//       }
//       @keyframes pulse-glow {
//         0%, 100% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.4); }
//         50% { box-shadow: 0 0 30px rgba(34, 197, 94, 0.6); }
//       }
//       .animate-fade-in {
//         animation: fade-in 0.5s ease-out;
//       }
//       .animate-slide-up {
//         animation: slide-up 0.5s ease-out 0.2s both;
//       }
//       .animate-pulse-glow {
//         animation: pulse-glow 2s ease-in-out infinite;
//       }
//     `;
//     document.head.appendChild(style);
    
//     return () => {
//       document.head.removeChild(style);
//     };
//   }, []);

//   const handleEventClick = () => {
//     if (mounted && isEventTime) {
//       console.log('88통화 매칭 시작!');
//       // 실제 매칭 로직 구현
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
//       {/* Background Hearts */}
//       <div className="absolute inset-0 overflow-hidden pointer-events-none">
//         <Heart className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-pulse" />
//         <Heart className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-bounce" style={{animationDelay: '1s'}} />
//         <Heart className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
//         <Heart className="absolute top-60 left-6 text-indigo-400/20 w-4 h-4 animate-pulse" style={{animationDelay: '2s'}} />
//         <Heart className="absolute bottom-60 left-12 text-purple-400/30 w-7 h-7 animate-pulse" style={{animationDelay: '1.5s'}} />
//       </div>

//       {/* Header */}
//       <Header />

//       {/* Main Content */}
//       <div className="flex-1 flex flex-col justify-center p-6 relative z-10 pb-24">
//         {/* Title Section */}
//         <div className="text-center mb-8 animate-fade-in">
//           <div className="w-24 h-24 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6 animate-pulse">
//             <Phone className="w-12 h-12 text-white" />
//           </div>
//           <h1 className="text-3xl font-bold text-white mb-4 leading-tight">
//             <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
//               88통화
//             </span>
//           </h1>
//           <p className="text-gray-300 text-lg leading-relaxed">
//             매일 저녁 8시, 8분간<br />
//             랜덤 이성과의 특별한 만남
//           </p>
//         </div>

//         {/* Gender Photos */}
//         <div className="flex justify-center items-center space-x-8 mb-8 animate-slide-up">
//           {/* Male Photo */}
//           <div className="flex flex-col items-center">
//             <div className="w-28 h-36 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl shadow-xl mb-3 overflow-hidden border-2 border-white/20">
//               <img 
//                 src="/img/senior_man.png"
//                 alt="남성 프로필"
//                 className="w-full h-full object-cover"
//                 onError={(e) => {
//                   e.target.style.display = 'none';
//                   e.target.nextSibling.style.display = 'flex';
//                 }}
//               />
//               <div className="w-full h-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-4xl" style={{display: 'none'}}>
//                 👨
//               </div>
//             </div>
//             <span className="text-white/80 text-sm font-medium">남성</span>
//           </div>

//           {/* Heart Connection */}
//           <div className="flex items-center">
//             <Heart className="w-8 h-8 text-pink-400 animate-pulse" fill="currentColor" />
//           </div>

//           {/* Female Photo */}
//           <div className="flex flex-col items-center">
//             <div className="w-28 h-36 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl shadow-xl mb-3 overflow-hidden border-2 border-white/20">
//               <img 
//                 src="/img/senior_woman.png"
//                 alt="여성 프로필"
//                 className="w-full h-full object-cover"
//                 onError={(e) => {
//                   e.target.style.display = 'none';
//                   e.target.nextSibling.style.display = 'flex';
//                 }}
//               />
//               <div className="w-full h-full bg-gradient-to-r from-pink-500 to-rose-500 flex items-center justify-center text-4xl" style={{display: 'none'}}>
//                 👩
//               </div>
//             </div>
//             <span className="text-white/80 text-sm font-medium">여성</span>
//           </div>
//         </div>

//         {/* Features */}
//         <div className="space-y-4 mb-8 animate-slide-up">
//           <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/20">
//             <div className="flex items-center space-x-4">
//               <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
//                 <Clock className="w-5 h-5 text-white" />
//               </div>
//               <div>
//                 <h3 className="font-semibold text-white">매일 저녁 8시 정각</h3>
//                 <p className="text-sm text-gray-300">8분간 진행되는 특별한 시간</p>
//               </div>
//             </div>
//           </div>

//           <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/20">
//             <div className="flex items-center space-x-4">
//               <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
//                 <Users className="w-5 h-5 text-white" />
//               </div>
//               <div>
//                 <h3 className="font-semibold text-white">랜덤 매칭</h3>
//                 <p className="text-sm text-gray-300">AI가 선별한 이성과의 자연스러운 만남</p>
//               </div>
//             </div>
//           </div>

//           <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/20">
//             <div className="flex items-center space-x-4">
//               <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
//                 <Shield className="w-5 h-5 text-white" />
//               </div>
//               <div>
//                 <h3 className="font-semibold text-white">안전한 환경</h3>
//                 <p className="text-sm text-gray-300">신원 확인된 회원들과의 안전한 통화</p>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Time Display & Event Button */}
//         <div className="space-y-6 animate-slide-up">
//           {/* Current Time Display */}
//           <div className="text-center">
//             <div className="text-white/60 text-sm mb-2">현재 시간</div>
//             <div className="text-2xl font-bold text-white">
//               {mounted ? currentTime.toLocaleTimeString('ko-KR', {
//                 hour: '2-digit',
//                 minute: '2-digit',
//                 second: '2-digit',
//                 hour12: false
//               }) : '--:--:--'}
//             </div>
//           </div>

//           {/* Event Status */}
//           {mounted && isEventTime ? (
//             <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-md rounded-2xl p-6 border border-green-400/30 text-center">
//               <div className="w-12 h-12 bg-green-500 rounded-full mx-auto flex items-center justify-center mb-4 animate-pulse">
//                 <Zap className="w-6 h-6 text-white" />
//               </div>
//               <h3 className="text-lg font-bold text-green-400 mb-2">88통화 진행중!</h3>
//               <p className="text-sm text-gray-300">지금 바로 참여하실 수 있습니다</p>
//             </div>
//           ) : (
//             <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center">
//               <div className="w-12 h-12 bg-orange-500 rounded-full mx-auto flex items-center justify-center mb-4">
//                 <Clock className="w-6 h-6 text-white" />
//               </div>
//               <h3 className="text-lg font-bold text-white mb-2">다음 88통화까지</h3>
//               <div className="text-3xl font-bold text-orange-400 mb-2">
//                 {mounted ? timeToEvent : '--:--:--'}
//               </div>
//               <p className="text-sm text-gray-300">매일 저녁 8시에 만나요!</p>
//             </div>
//           )}

//           {/* Event Button */}
//           <button
//             onClick={handleEventClick}
//             disabled={!mounted || !isEventTime}
//             className={`w-full py-5 rounded-2xl font-bold text-xl transition-all duration-200 flex items-center justify-center space-x-3 ${
//               mounted && isEventTime
//                 ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-xl hover:shadow-2xl transform hover:scale-[1.02] animate-pulse-glow'
//                 : 'bg-gray-600/60 text-gray-400 cursor-not-allowed'
//             }`}
//           >
//             <Phone className="w-6 h-6" />
//             <span>{mounted && isEventTime ? '88통화 참여하기' : '이벤트 대기중'}</span>
//           </button>

//           {(!mounted || !isEventTime) && (
//             <p className="text-center text-sm text-gray-400">
//               매일 저녁 8시부터 8분간 진행됩니다
//             </p>
//           )}
//         </div>
//       </div>
//       <TabBarNavigation tabItems={tabItems} />
//     </div>
//   );
// };

// export default CallPage;