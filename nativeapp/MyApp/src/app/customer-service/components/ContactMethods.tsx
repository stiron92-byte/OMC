// src/app/customer-service/components/ContactMethods.tsx - 연락 방법들
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
} from 'react-native';
interface ContactMethod {
  icon: string;
  title: string;
  description: string;
  action: string;
  href?: string;
  isEmergency?: boolean;
}

const contactMethods: ContactMethod[] = [
  {
    icon: '💬',
    title: '1:1 채팅 상담',
    description: '실시간으로 빠른 답변을 받아보세요',
    action: '채팅 시작하기',
    href: '/chat',
  },
  {
    icon: '📧',
    title: '이메일 문의',
    description: '자세한 내용을 메일로 보내주세요',
    action: 'support@loveapp.com',
    href: 'mailto:support@loveapp.com',
  },
  {
    icon: '📞',
    title: '전화 상담',
    description: '긴급한 문의사항은 전화로 연락하세요',
    action: '1588-1234',
    href: 'tel:1588-1234',
  },
  {
    icon: '⚠️',
    title: '신고/제재 문의',
    description: '부적절한 사용자나 콘텐츠를 신고해주세요',
    action: '신고하기',
    href: '/report',
    isEmergency: true,
  },
];

export const ContactMethods = () => {
  const handleContactClick = async (method: ContactMethod) => {
    if (method.href) {
      if (method.href.startsWith('mailto:') || method.href.startsWith('tel:')) {
        try {
          const supported = await Linking.canOpenURL(method.href);
          if (supported) {
            await Linking.openURL(method.href);
          } else {
            Alert.alert('오류', '이 기능을 사용할 수 없습니다.');
          }
        } catch (error) {
          Alert.alert('오류', '연결에 실패했습니다.');
        }
      } else {
        // 내부 페이지 링크는 추후 네비게이션으로 처리
        Alert.alert('준비 중', `${method.title} 기능은 준비 중입니다.`);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>문의 방법</Text>
      <View style={styles.methodsContainer}>
        {contactMethods.map((method, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.methodCard,
              method.isEmergency ? styles.emergencyCard : styles.normalCard,
            ]}
            onPress={() => handleContactClick(method)}
            activeOpacity={0.8}
          >
            <View style={styles.cardContent}>
              <View
                style={[
                  styles.iconContainer,
                  method.isEmergency ? styles.emergencyIcon : styles.normalIcon,
                ]}
              >
                <Text style={styles.iconText}>
                  {method.icon}
                </Text>
              </View>
              <View style={styles.textContent}>
                <Text style={styles.methodTitle}>{method.title}</Text>
                <Text style={styles.methodDescription}>{method.description}</Text>
                <Text
                  style={[
                    styles.methodAction,
                    method.isEmergency ? styles.emergencyAction : styles.normalAction,
                  ]}
                >
                  {method.action}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  methodsContainer: {
    gap: 12,
  },
  methodCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  normalCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  emergencyCard: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  normalIcon: {
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
  },
  emergencyIcon: {
    backgroundColor: 'rgba(239, 68, 68, 0.3)',
  },
  textContent: {
    flex: 1,
  },
  methodTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  methodDescription: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 8,
  },
  methodAction: {
    fontSize: 12,
    fontWeight: '500',
  },
  normalAction: {
    color: '#a5b4fc',
  },
  emergencyAction: {
    color: '#fca5a5',
  },
  iconText: {
    fontSize: 24,
  },
}); 