// src/app/profile/components/HeartChargeModal.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

interface HeartPackage {
  id: string;
  hearts: number;
  price: number;
  bonus?: number;
  popular?: boolean;
  originalPrice?: number;
}

interface HeartChargeModalProps {
  visible: boolean;
  onClose: () => void;
  currentHearts: number;
  onPurchase: (packageId: string, hearts: number, price: number) => void;
}

const heartPackages: HeartPackage[] = [
  {
    id: 'package_10',
    hearts: 10,
    price: 1000,
  },
  {
    id: 'package_30',
    hearts: 30,
    price: 2900,
    bonus: 5,
    originalPrice: 3000,
  },
  {
    id: 'package_50',
    hearts: 50,
    price: 4500,
    bonus: 10,
    originalPrice: 5000,
    popular: true,
  },
  {
    id: 'package_100',
    hearts: 100,
    price: 8500,
    bonus: 25,
    originalPrice: 10000,
  },
];

export const HeartChargeModal = ({ visible, onClose, currentHearts, onPurchase }: HeartChargeModalProps) => {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  const handlePurchase = (pkg: HeartPackage) => {
    const totalHearts = pkg.hearts + (pkg.bonus || 0);
    
    Alert.alert(
      '하트 충전 확인',
      `${totalHearts}개의 하트를 ${pkg.price.toLocaleString()}원에 충전하시겠습니까?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '충전하기',
          style: 'default',
          onPress: () => {
            onPurchase(pkg.id, totalHearts, pkg.price);
            setSelectedPackage(null);
          }
        }
      ]
    );
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString();
  };

  const renderPackageItem = (pkg: HeartPackage) => {
    const totalHearts = pkg.hearts + (pkg.bonus || 0);
    const isSelected = selectedPackage === pkg.id;
    
    return (
      <TouchableOpacity
        key={pkg.id}
        style={[
          styles.packageItem,
          isSelected && styles.selectedPackage
        ]}
        onPress={() => setSelectedPackage(pkg.id)}
      >
        {pkg.popular && (
          <View style={styles.popularBadge}>
            <Text style={styles.popularBadgeText}>인기</Text>
          </View>
        )}
        
        <View style={styles.packageHeader}>
          <View style={styles.heartInfo}>
            <Text style={styles.heartIcon}>💖</Text>
            <Text style={styles.heartCount}>{pkg.hearts}</Text>
            {pkg.bonus && (
              <Text style={styles.bonusText}>+{pkg.bonus}</Text>
            )}
          </View>
          
          <View style={styles.priceInfo}>
            {pkg.originalPrice && (
              <Text style={styles.originalPrice}>
                {formatPrice(pkg.originalPrice)}원
              </Text>
            )}
            <Text style={styles.price}>{formatPrice(pkg.price)}원</Text>
          </View>
        </View>
        
        <View style={styles.packageFooter}>
          <Text style={styles.totalHearts}>
            총 {totalHearts}개 획득
          </Text>
          {pkg.bonus && (
            <Text style={styles.saveAmount}>
              {formatPrice((pkg.originalPrice || 0) - pkg.price)}원 절약
            </Text>
          )}
        </View>
        
        <TouchableOpacity
          style={[
            styles.purchaseButton,
            isSelected && styles.selectedPurchaseButton
          ]}
          onPress={() => handlePurchase(pkg)}
        >
          <LinearGradient
            colors={isSelected ? ['#ec4899', '#be185d'] : ['#6b7280', '#4b5563']}
            style={styles.purchaseButtonGradient}
          >
            <Text style={styles.purchaseButtonText}>충전하기</Text>
          </LinearGradient>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* 헤더 */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>💖 하트 충전</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          {/* 현재 하트 정보 */}
          <View style={styles.currentHeartsContainer}>
            <LinearGradient
              colors={['#fbbf24', '#f59e0b']}
              style={styles.currentHeartsGradient}
            >
              <Text style={styles.currentHeartsLabel}>현재 보유 하트</Text>
              <View style={styles.currentHeartsRow}>
                <Text style={styles.currentHeartsIcon}>💖</Text>
                <Text style={styles.currentHeartsCount}>{currentHearts}</Text>
              </View>
            </LinearGradient>
          </View>
          
          {/* 하트 설명 */}
          <View style={styles.heartDescription}>
            <Text style={styles.descriptionTitle}>💡 하트 사용법</Text>
            <Text style={styles.descriptionText}>
              • 관심 표현 시 1개 소모{'\n'}
              • 매칭 신청 시 1개 소모{'\n'}
              • 더 많은 기능에서 활용 예정
            </Text>
          </View>
          
          {/* 충전 패키지 목록 */}
          <ScrollView 
            style={styles.packagesContainer}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.packagesTitle}>충전 패키지 선택</Text>
            {heartPackages.map(renderPackageItem)}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#1e1b4b',
    borderRadius: 20,
    width: width * 0.9,
    maxHeight: '85%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  currentHeartsContainer: {
    margin: 20,
    borderRadius: 15,
    overflow: 'hidden',
  },
  currentHeartsGradient: {
    padding: 20,
    alignItems: 'center',
  },
  currentHeartsLabel: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 8,
    opacity: 0.9,
  },
  currentHeartsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currentHeartsIcon: {
    fontSize: 28,
    marginRight: 8,
  },
  currentHeartsCount: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  heartDescription: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  descriptionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  descriptionText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    lineHeight: 20,
  },
  packagesContainer: {
    maxHeight: 400,
  },
  packagesTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 20,
    marginBottom: 15,
  },
  packageItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: 20,
    marginBottom: 15,
    borderRadius: 15,
    padding: 20,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  selectedPackage: {
    borderColor: '#ec4899',
    backgroundColor: 'rgba(236, 72, 153, 0.1)',
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    right: 15,
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  heartInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heartIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  heartCount: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  bonusText: {
    color: '#10b981',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  priceInfo: {
    alignItems: 'flex-end',
  },
  originalPrice: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
    textDecorationLine: 'line-through',
  },
  price: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  packageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  totalHearts: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  saveAmount: {
    color: '#10b981',
    fontSize: 14,
    fontWeight: 'bold',
  },
  purchaseButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  selectedPurchaseButton: {
    // 선택된 상태의 추가 스타일
  },
  purchaseButtonGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  purchaseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
}); 