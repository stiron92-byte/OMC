// src/app/customer-service/components/OperatingHours.tsx - 운영시간
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';


export const OperatingHours = () => {
  const currentHour = new Date().getHours();
  const currentDay = new Date().getDay(); // 0: 일요일, 1: 월요일, ...
  
  // 운영시간 체크 (평일 9시-18시)
  const isOperatingHours = currentDay >= 1 && currentDay <= 5 && currentHour >= 9 && currentHour < 18;
  
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>운영시간</Text>
      
      <View style={styles.card}>
        {/* 현재 상태 */}
        <View style={styles.statusRow}>
          <View style={styles.statusLeft}>
            <Text style={styles.timeIcon}>🕒</Text>
            <Text style={styles.statusLabel}>현재 상태</Text>
          </View>
          <View style={[
            styles.statusBadge,
            isOperatingHours ? styles.operatingBadge : styles.closedBadge
          ]}>
            <View style={[
              styles.statusDot,
              isOperatingHours ? styles.operatingDot : styles.closedDot
            ]} />
            <Text style={[
              styles.statusText,
              isOperatingHours ? styles.operatingText : styles.closedText
            ]}>
              {isOperatingHours ? '운영 중' : '운영 종료'}
            </Text>
          </View>
        </View>

        {/* 운영시간 상세 */}
        <View style={styles.scheduleContainer}>
          <View style={styles.scheduleRow}>
            <Text style={styles.calendarIcon}>📅</Text>
            <View style={styles.scheduleContent}>
              <View style={styles.scheduleItem}>
                <Text style={styles.scheduleDay}>평일</Text>
                <Text style={styles.scheduleTime}>09:00 - 18:00</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.scheduleRow}>
            <Text style={styles.calendarIcon}>📅</Text>
            <View style={styles.scheduleContent}>
              <View style={styles.scheduleItem}>
                <Text style={styles.scheduleOffDay}>주말 및 공휴일</Text>
                <Text style={styles.scheduleOffTime}>휴무</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 안내 메시지 */}
        <View style={styles.noticeContainer}>
          <Text style={styles.noticeText}>
            {isOperatingHours 
              ? '지금 문의하시면 빠른 답변을 받으실 수 있습니다!' 
              : '운영시간 외 문의는 다음 영업일에 순차적으로 답변드립니다.'
            }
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
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    padding: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  operatingBadge: {
    backgroundColor: 'rgba(34, 197, 94, 0.3)',
  },
  closedBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.3)',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  operatingDot: {
    backgroundColor: '#4ade80',
  },
  closedDot: {
    backgroundColor: '#f87171',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  operatingText: {
    color: '#86efac',
  },
  closedText: {
    color: '#fca5a5',
  },
  scheduleContainer: {
    gap: 12,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scheduleContent: {
    flex: 1,
  },
  scheduleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scheduleDay: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  scheduleTime: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  scheduleOffDay: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
  },
  scheduleOffTime: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
  },
  noticeContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    borderRadius: 12,
  },
  noticeText: {
    color: '#c7d2fe',
    fontSize: 12,
    lineHeight: 16,
  },
  timeIcon: {
    fontSize: 20,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  calendarIcon: {
    fontSize: 16,
  },
}); 