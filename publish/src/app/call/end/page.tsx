'use client'
import React, { useState, useEffect, useRef } from 'react';
import { Heart, Phone, MessageCircle, Users, Star, ArrowLeft, Clock } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

const CallEndPage = () => {
  const [mounted, setMounted] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const styleAdded = useRef(false);
  
  // URL에서 통화 시간 가져오기 (초 단위)
  const callDuration = parseInt(searchParams?.get('duration') || '480');
  
  // 파트너 정보
  const partnerInfo = {
    name: '지현',
    age: 28,
    location: '서울 서초구',
    avatar: '/img/senior_woman.png'
  };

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
    style.id = 'call-end-animations';
    style.textContent = `
      @keyframes fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes slide-up {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes bounce-in {
        0% { opacity: 0; transform: scale(0.3); }
        50% { transform: scale(1.05); }
        70% { transform: scale(0.9); }
        100% { opacity: 1; transform: scale(1); }
      }
      @keyframes heartbeat {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }
      .animate-fade-in {
        animation: fade-in 0.6s ease-out forwards;
      }
      .animate-slide-up {
        animation: slide-up 0.6s ease-out 0.2s both;
      }
      .animate-bounce-in {
        animation: bounce-in 0.8s ease-out forwards;
      }
      .animate-heartbeat {
        animation: heartbeat 2s ease-in-out infinite;
      }
    `;
    
    if (!document.getElementById('call-end-animations')) {
      document.head.appendChild(style);
    }
    
    styleAdded.current = true;
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 이벤트 핸들러들
  const handleRecall = () => {
    // 재통화 요청
    if (confirm('같은 상대방과 재통화를 신청하시겠습니까?')) {
      alert('재통화 신청이 전송되었습니다!');
      router.push('/call');
    }
  };

  const handleOneOnOneMatch = () => {
    // 1:1 매칭 신청
    if (confirm('이 상대방과 1:1 매칭을 신청하시겠습니까?')) {
      alert('1:1 매칭 신청이 전송되었습니다!');
      router.push('/matching');
    }
  };

  const handleSubmitReview = () => {
    if (rating === 0) {
      alert('별점을 선택해주세요!');
      return;
    }
    
    // 후기 제출
    alert('후기가 등록되었습니다!');
    setShowReviewForm(false);
    setRating(0);
    setReview('');
  };

  const handleBackToMain = () => {
    router.push('/call');
  };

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
        <Heart className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-heartbeat" />
        <Heart className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-heartbeat" />
        <Heart className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-heartbeat" />
        <Heart className="absolute top-60 left-6 text-indigo-400/20 w-4 h-4 animate-heartbeat" />
        <Heart className="absolute bottom-60 left-12 text-purple-400/30 w-7 h-7 animate-heartbeat" />
      </div>

      {/* 헤더 */}
      <div className="flex items-center justify-between p-6 relative z-10">
        <button 
          onClick={handleBackToMain}
          className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-200"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <h1 className="text-lg font-bold text-white">통화 종료</h1>
        <div className="w-10 h-10"></div>
      </div>

      <div className="flex-1 flex flex-col p-6 relative z-10 pb-8">
        {/* 통화 완료 메시지 */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6 animate-bounce-in">
            <Phone className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">통화가 완료되었습니다!</h2>
          <p className="text-gray-300 mb-4">즐거운 시간이었나요?</p>
          
          {/* 통화 시간 표시 */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 inline-block">
            <div className="flex items-center space-x-2 text-pink-400">
              <Clock className="w-4 h-4" />
              <span className="font-bold">통화 시간: {formatTime(callDuration)}</span>
            </div>
          </div>
        </div>

        {/* 상대방 프로필 */}
        <div className="text-center mb-8 animate-slide-up">
          <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-pink-400/50 bg-gradient-to-r from-pink-500 to-purple-500">
            <img 
              src={partnerInfo.avatar}
              alt={`${partnerInfo.name} 프로필`}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div className="w-full h-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-3xl" style={{display: 'none'}}>
              👩
            </div>
          </div>
          <h3 className="text-xl font-bold text-white mb-1">
            {partnerInfo.name}, {partnerInfo.age}
          </h3>
          <p className="text-gray-300 text-sm">{partnerInfo.location}</p>
        </div>

        {/* 액션 버튼들 */}
        <div className="space-y-4 mb-8 animate-slide-up">
          <button
            onClick={handleRecall}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-2xl font-semibold flex items-center justify-center space-x-3 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
          >
            <Phone className="w-5 h-5" />
            <span>재통화 신청</span>
          </button>

          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-2xl font-semibold flex items-center justify-center space-x-3 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
          >
            <MessageCircle className="w-5 h-5" />
            <span>후기 남기기</span>
          </button>

          <button
            onClick={handleOneOnOneMatch}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-4 rounded-2xl font-semibold flex items-center justify-center space-x-3 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
          >
            <Users className="w-5 h-5" />
            <span>1:1 매칭 신청</span>
          </button>
        </div>

        {/* 후기 작성 폼 */}
        {showReviewForm && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-8 animate-slide-up">
            <h4 className="text-lg font-bold text-white mb-4 text-center">후기 작성</h4>
            
            {/* 별점 선택 */}
            <div className="mb-4">
              <p className="text-white/80 text-sm mb-2 text-center">만족도를 평가해주세요</p>
              <div className="flex justify-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className="transition-all duration-200 hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= rating 
                          ? 'text-yellow-400 fill-current' 
                          : 'text-gray-400'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* 후기 텍스트 */}
            <div className="mb-4">
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="통화는 어떠셨나요? 솔직한 후기를 남겨주세요."
                className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white placeholder-gray-400 resize-none focus:outline-none focus:border-pink-400 transition-all duration-200"
                rows={3}
                maxLength={200}
              />
              <p className="text-xs text-gray-400 mt-1 text-right">{review.length}/200</p>
            </div>

            {/* 제출 버튼 */}
            <div className="flex space-x-3">
              <button
                onClick={() => setShowReviewForm(false)}
                className="flex-1 bg-gray-600/60 text-gray-300 py-3 rounded-xl font-semibold hover:bg-gray-600/80 transition-all duration-200"
              >
                취소
              </button>
              <button
                onClick={handleSubmitReview}
                className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
              >
                등록
              </button>
            </div>
          </div>
        )}

        {/* 하단 안내 */}
        <div className="text-center text-gray-400 text-sm animate-slide-up">
          <p>다른 사람과 새로운 통화를 원하시면</p>
          <button 
            onClick={handleBackToMain}
            className="text-pink-400 font-semibold hover:text-pink-300 transition-colors duration-200"
          >
            88통화 메인으로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};

export default CallEndPage;