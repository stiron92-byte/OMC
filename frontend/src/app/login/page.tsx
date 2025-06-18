"use client";
import React, { useState } from 'react';
import { Heart, ArrowLeft, Eye, EyeOff, Mail, Lock, MessageCircle, User, Home, Users, Phone, Bell } from 'lucide-react';
import TabBarNavigation from '@/components/TabBarNavigation';
import Header from '@/components/Header';
import { useRouter } from 'next/navigation';

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const router = useRouter();

  const tabItems = [
    { id: 'home', icon: Home, label: '홈', path: '/' },
    { id: 'matching', icon: Users, label: '1:1매칭', path: '/matching' },
    { id: 'call', icon: Phone, label: '88통화', path: '/call' },
    { id: 'notification', icon: Bell, label: '알림', path: '/notification' },
    { id: 'login', icon: User, label: '로그인', path: '/login' },
  ];

  const socialLogins = [
    { name: 'Google', color: 'from-red-500 to-orange-500', icon: '🔍' },
    { name: 'KakaoTalk', color: 'from-yellow-400 to-yellow-500', icon: '💬' },
    { name: 'Apple', color: 'from-gray-800 to-black', icon: '🍎' },
    { name: 'Naver', color: 'from-green-500 to-green-600', icon: 'N' }
  ];

  const handleSignupClick = () => {

    router.push('/signup')
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Heart className="absolute top-16 left-8 text-pink-400/20 w-6 h-6 animate-pulse" />
        <Heart className="absolute top-32 right-6 text-purple-400/30 w-8 h-8 animate-bounce" style={{animationDelay: '1s'}} />
        <Heart className="absolute top-48 left-4 text-indigo-400/25 w-4 h-4 animate-pulse" style={{animationDelay: '2s'}} />
        <Heart className="absolute bottom-32 right-8 text-pink-400/20 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
        <Heart className="absolute bottom-48 left-8 text-purple-400/25 w-7 h-7 animate-pulse" style={{animationDelay: '1.5s'}} />
      </div>

      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-1 px-6 relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6">
            <Heart className="w-10 h-10 text-white" fill="currentColor" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">로그인</h1>
          <p className="text-gray-300">다시 만나서 반가워요!</p>
        </div>

        {/* Login Form */}
        <div className="space-y-4 mb-6">
          <div className="relative">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <Mail className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="아이디"
              value={id}
              onChange={(e) => setId(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-white placeholder-gray-400"
            />
          </div>
          <div className="relative">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <Lock className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-12 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-white placeholder-gray-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2"
            >
              {showPassword ? 
                <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-300" /> : 
                <Eye className="w-5 h-5 text-gray-400 hover:text-gray-300" />
              }
            </button>
          </div>
          <button className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-2xl font-semibold text-lg shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200">
            로그인
          </button>
        </div>

        {/* Forgot Password */}
        {!isSignUp && (
          <div className="text-center mb-6">
            <button className="text-pink-400 hover:text-pink-300 font-medium transition-colors duration-200">
              비밀번호를 잊으셨나요?
            </button>
          </div>
        )}

        {/* Divider */}
        <div className="flex items-center mb-6">
          <div className="flex-1 h-px bg-white/20"></div>
          <span className="px-4 text-sm text-gray-400">또는</span>
          <div className="flex-1 h-px bg-white/20"></div>
        </div>

        {/* Social Login */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {socialLogins.map((social, index) => (
            <button
              key={index}
              className="flex items-center justify-center space-x-2 py-3 px-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl hover:bg-white/20 transition-all duration-200 hover:scale-[1.02]"
              onClick={e => social.name === '회원가입' ? e.preventDefault() : undefined}
            >
              <span className="text-xl">{social.icon}</span>
              <span className="text-sm font-medium text-white">{social.name}</span>
            </button>
          ))}
        </div>

        {/* Toggle Sign Up */}
        <div className="text-center mb-8">
          <span className="text-gray-300">
            {isSignUp ? '이미 계정이 있으신가요?' : '아직 계정이 없으신가요?'}
          </span>
          <button
            className="ml-2 text-pink-400 hover:text-pink-300 font-semibold transition-colors duration-200"
            onClick={handleSignupClick}
          >
            {isSignUp ? '로그인' : '회원가입'}
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 text-center text-xs text-gray-400 relative z-10 pb-24">
        <p>로그인 시 <span className="text-pink-400">이용약관</span> 및 <span className="text-pink-400">개인정보처리방침</span>에 동의하는 것으로 간주됩니다.</p>
      </footer>
      
      <TabBarNavigation tabItems={tabItems} />
    </div>
  );
};

export default LoginPage;