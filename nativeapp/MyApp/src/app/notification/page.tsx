// src/app/notification/page.tsx - 알림 페이지
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useIsAuthenticated } from '../../shared/contexts/AuthContext';

const NotificationScreen = () => {
  const navigation = useNavigation();
  const isAuthenticated = useIsAuthenticated();

  // 로그인된 사용자용 알림 데이터
  const authenticatedNotifications = [
    {
      id: 1,
      type: 'match',
      title: '새로운 매칭이 있어요! 💕',
      message: '당신과 잘 맞는 분이 나타났어요. 지금 확인해보세요!',
      time: '5분 전',
      isRead: false,
    },
    {
      id: 2,
      type: 'message',
      title: '새 메시지가 도착했어요 📨',
      message: '김철수님이 메시지를 보냈습니다.',
      time: '1시간 전',
      isRead: false,
    },
    {
      id: 3,
      type: 'system',
      title: '프로필 인증이 완료되었어요 ✅',
      message: '프로필 인증이 성공적으로 완료되었습니다.',
      time: '2시간 전',
      isRead: true,
    },
    {
      id: 4,
      type: 'event',
      title: '88 Call 이벤트 시작! 🎉',
      message: '지금 88 Call에 참여하고 특별한 만남을 경험해보세요.',
      time: '3시간 전',
      isRead: true,
    },
  ];

  // 비로그인 사용자용 기본 알림 데이터
  const guestNotifications = [
    {
      id: 1,
      type: 'welcome',
      title: '88 Call에 오신 것을 환영합니다! 🎉',
      message: '회원가입하고 특별한 만남을 시작해보세요.',
      time: '방금 전',
      isRead: false,
    },
    {
      id: 2,
      type: 'info',
      title: '서비스 이용 안내 📋',
      message: '88 Call의 다양한 기능을 알아보세요. 안전하고 즐거운 만남을 도와드립니다.',
      time: '1시간 전',
      isRead: false,
    },
    {
      id: 3,
      type: 'event',
      title: '신규 회원 혜택 안내 🎁',
      message: '지금 가입하면 특별한 혜택을 받을 수 있어요!',
      time: '2시간 전',
      isRead: true,
    },
    {
      id: 4,
      type: 'safety',
      title: '안전한 만남을 위한 가이드 🛡️',
      message: '88 Call의 안전 정책과 신고 방법을 확인해보세요.',
      time: '6시간 전',
      isRead: true,
    },
  ];

  // 로그인 상태에 따라 알림 데이터 선택
  const notifications = isAuthenticated
    ? authenticatedNotifications
    : guestNotifications;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'match':
        return '💕';
      case 'message':
        return '📨';
      case 'system':
        return '✅';
      case 'event':
        return '🎉';
      case 'welcome':
        return '🎉';
      case 'info':
        return '📋';
      case 'safety':
        return '🛡️';
      default:
        return '🔔';
    }
  };

  const handleNotificationPress = (notification: any) => {
    // 비로그인 상태에서 특정 알림을 누르면 로그인 페이지로 이동
    if (
      !isAuthenticated &&
      (notification.type === 'welcome' || notification.type === 'event')
    ) {
      (navigation as any).navigate('Login');
    }
    // 로그인 상태에서는 해당 기능으로 이동 (추후 구현)
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />

      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.title}>알림</Text>
        <View style={styles.placeholder} />
      </View>

      {/* 로그인 상태 안내 */}
      {!isAuthenticated && (
        <View style={styles.loginPrompt}>
          <Text style={styles.loginPromptText}>
            🔔 더 많은 알림을 받으려면 로그인해주세요
          </Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => (navigation as any).navigate('Login')}
          >
            <Text style={styles.loginButtonText}>로그인하기</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 알림 목록 */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {notifications.map((notification) => (
          <TouchableOpacity
            key={notification.id}
            style={[
              styles.notificationItem,
              !notification.isRead && styles.unreadItem,
            ]}
            onPress={() => handleNotificationPress(notification)}
          >
            <View style={styles.notificationIcon}>
              <Text style={styles.iconText}>
                {getNotificationIcon(notification.type)}
              </Text>
            </View>

            <View style={styles.notificationContent}>
              <Text
                style={[
                  styles.notificationTitle,
                  !notification.isRead && styles.unreadTitle,
                ]}
              >
                {notification.title}
              </Text>
              <Text style={styles.notificationMessage}>
                {notification.message}
              </Text>
              <Text style={styles.notificationTime}>
                {notification.time}
              </Text>
            </View>

            {!notification.isRead && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        ))}

        {/* 빈 상태 (실제로는 항상 알림이 있으므로 표시되지 않음) */}
        {notifications.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={styles.emptyText}>
              아직 알림이 없어요{'\n'}
              새로운 소식이 있으면 여기에 표시됩니다
            </Text>
          </View>
        )}

        {/* 하단 안내 메시지 */}
        <View style={styles.bottomInfo}>
          <Text style={styles.bottomInfoText}>
            {isAuthenticated
              ? '💡 실시간으로 새로운 알림을 받아보세요'
              : '💡 회원가입하시면 맞춤형 알림을 받을 수 있어요'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
  },
  title: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 60,
  },
  loginPrompt: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
    alignItems: 'center',
  },
  loginPromptText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
  },
  loginButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  notificationItem: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  unreadItem: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  notificationIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 24,
  },
  notificationContent: {
    flex: 1,
    justifyContent: 'center',
  },
  notificationTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  unreadTitle: {
    color: '#a5b4fc',
  },
  notificationMessage: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  notificationTime: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
    marginTop: 8,
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  bottomInfo: {
    marginTop: 20,
    marginBottom: 40,
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    alignItems: 'center',
  },
  bottomInfoText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default NotificationScreen; 