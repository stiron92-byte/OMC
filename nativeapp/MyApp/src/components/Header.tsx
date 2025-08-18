// src/components/Header.tsx - React Native 공통 헤더
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useNavigationState } from '@react-navigation/native';
import { useAuth } from '../shared/contexts/AuthContext';

// 화면 크기 가져오기
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MENU_WIDTH = 300;

// 메뉴 아이템 타입 정의
interface MenuItem {
  icon: string;
  label: string;
  screen: string;
  isLogout?: boolean;
}

const Header = () => {
  const navigation = useNavigation();
  const { state, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  // 애니메이션 값 - useRef로 감싸서 리렌더링 시에도 유지
  const slideAnim = useRef(new Animated.Value(MENU_WIDTH)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // 가짜 알림 개수 가져오기
  const fetchNotificationCount = async (): Promise<number> => {
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));
    const mockNotificationCounts = [0, 1, 2, 3, 5, 8, 12, 15, 0, 1, 2];
    const randomIndex = Math.floor(Math.random() * mockNotificationCounts.length);
    return mockNotificationCounts[randomIndex];
  };

  // 알림 개수 로딩
  const loadNotificationCount = async () => {
    try {
      setIsLoadingNotifications(true);
      const count = await fetchNotificationCount();
      setNotificationCount(count);
      console.log(`📧 알림 개수 업데이트: ${count}개`);
    } catch (error) {
      console.error('알림 개수 로딩 실패:', error);
      setNotificationCount(0);
    } finally {
      setIsLoadingNotifications(false);
    }
  };

  // 로그아웃 처리
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      console.log('🚀 로그아웃 시작...');
      
      await logout();
      
      console.log('✅ 로그아웃 완료');
      closeMenu();
      
      // 로그인 화면으로 이동
      (navigation as any).navigate('Login');
    } catch (error) {
      console.error('❌ 로그아웃 실패:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  // 메뉴 아이템 클릭 처리
  const handleMenuItemClick = async (item: MenuItem) => {
    if (item.isLogout) {
      if (state.isAuthenticated) {
        await handleLogout();
      } else {
        (navigation as any).navigate('Login');
        closeMenu();
      }
    } else {
      // 인증이 필요한 메뉴들 정의
      const authRequiredMenus = ['Profile', 'Settings', 'Privacy'];
      
      // 비로그인 상태에서 인증이 필요한 메뉴 클릭 시 로그인 페이지로 이동
      if (!state.isAuthenticated && authRequiredMenus.includes(item.screen)) {
        console.log(`로그인이 필요한 메뉴: ${item.label} - 로그인 페이지로 이동`);
        (navigation as any).navigate('Login');
        closeMenu();
        return;
      }
      
      console.log(`Navigate to ${item.screen}`);
      
      // Profile의 경우 탭으로 이동
      if (item.screen === 'Profile') {
        (navigation as any).navigate('MainApp', { 
          screen: 'Profile' 
        });
      } else {
        (navigation as any).navigate(item.screen);
      }
      closeMenu();
    }
  };

  // 알림 버튼 클릭
  const handleNotificationClick = () => {
    console.log('🔔 알림 버튼 클릭!');
    setNotificationCount(0);
    (navigation as any).navigate('Notification');
  };

  // 메뉴 열기
  const openMenu = () => {
    setIsMenuOpen(true);
    
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // 메뉴 닫기
  const closeMenu = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: MENU_WIDTH,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsMenuOpen(false);
    });
  };

  // 컴포넌트 마운트 시 알림 개수 로딩
  useEffect(() => {
    loadNotificationCount();
    
    const interval = setInterval(() => {
      loadNotificationCount();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // 메뉴 아이템 정의
  const menuItems: MenuItem[] = state.isAuthenticated ? [
    { icon: '👤', label: '마이 프로필', screen: 'Profile' },
    { icon: '⚙️', label: '설정', screen: 'Settings' },
    { icon: '🛡️', label: '개인정보 보호', screen: 'Privacy' },
    { icon: '🎧', label: '고객센터', screen: 'CustomerService' },
    { icon: '❓', label: 'FAQ', screen: 'FAQ' },
    { icon: '🚪', label: '로그아웃', screen: '', isLogout: true }
  ] : [
    { icon: '👤', label: '마이 프로필', screen: 'Profile' },
    { icon: '⚙️', label: '설정', screen: 'Settings' },
    { icon: '🛡️', label: '개인정보 보호', screen: 'Privacy' },
    { icon: '🎧', label: '고객센터', screen: 'CustomerService' },
    { icon: '❓', label: 'FAQ', screen: 'FAQ' },
    { icon: '🔑', label: '로그인', screen: 'Login', isLogout: true }
  ];

  return (
    <>
      <SafeAreaView style={styles.headerContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <View style={styles.header}>
          <View style={styles.placeholder} />
          <View style={styles.rightSection}>
            {/* 알림 버튼 */}
            <TouchableOpacity
              style={styles.iconButton}
              onPress={handleNotificationClick}
              disabled={isLoadingNotifications}
            >
              <Text style={styles.iconText}>🔔</Text>
              {/* 알림 개수 뱃지 */}
              {!isLoadingNotifications && notificationCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </Text>
                </View>
              )}
              {/* 로딩 표시 */}
              {isLoadingNotifications && (
                <View style={styles.loadingBadge}>
                  <View style={styles.loadingDot} />
                </View>
              )}
            </TouchableOpacity>
            
            {/* 햄버거 메뉴 버튼 */}
            <TouchableOpacity
              style={styles.iconButton}
              onPress={openMenu}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.iconText}>☰</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      {/* 사이드 메뉴 모달 */}
      <Modal
        visible={isMenuOpen}
        transparent={true}
        animationType="none"
        onRequestClose={closeMenu}
      >
        {console.log('📺 Modal 렌더링됨 - visible:', isMenuOpen)}
        {/* 오버레이 */}
        <Animated.View
          style={[styles.overlay, { opacity: opacityAnim }]}
        >
          <TouchableOpacity
            style={styles.overlayTouchable}
            onPress={closeMenu}
            activeOpacity={1}
          />
        </Animated.View>

        {/* 사이드 메뉴 */}
        <Animated.View
          style={[
            styles.sideMenu,
            {
              transform: [{ translateX: slideAnim }]
            }
          ]}
        >
          {/* 메뉴 헤더 */}
          <View style={styles.menuHeader}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={closeMenu}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
            <View style={styles.userInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>👤</Text>
              </View>
              <View style={styles.userText}>
                <Text style={styles.greeting}>
                  {state.isAuthenticated && state.user?.name 
                    ? `안녕하세요 ${state.user.name}님!` 
                    : '안녕하세요!'
                  }
                </Text>
                <Text style={styles.subText}>멋진 하루 보내세요 💕</Text>
              </View>
            </View>
          </View>

          {/* 메뉴 아이템들 */}
          <View style={styles.menuContent}>
            {menuItems.map((item, index) => {
              const isLogout = item.isLogout;
              const isLogoutDisabled = isLogout && state.isAuthenticated && isLoggingOut;
              
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.menuItem,
                    isLogout ? styles.logoutItem : styles.normalItem,
                    isLogoutDisabled && styles.disabledItem
                  ]}
                  onPress={() => handleMenuItemClick(item)}
                  disabled={isLogoutDisabled}
                >
                  <View style={[
                    styles.menuIconContainer,
                    isLogout ? styles.logoutIconContainer : styles.normalIconContainer
                  ]}>
                    {isLogoutDisabled ? (
                      <Text style={styles.loadingText}>⏳</Text>
                    ) : (
                      <Text style={styles.menuIcon}>{item.icon}</Text>
                    )}
                  </View>
                  <Text style={[
                    styles.menuLabel,
                    isLogout ? styles.logoutLabel : styles.normalLabel
                  ]}>
                    {isLogoutDisabled ? '로그아웃 중...' : item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* 메뉴 푸터 */}
          <View style={styles.menuFooter}>
            <Text style={styles.footerText}>
              LoveApp v1.0{'\n'}
              © 2024 All rights reserved
            </Text>
          </View>
        </Animated.View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#1e1b4b',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 1, // 16 → 12로 줄임
    backgroundColor: '#1e1b4b',
  },
  placeholder: {
    flex: 1,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    position: 'relative',
  },
  iconText: {
    fontSize: 20,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  loadingBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#6b7280',
    borderRadius: 6,
    width: 12,
    height: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingDot: {
    width: 4,
    height: 4,
    backgroundColor: 'white',
    borderRadius: 2,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    zIndex: 999, // 높은 zIndex 추가
  },
  overlayTouchable: {
    flex: 1,
  },
  sideMenu: {
    position: 'absolute',
    top: 60, // iOS SafeArea 고려한 고정값
    right: 0,
    width: MENU_WIDTH,
    bottom: 0, // height 대신 bottom 사용으로 자동 높이 조정
    backgroundColor: '#1f2937',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    zIndex: 1000, // 가장 높은 zIndex 설정
  },
  menuHeader: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(156, 163, 175, 0.3)',
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    zIndex: 1001, // 사이드메뉴보다 더 높게 설정
  },
  closeButtonText: {
    color: '#d1d5db',
    fontSize: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 40,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 24,
    color: 'white',
  },
  userText: {
    flex: 1,
  },
  greeting: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  subText: {
    fontSize: 14,
    color: '#d1d5db',
    marginTop: 2,
  },
  menuContent: {
    flex: 1,
    padding: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  normalItem: {
    backgroundColor: 'rgba(71, 85, 105, 0.6)',
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  logoutItem: {
    backgroundColor: 'rgba(55, 65, 81, 0.6)',
    borderColor: 'rgba(220, 38, 38, 0.3)',
  },
  disabledItem: {
    opacity: 0.5,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  normalIconContainer: {
    backgroundColor: 'rgba(99, 102, 241, 0.8)',
  },
  logoutIconContainer: {
    backgroundColor: 'rgba(220, 38, 38, 0.8)',
  },
  menuIcon: {
    fontSize: 20,
    color: 'white',
  },
  loadingText: {
    fontSize: 16,
    color: 'white',
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  normalLabel: {
    color: '#a5b4fc',
  },
  logoutLabel: {
    color: '#fca5a5',
  },
  menuFooter: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(156, 163, 175, 0.3)',
    backgroundColor: 'rgba(17, 24, 39, 0.6)',
  },
  footerText: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 16,
  },
  userMenuText: {
    fontSize: 12,
    color: '#9ca3af',
    lineHeight: 16,
  },
});

export default Header; 