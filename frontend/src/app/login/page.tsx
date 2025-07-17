"use client";
import React, { useState, useEffect } from 'react';
import { Heart, Eye, EyeOff, Mail, Lock } from 'lucide-react';
import TabBarNavigation from '@/components/TabBarNavigation';
import Header from '@/components/Header';
import { useRouter } from 'next/navigation';
import { useAuthActions, useAuthLoading, useSocialLoading, useLoginAttempts } from './store/AuthContext';
import { useGuestRoute } from './hooks/useGuestRoute';


const LoginPage = () => {
  const router = useRouter();
  
  // 🔒 게스트 전용 페이지 - 이미 로그인된 사용자는 메인 페이지로 리다이렉트
  const { shouldShowContent, loading: authLoading } = useGuestRoute();
  
  // 로컬 상태
  const [showPassword, setShowPassword] = useState(false);
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // 스토어 상태 및 액션
  const { login, socialLogin, requestPasswordReset } = useAuthActions();
  const loading = useAuthLoading();
  const socialLoading = useSocialLoading();
  const { attempts, maxAttempts, remainingAttempts, isLocked, remainingLockTime } = useLoginAttempts();

  const socialLogins = [
    { name: 'Google', color: 'from-red-500 to-orange-500', icon: '🔍', key: 'google' as keyof typeof socialLoading },
    { name: 'KakaoTalk', color: 'from-yellow-400 to-yellow-500', icon: '💬', key: 'kakao' as keyof typeof socialLoading },
    { name: 'Apple', color: 'from-gray-800 to-black', icon: '🍎', key: 'apple' as keyof typeof socialLoading },
    { name: 'Naver', color: 'from-green-500 to-green-600', icon: 'N', key: 'naver' as keyof typeof socialLoading }
  ];

  // 로그인 처리
  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoginError('');

    // 입력 검증
    if (!id.trim()) {
      setLoginError('아이디를 입력해주세요.');
      return;
    }

    if (!password.trim()) {
      setLoginError('비밀번호를 입력해주세요.');
      return;
    }

    // 계정 잠금 확인
    if (isLocked) {
      setLoginError(`계정이 잠겨있습니다. ${remainingLockTime}분 후 다시 시도해주세요.`);
      return;
    }

    try {
      const result = await login({ id: id.trim(), password });

      if (result.success) {
        // 로그인 성공 - 메인 페이지로 이동
        router.push('/');
      } else {
        setLoginError(result.error || '로그인에 실패했습니다.');
        
        // 로그인 시도 실패 경고
        if (result.attempts) {
          const remaining = maxAttempts - result.attempts;
          if (remaining > 0) {
            setLoginError(`${result.error || '로그인 실패'} (남은 시도: ${remaining}회)`);
          }
        }
      }
    } catch (error) {
      console.error('로그인 에러:', error);
      setLoginError('로그인 중 오류가 발생했습니다.');
    }
  };

  // 소셜 로그인 처리
  const handleSocialLogin = async (provider: string) => {
    try {
      const result = await socialLogin(provider);
      
      if (result.success) {
        router.push('/');
      } else {
        setLoginError(result.error || '소셜 로그인에 실패했습니다.');
      }
    } catch (error) {
      console.error('소셜 로그인 에러:', error);
      setLoginError(`${provider} 로그인 중 오류가 발생했습니다.`);
    }
  };

  // 비밀번호 찾기
  const handleForgotPassword = async () => {
    if (!id.trim()) {
      setLoginError('비밀번호를 찾으려면 먼저 아이디를 입력해주세요.');
      return;
    }

    try {
      const result = await requestPasswordReset(id.trim());
      
      if (result.success) {
        alert(result.message);
      } else {
        setLoginError(result.error || '비밀번호 재설정 요청에 실패했습니다.');
      }
    } catch (error) {
      console.error('비밀번호 재설정 에러:', error);
      setLoginError('비밀번호 재설정 요청 중 오류가 발생했습니다.');
    }
  };

  const handleSignupClick = () => {
    router.push('/signup');
  };

  // 입력값 변경시 에러 메시지 초기화
  useEffect(() => {
    // 입력값이 변경될 때만 에러 메시지 초기화 (loginError가 있을 때만)
    setLoginError('');
  }, [id, password]);

  // 계정 잠금 상태 표시
  if (isLocked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        <Header />
        <main className="flex-1 px-6 relative z-10 flex items-center justify-center">
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-red-500 to-red-600 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6">
              <Lock className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-4">계정이 잠겼습니다</h1>
            <p className="text-gray-300 mb-4">
              로그인 시도 횟수를 초과하여 계정이 일시적으로 잠겼습니다.
            </p>
            <p className="text-pink-400 text-lg font-semibold">
              {remainingLockTime}분 후 다시 시도할 수 있습니다.
            </p>
          </div>
        </main>
        <TabBarNavigation/>
      </div>
    );
  }

  // 🔄 인증 확인이 완료되지 않았으면 로딩 화면 표시
  if (!shouldShowContent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">
          {authLoading ? '인증 확인 중...' : '로딩 중...'}
        </div>
      </div>
    );
  }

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

        {/* Error Message */}
        {loginError && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-xl">
            <p className="text-red-300 text-sm text-center">{loginError}</p>
          </div>
        )}

        {/* Login Attempts Warning */}
        {attempts > 0 && !isLocked && (
          <div className="mb-4 p-3 bg-yellow-500/20 border border-yellow-500/50 rounded-xl">
            <p className="text-yellow-300 text-sm text-center">
              로그인 실패: {attempts}/{maxAttempts} (남은 시도: {remainingAttempts}회)
            </p>
          </div>
        )}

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
              disabled={loading}
              className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-white placeholder-gray-400 disabled:opacity-50"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleLogin();
                }
              }}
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
              disabled={loading}
              className="w-full pl-12 pr-12 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-white placeholder-gray-400 disabled:opacity-50"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleLogin();
                }
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={loading}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 disabled:opacity-50"
            >
              {showPassword ? 
                <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-300" /> : 
                <Eye className="w-5 h-5 text-gray-400 hover:text-gray-300" />
              }
            </button>
          </div>
          <button 
            type="button"
            onClick={handleLogin}
            disabled={loading || !id.trim() || !password.trim()}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-2xl font-semibold text-lg shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                로그인 중...
              </div>
            ) : (
              '로그인'
            )}
          </button>
        </div>

        {/* Forgot Password */}
        {!isLocked && (
          <div className="text-center mb-6">
            <button 
              type="button"
              onClick={handleForgotPassword}
              disabled={loading}
              className="text-pink-400 hover:text-pink-300 font-medium transition-colors duration-200 disabled:opacity-50"
            >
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
              type="button"
              onClick={() => handleSocialLogin(social.key)}
              disabled={loading || socialLoading[social.key]}
              className="flex items-center justify-center space-x-2 py-3 px-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl hover:bg-white/20 transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {socialLoading[social.key] ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <span className="text-xl">{social.icon}</span>
              )}
              <span className="text-sm font-medium text-white">
                {socialLoading[social.key] ? '연결 중...' : social.name}
              </span>
            </button>
          ))}
        </div>

        {/* Toggle Sign Up */}
        <div className="text-center mb-8">
          <span className="text-gray-300">
            아직 계정이 없으신가요?
          </span>
          <button
            type="button"
            className="ml-2 text-pink-400 hover:text-pink-300 font-semibold transition-colors duration-200"
            onClick={handleSignupClick}
          >
            회원가입
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 text-center text-xs text-gray-400 relative z-10 pb-24">
        <p>로그인 시 <span className="text-pink-400">이용약관</span> 및 <span className="text-pink-400">개인정보처리방침</span>에 동의하는 것으로 간주됩니다.</p>
      </footer>
      
      <TabBarNavigation/>
    </div>
  );
};

export default LoginPage;