// src/app/main/components/MainHero.tsx
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

interface MainHeroProps {
  isAuthenticated: boolean;
  user: any;
  selectedImage?: string | null;
}

export const MainHero = ({ isAuthenticated, user, selectedImage }: MainHeroProps) => {
  return (
    <View style={styles.container}>
      {/* Curved Arrow - 간단한 View로 표현 */}
      <View style={styles.arrowContainer}>
        <Text style={styles.arrow}>↗️</Text>
      </View>
      
      {/* Main Character */}
      <View style={styles.characterContainer}>
        {/* Large Profile Circle */}
        <View style={styles.profileCircle}>
          {selectedImage ? (
            <>
              <Image 
                source={{ uri: selectedImage }} 
                style={styles.profileImage}
              />
              {/* 이미지 위 오버레이 */}
              <View style={styles.imageOverlay} />
            </>
          ) : (
            // 기본 하트 아이콘
            <Text style={styles.heartIcon}>💖</Text>
          )}
          
          {/* Floating elements around */}
          <View style={styles.sparkleIcon}>
            <Text style={styles.sparkle}>✨</Text>
          </View>
          <View style={styles.smallHeartIcon}>
            <Text style={styles.smallHeart}>💕</Text>
          </View>
        </View>
        
        {/* Glow effect */}
        <View style={styles.glowEffect} />
        
        {/* Small decorative elements */}
        <View style={[styles.decorativeElement, styles.element1]} />
        <View style={[styles.decorativeElement, styles.element2]} />
      </View>

      {/* Greeting Text */}
      <Text style={styles.greetingText}>
        {isAuthenticated 
          ? (() => {
              // 사용자 이름 결정 (우선순위: name > nickname > userCode > '사용자')
              const userName = user?.name || user?.nickname || user?.userCode || user?.id || '사용자';
              
              console.log('👤 MainHero - 사용자 정보:', {
                isAuthenticated,
                user,
                userName,
                selectedImage: !!selectedImage
              });
              
              // 기본 '사용자'가 아닌 실제 이름이 있는 경우
              if (userName && userName !== '사용자') {
                return selectedImage 
                  ? `안녕하세요 ${userName}님! 멋진 프로필 사진이네요!`
                  : `안녕하세요 ${userName}님! 오늘도 멋진 하루 되세요!`;
              } else {
                // 이름이 없거나 '사용자'인 경우 (로그인 직후 상황)
                return selectedImage 
                  ? '멋진 프로필 사진이네요! 곧 개인화된 서비스를 제공해드릴게요'
                  : '안녕하세요! 곧 개인화된 서비스를 제공해드릴게요';
              }
            })()
          : selectedImage 
            ? '멋진 프로필 사진이네요!' 
            : '바로 지금, 꿈의 사랑을 만나보세요'
        }
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 48,
    marginTop: 24,
  },
  arrowContainer: {
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  arrow: {
    fontSize: 32,
    opacity: 0.6,
  },
  characterContainer: {
    position: 'relative',
    marginBottom: 32,
  },
  profileCircle: {
    width: 192,
    height: 192,
    borderRadius: 96,
    backgroundColor: 'rgba(236, 72, 153, 0.6)', // pink gradient
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 96,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(236, 72, 153, 0.2)',
  },
  heartIcon: {
    fontSize: 96,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  sparkleIcon: {
    position: 'absolute',
    top: -16,
    right: -16,
    width: 32,
    height: 32,
    backgroundColor: 'rgba(236, 72, 153, 0.3)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sparkle: {
    fontSize: 16,
    color: '#ffffff',
  },
  smallHeartIcon: {
    position: 'absolute',
    bottom: -16,
    left: -16,
    width: 24,
    height: 24,
    backgroundColor: 'rgba(168, 85, 247, 0.3)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallHeart: {
    fontSize: 12,
    color: '#ffffff',
  },
  glowEffect: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 192,
    height: 192,
    backgroundColor: 'rgba(236, 72, 153, 0.2)',
    borderRadius: 96,
    opacity: 0.5,
  },
  decorativeElement: {
    position: 'absolute',
    borderRadius: 20,
  },
  element1: {
    bottom: 0,
    left: '25%',
    width: 16,
    height: 16,
    backgroundColor: 'rgba(255, 193, 7, 0.8)', // yellow
  },
  element2: {
    bottom: 32,
    right: '25%',
    width: 12,
    height: 12,
    backgroundColor: 'rgba(3, 169, 244, 0.7)', // blue
  },
  greetingText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 16,
  },
}); 