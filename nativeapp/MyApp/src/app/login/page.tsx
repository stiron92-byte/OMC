import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import {
  useAuthActions,
  useAuthLoading,
  useLoginAttempts,
} from '../../shared/contexts/AuthContext';
import { getDeviceInfo } from '../../utils/deviceInfo';
import { useIsAuthenticated } from '../shared/contexts/AuthContext';
import { useNavigationState } from '@react-navigation/native';

const LoginScreen = ({ navigation }: any) => {
  // 로컬 상태
  const [showPassword, setShowPassword] = useState(false);
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // 스토어 상태 및 액션
  const { login } = useAuthActions();
  const loading = useAuthLoading();
  const {
    attempts,
    maxAttempts,
    remainingAttempts,
    isLocked,
    remainingLockTime,
  } = useLoginAttempts();

  // 로그인 처리
  const handleLogin = async () => {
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
      setLoginError(
        `계정이 잠겨있습니다. ${remainingLockTime}분 후 다시 시도해주세요.`,
      );
      return;
    }

    try {
      // 📱 로그인 시도 전 정보 출력
      console.log('🔐 ===== 로그인 시도 시작 =====');
      console.log('📤 로그인 입력 데이터:', {
        id: id.trim(),
        password: '[HIDDEN]', // 보안을 위해 비밀번호는 숨김
        passwordLength: password.length,
      });

      // 디바이스 정보 가져오기 및 출력
      const deviceInfo = await getDeviceInfo();
      console.log('📱 현재 디바이스 정보:', deviceInfo);

      // 실제 로그인 API 호출 (AuthContext의 login 함수에서 디바이스 정보 자동 수집)
      console.log('🚀 AuthContext.login() 호출 중...');
      const result = await login({ id: id.trim(), password });

      console.log('📥 로그인 API 응답:', {
        success: result.success,
        error: result.error,
        attempts: result.attempts,
        locked: result.locked,
      });

      if (result.success) {
        console.log('✅ 로그인 성공! 자동으로 메인 화면으로 이동합니다.');
        // 메인 화면으로 이동
        navigation.navigate('MainApp');
      } else {
        console.warn('❌ 로그인 실패:', result.error);
        setLoginError(result.error || '로그인에 실패했습니다.');

        // 로그인 시도 실패 경고
        if (result.attempts) {
          const remaining = maxAttempts - result.attempts;
          if (remaining > 0) {
            console.warn(`⚠️ 로그인 실패 - 남은 시도: ${remaining}회`);
            setLoginError(
              `${result.error || '로그인 실패'} (남은 시도: ${remaining}회)`,
            );
          }
        }
      }
    } catch (error) {
      console.error('❌ 로그인 에러:', error);
      setLoginError('로그인 중 오류가 발생했습니다.');
    }
  };

  // 소셜 로그인 처리 (추후 구현)
  const handleSocialLogin = (provider: string) => {
    Alert.alert('알림', `${provider} 로그인은 추후 구현될 예정입니다.`);
  };

  // 비밀번호 찾기 (추후 구현)
  const handleForgotPassword = () => {
    if (!id.trim()) {
      setLoginError('비밀번호를 찾으려면 먼저 아이디를 입력해주세요.');
      return;
    }
    Alert.alert('알림', '비밀번호 재설정 기능은 추후 구현될 예정입니다.');
  };

  const handleSignupClick = () => {
    navigation.navigate('Signup');
  };

  // 뒤로가기 처리
  const handleGoBack = () => {
    // 탭에서 온 경우 MainApp으로, 다른 페이지에서 온 경우 뒤로가기
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainApp');
    }
  };

  // 입력값 변경시 에러 메시지 초기화
  useEffect(() => {
    setLoginError('');
  }, [id, password]);

  // 계정 잠금 상태 표시
  if (isLocked) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.lockedContainer}>
          <View style={styles.lockedIcon}>
            <Text style={styles.lockedIconText}>🔒</Text>
          </View>
          <Text style={styles.lockedTitle}>계정이 잠겼습니다</Text>
          <Text style={styles.lockedDescription}>
            로그인 시도 횟수를 초과하여 계정이 일시적으로 잠겼습니다.
          </Text>
          <Text style={styles.lockedTime}>
            {remainingLockTime}분 후 다시 시도할 수 있습니다.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          {/* Background Hearts */}
          <View style={styles.backgroundHearts}>
            <Text style={[styles.heart, styles.heart1]}>💖</Text>
            <Text style={[styles.heart, styles.heart2]}>💕</Text>
            <Text style={[styles.heart, styles.heart3]}>💗</Text>
            <Text style={[styles.heart, styles.heart4]}>💖</Text>
            <Text style={[styles.heart, styles.heart5]}>💕</Text>
          </View>

          {/* Header with Back Button */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
              <Text style={styles.backButtonText}>← 뒤로</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>로그인</Text>
            <View style={styles.headerSpacer} />
          </View>

          {/* Hero Section */}
          <View style={styles.heroSection}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>💖</Text>
            </View>
            <Text style={styles.title}>로그인</Text>
            <Text style={styles.subtitle}>다시 만나서 반가워요!</Text>
          </View>

          {/* Error Message */}
          {loginError ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{loginError}</Text>
            </View>
          ) : null}

          {/* Login Attempts Warning */}
          {attempts > 0 && !isLocked ? (
            <View style={styles.warningContainer}>
              <Text style={styles.warningText}>
                로그인 실패: {attempts}/{maxAttempts} (남은 시도:{' '}
                {remainingAttempts}회)
              </Text>
            </View>
          ) : null}

          {/* Login Form */}
          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>📧</Text>
              <TextInput
                placeholder="아이디"
                placeholderTextColor="#9ca3af"
                value={id}
                onChangeText={setId}
                editable={!loading}
                style={styles.input}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                placeholder="비밀번호"
                placeholderTextColor="#9ca3af"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!loading}
                style={styles.input}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                disabled={loading}
                style={styles.eyeButton}
              >
                <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '🙈'}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading || !id.trim() || !password.trim()}
              style={[
                styles.loginButton,
                (loading || !id.trim() || !password.trim()) &&
                  styles.loginButtonDisabled,
              ]}
            >
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color="#ffffff" size="small" />
                  <Text style={styles.loadingText}>로그인 중...</Text>
                </View>
              ) : (
                <Text style={styles.loginButtonText}>로그인</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Forgot Password */}
          {!isLocked && (
            <TouchableOpacity
              onPress={handleForgotPassword}
              disabled={loading}
              style={styles.forgotPasswordContainer}
            >
              <Text style={styles.forgotPasswordText}>
                비밀번호를 잊으셨나요?
              </Text>
            </TouchableOpacity>
          )}

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>또는</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Login */}
          <View style={styles.socialContainer}>
            {[
              {
                name: 'KakaoTalk',
                icon: require('../../components/loginImg/kakao_login_medium_narrow.png'),
                key: 'kakao',
                type: 'image',
              },
              {
                name: 'Naver',
                icon: require('../../components/loginImg/naver_login.png'),
                key: 'naver',
                type: 'image',
              },
            ].map((social, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleSocialLogin(social.key)}
                disabled={loading}
                style={[
                  styles.unifiedSocialButton,
                  social.color && { backgroundColor: social.color },
                  loading && styles.socialButtonDisabled,
                ]}
              >
                <Image source={social.icon} style={styles.socialLoginImage} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Sign Up */}
          <View style={styles.signupContainer}>
            <Text style={styles.signupQuestion}>아직 계정이 없으신가요?</Text>
            <TouchableOpacity onPress={handleSignupClick}>
              <Text style={styles.signupLink}>회원가입</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              로그인 시 <Text style={styles.linkText}>이용약관</Text> 및{' '}
              <Text style={styles.linkText}>개인정보처리방침</Text>에 동의하는
              것으로 간주됩니다.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b', // indigo-900
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  backgroundHearts: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  heart: {
    position: 'absolute',
    fontSize: 20,
    opacity: 0.2,
  },
  heart1: {
    top: 64,
    left: 32,
  },
  heart2: {
    top: 128,
    right: 24,
  },
  heart3: {
    top: 192,
    left: 16,
  },
  heart4: {
    bottom: 128,
    right: 32,
  },
  heart5: {
    bottom: 192,
    left: 32,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 32,
    zIndex: 1,
  },
  logoContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#ec4899', // pink-500
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  logoText: {
    fontSize: 40,
    color: '#ffffff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#d1d5db', // gray-300
  },
  errorContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.2)', // red-500/20
    borderColor: 'rgba(239, 68, 68, 0.5)', // red-500/50
    borderWidth: 1,
    borderRadius: 12,
  },
  errorText: {
    color: '#fca5a5', // red-300
    fontSize: 14,
    textAlign: 'center',
  },
  warningContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: 'rgba(245, 158, 11, 0.2)', // yellow-500/20
    borderColor: 'rgba(245, 158, 11, 0.5)', // yellow-500/50
    borderWidth: 1,
    borderRadius: 12,
  },
  warningText: {
    color: '#fcd34d', // yellow-300
    fontSize: 14,
    textAlign: 'center',
  },
  formContainer: {
    marginBottom: 24,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: '#ffffff',
    fontSize: 16,
    paddingVertical: 0,
  },
  eyeButton: {
    padding: 8,
  },
  eyeIcon: {
    fontSize: 16,
  },
  loginButton: {
    backgroundColor: '#ec4899', // pink-500
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loginButtonDisabled: {
    opacity: 0.5,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  forgotPasswordContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  forgotPasswordText: {
    color: '#ec4899', // pink-400
    fontSize: 16,
    fontWeight: '500',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dividerText: {
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#9ca3af', // gray-400
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    gap: 12,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  unifiedSocialButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 4,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flex: 1,
  },
  customButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialButtonDisabled: {
    opacity: 0.5,
  },
  googleIconContainer: {
    marginRight: 10,
  },
  socialLoginImage: {
    width: '100%',
    height: 45,
    resizeMode: 'contain',
  },
  socialIcon: {
    fontSize: 18,
    marginRight: 10,
    fontWeight: 'bold',
  },
  socialText: {
    fontSize: 15,
    fontWeight: '600',
  },
  // 카카오톡 전용 스타일 (노란 배경에 검은 텍스트)
  kakaoIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  kakaoText: {
    color: '#3c1e1e',
    fontSize: 15,
    fontWeight: '600',
  },
  // 기본 스타일 (구글, 네이버용 - 흰색 텍스트)
  defaultIcon: {
    fontSize: 18,
    marginRight: 10,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  defaultText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  // 구글 전용 스타일 (구글 공식 디자인)
  googleButton: {
    borderWidth: 1,
    borderColor: '#747775',
  },
  googleText: {
    color: '#1f1f1f',
    fontSize: 15,
    fontWeight: '500',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  signupQuestion: {
    color: '#d1d5db', // gray-300
    fontSize: 16,
  },
  signupLink: {
    color: '#ec4899', // pink-400
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#9ca3af', // gray-400
    textAlign: 'center',
    lineHeight: 18,
  },
  linkText: {
    color: '#ec4899', // pink-400
  },
  lockedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  lockedIcon: {
    width: 80,
    height: 80,
    backgroundColor: '#ef4444', // red-500
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  lockedIconText: {
    fontSize: 40,
    color: '#ffffff',
  },
  lockedTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
    textAlign: 'center',
  },
  lockedDescription: {
    fontSize: 16,
    color: '#d1d5db', // gray-300
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  lockedTime: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ec4899', // pink-400
    textAlign: 'center',
  },
  // 🔙 헤더 관련 스타일 추가
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 20,
    paddingHorizontal: 0,
    marginBottom: 20,
    zIndex: 2,
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButtonText: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 60, // 설정 페이지와 동일하게 조정
  },
});

export default LoginScreen;
