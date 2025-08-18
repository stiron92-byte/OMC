// src/app/privacy/page.tsx - 개인정보 보호 페이지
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

const PrivacyScreen = () => {
  const navigation = useNavigation();

  const privacySections = [
    {
      title: '📋 개인정보 수집 및 이용',
      content: [
        '• 수집 목적: 회원가입, 서비스 제공, 매칭 서비스',
        '• 수집 항목: 이름, 생년월일, 연락처, 프로필 사진',
        '• 보유 기간: 회원 탈퇴 시까지',
        '• 이용자는 개인정보 수집에 동의하지 않을 권리가 있으나, 서비스 이용이 제한될 수 있습니다.',
      ]
    },
    {
      title: '🔒 개인정보 보호 및 보안',
      content: [
        '• 개인정보는 암호화되어 안전하게 저장됩니다',
        '• 제3자에게 개인정보를 제공하지 않습니다',
        '• 정기적인 보안 점검을 실시합니다',
        '• SSL 인증서를 통한 데이터 전송 보호',
      ]
    },
    {
      title: '👥 개인정보 제3자 제공',
      content: [
        '• 원칙적으로 개인정보를 제3자에게 제공하지 않습니다',
        '• 법령에 의한 요구가 있는 경우 예외적으로 제공할 수 있습니다',
        '• 사전 동의를 받은 경우에만 제공합니다',
      ]
    },
    {
      title: '⚙️ 개인정보 처리 위탁',
      content: [
        '• 서비스 개선을 위해 일부 업무를 외부 전문업체에 위탁할 수 있습니다',
        '• 위탁업체: AWS (서버 호스팅), Firebase (알림 서비스)',
        '• 위탁업무: 서버 운영, 푸시 알림 발송',
      ]
    },
    {
      title: '🔧 개인정보 권리 및 행사',
      content: [
        '• 개인정보 열람권: 본인의 개인정보 처리 현황을 확인할 수 있습니다',
        '• 정정·삭제권: 잘못된 정보의 수정이나 삭제를 요구할 수 있습니다',
        '• 처리정지권: 개인정보 처리 중단을 요구할 수 있습니다',
        '• 손해배상권: 개인정보 침해로 인한 손해 배상을 요구할 수 있습니다',
      ]
    },
    {
      title: '🍪 쿠키 및 자동수집 정보',
      content: [
        '• 서비스 이용 기록, 접속 로그, 쿠키를 자동으로 수집할 수 있습니다',
        '• 수집 목적: 서비스 개선, 맞춤형 서비스 제공',
        '• 쿠키 설정을 통해 수집을 거부할 수 있습니다',
      ]
    },
  ];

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
        <Text style={styles.title}>개인정보 보호</Text>
        <View style={styles.placeholder} />
      </View>

      {/* 콘텐츠 */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* 소개 */}
        <View style={styles.introSection}>
          <Text style={styles.introTitle}>🛡️ 개인정보 처리방침</Text>
          <Text style={styles.introText}>
            LoveApp은 이용자의 개인정보를 소중히 여기며, 관련 법령에 따라 개인정보를 보호하고 있습니다.
            {'\n\n'}
            아래 내용을 통해 개인정보 처리 현황을 확인하실 수 있습니다.
          </Text>
        </View>

        {/* 각 섹션 */}
        {privacySections.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.content.map((item, itemIndex) => (
                <Text key={itemIndex} style={styles.contentItem}>
                  {item}
                </Text>
              ))}
            </View>
          </View>
        ))}

        {/* 연락처 정보 */}
        <View style={styles.contactSection}>
          <Text style={styles.contactTitle}>📞 개인정보 보호 문의</Text>
          <Text style={styles.contactInfo}>
            개인정보 처리에 관한 문의사항이 있으시면{'\n'}
            고객센터를 통해 연락해 주세요.
          </Text>
          <TouchableOpacity style={styles.contactButton}>
            <Text style={styles.contactButtonText}>고객센터 바로가기</Text>
          </TouchableOpacity>
        </View>

        {/* 최종 업데이트 */}
        <View style={styles.updateSection}>
          <Text style={styles.updateText}>
            최종 업데이트: 2024년 7월 31일{'\n'}
            시행일자: 2024년 1월 1일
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
  content: {
    flex: 1,
    padding: 20,
  },
  introSection: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  introTitle: {
    color: '#a5b4fc',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  introText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    lineHeight: 22,
  },
  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  sectionContent: {
    gap: 8,
  },
  contentItem: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    lineHeight: 20,
  },
  contactSection: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
    alignItems: 'center',
  },
  contactTitle: {
    color: '#86efac',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  contactInfo: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  contactButton: {
    backgroundColor: 'rgba(34, 197, 94, 0.8)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  contactButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  updateSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  updateText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default PrivacyScreen; 