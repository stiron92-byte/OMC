// src/app/customer-service/components/QuickHelp.tsx - 빠른 도움말
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
} from 'react-native';
interface QuickHelpItem {
  icon: string;
  title: string;
  description: string;
  href: string;
}

const quickHelpItems: QuickHelpItem[] = [
  {
    icon: '❓',
    title: '자주 묻는 질문',
    description: 'FAQ에서 빠른 답변 찾기',
    href: '/faq',
  },
  {
    icon: '💳',
    title: '결제 & 환불',
    description: '결제 문제나 환불 요청',
    href: '/payment-help',
  },
  {
    icon: '🚩',
    title: '신고하기',
    description: '부적절한 행동이나 콘텐츠 신고',
    href: '/report',
  },
  {
    icon: '📄',
    title: '이용약관',
    description: '서비스 이용약관 및 정책',
    href: '/terms',
  },
  {
    icon: '⚙️',
    title: '계정 관리',
    description: '계정 설정 및 개인정보 관리',
    href: '/settings',
  },
  {
    icon: '👥',
    title: '커뮤니티 가이드',
    description: '안전하고 즐거운 이용을 위한 가이드',
    href: '/community-guide',
  },
];

const { width } = Dimensions.get('window');
const cardWidth = (width - 72) / 2; // padding 24*2 + gap 12*2

export const QuickHelp = () => {
  const handleQuickHelpClick = (item: QuickHelpItem) => {
    if (item.href === '/faq') {
      // FAQ 페이지는 실제로 구현될 예정
      Alert.alert('준비 중', 'FAQ 페이지로 이동합니다.');
    } else {
      // 다른 페이지들은 준비 중
      Alert.alert('준비 중', `${item.title} 페이지는 준비 중입니다.`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>빠른 도움말</Text>
      
      <View style={styles.grid}>
        {quickHelpItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.helpCard, { width: cardWidth }]}
            onPress={() => handleQuickHelpClick(item)}
            activeOpacity={0.8}
          >
            <View style={styles.cardContent}>
              <View style={styles.iconContainer}>
                <Text style={styles.iconText}>{item.icon}</Text>
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDescription}>{item.description}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* 추가 도움말 */}
      <View style={styles.additionalHelp}>
        <View style={styles.additionalContent}>
          <Text style={styles.additionalTitle}>
            💡 더 많은 도움이 필요하신가요?
          </Text>
          <Text style={styles.additionalDescription}>
            위의 방법으로 해결되지 않는 문제가 있으시면 언제든지 고객센터로 연락해주세요.
          </Text>
          <Text style={styles.additionalFooter}>
            평균 응답 시간: 2시간 이내
          </Text>
        </View>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  helpCard: {
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    marginBottom: 12,
  },
  cardContent: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 4,
  },
  cardDescription: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
  additionalHelp: {
    marginTop: 24,
    padding: 16,
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
    borderRadius: 16,
  },
  additionalContent: {
    alignItems: 'center',
  },
  additionalTitle: {
    color: '#e9d5ff',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 8,
  },
  additionalDescription: {
    color: 'rgba(233, 213, 255, 0.8)',
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    marginBottom: 12,
  },
  additionalFooter: {
    color: '#f3e8ff',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  iconText: {
    fontSize: 24,
    color: '#c7d2fe',
  },
}); 