'use client'
import React, { useState, useRef, useEffect } from 'react';
import { Heart, Play, Home, Users, Phone, Bell, User, Camera, Sparkles, MessageCircle, Menu, Volume2, X, Image, CameraIcon } from 'lucide-react';
import TabBarNavigation from '@/components/TabBarNavigation';
import { usePathname, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { useAuth, useIsAuthenticated, useUser } from '@/store/AuthContext';



const LoveAppMain = () => {
  // 🔍 인증 상태 가져오기
  const { state: authState } = useAuth();
  const isAuthenticated = useIsAuthenticated();
  const user = useUser();

  const [showCameraModal, setShowCameraModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const pathname = usePathname();
  const router = useRouter();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  

  // 🔍 컴포넌트 마운트시 로그인 정보 확인
  useEffect(() => {
    console.log('=== 메인페이지 로그인 정보 확인 ===');
    console.log('1. isAuthenticated:', isAuthenticated);
    console.log('2. user 정보:', user);
    console.log('3. 전체 authState:', authState);
    console.log('4. localStorage accessToken:', 
      typeof window !== 'undefined' ? localStorage.getItem('accessToken') : 'undefined'
    );
    console.log('===============================');
  }, [isAuthenticated, user, authState]);

  // 🔍 로그인 상태 변경시마다 로그 출력
  useEffect(() => {
    console.log('🔄 로그인 상태 변경 감지!');
    console.log('- isAuthenticated:', isAuthenticated);
    console.log('- user:', user);
    
    if (isAuthenticated && user) {
      console.log(`✅ ${user.nickname || user.name}님이 로그인했습니다!`);
    } else {
      console.log('❌ 로그아웃 상태입니다.');
    }
  }, [isAuthenticated, user]);


  // 카메라 모달 열기
  const handleCameraClick = () => {
    console.log('📷 카메라 버튼 클릭 - 로그인 상태:', isAuthenticated);
    setShowCameraModal(true);
  };

  // 카메라로 촬영
  const handleTakePhoto = () => {
    if (cameraInputRef.current) {
      cameraInputRef.current.click();
    }
    setShowCameraModal(false);
  };

  // 앨범에서 선택
  const handleSelectFromGallery = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
    setShowCameraModal(false);
  };

  // 파일 선택 처리
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      console.log('📸 이미지 선택됨:', {
        fileName: file.name,
        fileSize: file.size,
        user: user?.name || '익명',
        isAuthenticated
      });

      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target.result);
        console.log('✅ 이미지 로드 완료');
        alert(`${user?.nickname || user?.name || '사용자'}님의 이미지가 선택되었습니다!`);
      };
      reader.readAsDataURL(file);
    }
  };

  const featuredContent = [
    { 
      id: 1, 
      title: "오늘의 운세", 
      subtitle: "사랑 운세 확인하기",
      category: "신규",
      bgColor: "from-pink-400 to-rose-500",
      icon: <Sparkles className="w-6 h-6" />
    },
    { 
      id: 2, 
      title: "매칭 스토리", 
      subtitle: "성공한 커플들의 이야기",
      category: "",
      bgColor: "from-purple-400 to-pink-400",
      icon: <MessageCircle className="w-6 h-6" />
    },
    { 
      id: 3, 
      title: "데이트 코스", 
      subtitle: "완벽한 첫 데이트",
      category: "",
      bgColor: "from-blue-400 to-purple-400",
      icon: <Camera className="w-6 h-6" />
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-900 via-purple-900 to-pink-900 text-white relative overflow-hidden">
      {/* 🔍 디버그 정보 표시 (개발용)
      <div className="fixed top-4 right-4 bg-black/80 text-white p-2 rounded text-xs z-50 max-w-xs">
        <div>로그인: {isAuthenticated ? '✅' : '❌'}</div>
        <div>사용자: {user?.nickname || '없음'}</div>
        <div>ID: {user?.id || '없음'}</div>
      </div> */}

      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Stars */}
        <div className="absolute top-20 left-10 w-1 h-1 bg-white rounded-full opacity-60 animate-pulse"></div>
        <div className="absolute top-32 right-20 w-1.5 h-1.5 bg-white rounded-full opacity-80 animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-48 left-24 w-1 h-1 bg-white rounded-full opacity-70 animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-64 right-32 w-2 h-2 bg-white rounded-full opacity-50 animate-pulse" style={{animationDelay: '0.5s'}}></div>
        
        {/* Floating Hearts */}
        <div className="absolute top-40 right-16 opacity-20">
          <Heart className="w-8 h-8 text-pink-300 animate-pulse" fill="currentColor" />
        </div>
        <div className="absolute bottom-40 left-12 opacity-15">
          <Heart className="w-12 h-12 text-rose-300 animate-bounce" fill="currentColor" style={{animationDelay: '1.5s'}} />
        </div>
        
        {/* Abstract Shapes */}
        <div className="absolute top-60 left-8 w-16 h-16 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-sm"></div>
        <div className="absolute bottom-60 right-8 w-24 h-24 bg-gradient-to-br from-blue-400/15 to-purple-400/15 rounded-full blur-md"></div>
        
        {/* Curved Line */}
        <svg className="absolute top-32 right-0 w-32 h-32 opacity-30" viewBox="0 0 100 100">
          <path d="M20 80 Q 50 20 80 60" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none" />
        </svg>
      </div>

      {/* Header */}
      <Header />

      {/* Main Content */}
      <div className="flex-1 px-6 pb-32 relative z-10">
        {/* Featured Section */}
        <div className="text-center mb-12">
          {/* Curved Arrow */}
          <div className="flex justify-end">
            <svg className="w-16 h-16 opacity-60" viewBox="0 0 100 100">
              <path d="M20 20 Q 60 10 80 50 L 75 45 M 80 50 L 75 55" stroke="rgba(255,255,255,0.6)" strokeWidth="2" fill="none" />
            </svg>
          </div>
          
          {/* Main CTA */}
          <div className="bg-white/10 backdrop-blur-md rounded-full px-8 py-4 mb-12 border border-white/20">
            <div className="flex items-center justify-between">
              <div className="text-left">
                <h2 className="text-lg font-medium mb-1">
                  {isAuthenticated ? `${user?.nickname || user?.name}님을 위한 추천` : '오늘의 추천'}
                </h2>
                <p className="text-white/80">호흡 이완 명상</p>
              </div>
              <button className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Play className="w-6 h-6 text-white ml-1" />
              </button>
            </div>
          </div>

          {/* Main Character */}
          <div className="relative mb-8">
            {/* Large Heart Character or Profile Image */}
            <div className="w-48 h-48 mx-auto relative">
              <div className="w-full h-full bg-gradient-to-br from-pink-300/60 to-purple-300/60 rounded-full backdrop-blur-sm flex items-center justify-center relative overflow-hidden border-4 border-white/20">
                {selectedImage ? (
                  <>
                    {/* 선택된 이미지 표시 */}
                    <img 
                      src={selectedImage} 
                      alt="프로필 이미지" 
                      className="w-full h-full object-cover"
                    />
                    {/* 이미지 위 오버레이 */}
                    <div className="absolute inset-0 bg-gradient-to-br from-pink-400/20 to-purple-400/20"></div>
                  </>
                ) : (
                  // 기본 하트 아이콘
                  <Heart className="w-24 h-24 text-white/90" fill="currentColor" />
                )}
                
                {/* Floating elements around */}
                <div className="absolute -top-4 -right-4 w-8 h-8 bg-pink-400/30 rounded-full backdrop-blur-sm flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="absolute -bottom-4 -left-4 w-6 h-6 bg-purple-400/30 rounded-full backdrop-blur-sm flex items-center justify-center">
                  <Heart className="w-3 h-3 text-white" fill="currentColor" />
                </div>
              </div>
              
              {/* Glow effect */}
              <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-pink-400/20 to-purple-400/20 rounded-full blur-xl"></div>
            </div>
            
            {/* Small decorative elements */}
            <div className="absolute bottom-0 left-1/4 w-4 h-4 bg-gradient-to-r from-yellow-300 to-orange-300 rounded-full opacity-80"></div>
            <div className="absolute bottom-8 right-1/4 w-3 h-3 bg-gradient-to-r from-blue-300 to-cyan-300 rounded-full opacity-70"></div>
          </div>

          <p className="text-white/80 text-lg mb-8">
            {isAuthenticated 
              ? `안녕하세요 ${user?.nickname || user?.name}님! ${selectedImage ? '멋진 프로필 사진이네요!' : '오늘도 멋진 하루 되세요!'}`
              : selectedImage 
                ? '멋진 프로필 사진이네요!' 
                : '바로 지금, 꿈의 사랑을 만나보세요'
            }
          </p>
        </div>

        {/* Content Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {featuredContent.map((item) => (
            <div key={item.id} className="relative">
              {item.category && (
                <div className="absolute -top-2 -left-2 z-10">
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                    {item.category}
                  </span>
                </div>
              )}
              <div className={`bg-gradient-to-br ${item.bgColor} rounded-2xl p-4 h-32 relative overflow-hidden`}>
                <div className="absolute top-3 right-3 text-white/80">
                  {item.icon}
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-white font-medium text-sm mb-1">{item.title}</h3>
                  <p className="text-white/80 text-xs">{item.subtitle}</p>
                </div>
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-8 translate-x-8"></div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-4">
          <button 
            onClick={() => {
              console.log('💕 1:1 매칭 버튼 클릭 - 로그인 상태:', isAuthenticated);
              if (!isAuthenticated) {
                console.log('🚫 로그인이 필요합니다. 로그인 페이지로 이동합니다.');
                router.push('/login');
              } else {
                console.log('✅ 로그인 상태 확인됨. 매칭 페이지로 이동합니다.');
                router.push('/matching');
              }
            }}
            className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 hover:bg-white/20 transition-all duration-200"
          >
            <Users className="w-8 h-8 text-white/80 mx-auto mb-2" />
            <span className="text-white/80 text-sm">1:1 매칭</span>
          </button>
          
          <button 
            onClick={() => {
              console.log('💬 채팅 버튼 클릭 - 로그인 상태:', isAuthenticated);
              if (!isAuthenticated) {
                router.push('/login');
              }
            }}
            className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 hover:bg-white/20 transition-all duration-200"
          >
            <MessageCircle className="w-8 h-8 text-white/80 mx-auto mb-2" />
            <span className="text-white/80 text-sm">채팅</span>
          </button>
          
          <button 
            onClick={handleCameraClick}
            className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 hover:bg-white/20 transition-all duration-200"
          >
            <Camera className="w-8 h-8 text-white/80 mx-auto mb-2" />
            <span className="text-white/80 text-sm">프로필</span>
          </button>
        </div>
      </div>

      {/* 카메라/앨범 선택 모달 */}
      {showCameraModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 w-full max-w-sm">
            {/* 모달 헤더 */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">사진 선택</h3>
              <button
                onClick={() => setShowCameraModal(false)}
                className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-200"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* 선택 옵션들 */}
            <div className="space-y-4">
              <button
                onClick={handleTakePhoto}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-2xl font-semibold flex items-center justify-center space-x-3 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
              >
                <CameraIcon className="w-6 h-6" />
                <span>카메라로 촬영</span>
              </button>

              <button
                onClick={handleSelectFromGallery}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-2xl font-semibold flex items-center justify-center space-x-3 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
              >
                <Image className="w-6 h-6" />
                <span>앨범에서 선택</span>
              </button>

              <button
                onClick={() => setShowCameraModal(false)}
                className="w-full bg-gray-600/60 text-gray-300 py-4 rounded-2xl font-semibold hover:bg-gray-600/80 transition-all duration-200"
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 숨겨진 파일 입력 요소들 */}
      {/* 앨범에서 선택 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* 카메라로 촬영 (모바일에서 카메라 직접 열림) */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Bottom Navigation */}
      <TabBarNavigation/>
    </div>
  );
};

export default LoveAppMain;