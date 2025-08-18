// src/app/customer-service/page.tsx - 고객센터 메인
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ContactMethods } from './components/ContactMethods';
import { OperatingHours } from './components/OperatingHours';
import { QuickHelp } from './components/QuickHelp';
import { BackgroundElements } from './components/BackgroundElements';

export default function CustomerServiceScreen() {
  const [mounted, setMounted] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    setMounted(true);
  }, []);

  // 로딩 상태
  if (!mounted) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ffffff" />
        <Text style={styles.loadingText}>로딩 중...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          onPress={() => {
            console.log('🔙 고객센터 뒤로가기 버튼 클릭');
            if (navigation.canGoBack()) {
              console.log('✅ navigation.goBack() 호출');
              navigation.goBack();
            } else {
              console.log('⚠️ goBack 불가능, reset으로 메인으로 이동');
              (navigation as any).reset({
                index: 0,
                routes: [{ name: 'MainApp' }],
              });
            }
          }}
        >
          <Text style={styles.backButtonText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>고객센터</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Background Elements */}
      <BackgroundElements />
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Page Subtitle */}
        <View style={styles.titleSection}>
          <Text style={styles.subtitle}>언제든지 도움이 필요하시면 연락해주세요</Text>
        </View>

        {/* Contact Methods */}
        <ContactMethods />

        {/* Operating Hours */}
        <OperatingHours />

        {/* Quick Help */}
        <QuickHelp />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b', // indigo-900 equivalent
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1e1b4b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 18,
    marginTop: 16,
  },
  scrollView: {
    flex: 1,
    zIndex: 10,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 100, // bottom padding for safe area
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 50, // Adjust based on status bar height
    paddingBottom: 16,
    backgroundColor: '#1e1b4b',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    zIndex: 10,
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    zIndex: 20,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40, // Adjust as needed for spacing
  },
}); 