// src/app/main/components/FeaturedContent.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const featuredContent = [
  { 
    id: 1, 
    title: "오늘의 운세", 
    subtitle: "사랑 운세 확인하기",
    category: "신규",
    colors: ['#f472b6', '#f43f5e'], // pink-400 to rose-500
    icon: '✨'
  },
  { 
    id: 2, 
    title: "매칭 스토리", 
    subtitle: "성공한 커플들의 이야기",
    category: "",
    colors: ['#a855f7', '#f472b6'], // purple-400 to pink-400
    icon: '💬'
  }
];

export const FeaturedContent = () => {
  const handlePress = (title: string) => {
    Alert.alert('알림', `${title} 기능은 추후 구현될 예정입니다.`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {featuredContent.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.cardContainer}
            onPress={() => handlePress(item.title)}
          >
            {item.category && (
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{item.category}</Text>
              </View>
            )}
            <LinearGradient
              colors={item.colors}
              style={styles.card}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.icon}>{item.icon}</Text>
              <View style={styles.textContainer}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.subtitle}>{item.subtitle}</Text>
              </View>
              {/* Decorative elements */}
              <View style={styles.decorativeCircle} />
            </LinearGradient>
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
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardContainer: {
    flex: 1,
    marginHorizontal: 8,
    position: 'relative',
  },
  categoryBadge: {
    position: 'absolute',
    top: -8,
    left: -8,
    zIndex: 10,
    backgroundColor: '#ef4444', // red-500
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '600',
  },
  card: {
    height: 128,
    borderRadius: 16,
    padding: 16,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  icon: {
    position: 'absolute',
    top: 12,
    right: 12,
    fontSize: 24,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  textContainer: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  title: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
  },
  decorativeCircle: {
    position: 'absolute',
    top: -32,
    right: -32,
    width: 64,
    height: 64,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 32,
  },
}); 