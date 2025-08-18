// src/app/call/end/components/PartnerProfile.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface PartnerInfo {
  name: string;
  age: number;
  location: string;
  job: string;
  interests: string[];
  avatar: string;
}

interface PartnerProfileProps {
  partnerInfo: PartnerInfo | null;
}

export const PartnerProfile = ({ partnerInfo }: PartnerProfileProps) => {
  if (!partnerInfo) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>상대방 정보를 불러오는 중...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <LinearGradient
            colors={['#ec4899', '#8b5cf6']}
            style={styles.gradient}
          >
            <Text style={styles.avatar}>{partnerInfo.avatar}</Text>
          </LinearGradient>
        </View>
        
        <View style={styles.infoContainer}>
          <Text style={styles.name}>
            {partnerInfo.name}, {partnerInfo.age}
          </Text>
          <Text style={styles.location}>{partnerInfo.location}</Text>
          <Text style={styles.job}>{partnerInfo.job}</Text>
          
          <View style={styles.interestsContainer}>
            <Text style={styles.interestsLabel}>관심사</Text>
            <View style={styles.interestsTags}>
              {partnerInfo.interests.map((interest, index) => (
                <View key={index} style={styles.interestTag}>
                  <Text style={styles.interestText}>#{interest}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  loadingText: {
    color: '#d1d5db',
    textAlign: 'center',
    fontSize: 14,
  },
  profileCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    marginBottom: 16,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    fontSize: 40,
  },
  infoContainer: {
    alignItems: 'center',
    width: '100%',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  location: {
    fontSize: 14,
    color: '#d1d5db',
    marginBottom: 2,
  },
  job: {
    fontSize: 14,
    color: '#ec4899',
    fontWeight: '500',
    marginBottom: 16,
  },
  interestsContainer: {
    width: '100%',
    alignItems: 'center',
  },
  interestsLabel: {
    fontSize: 14,
    color: '#d1d5db',
    marginBottom: 8,
  },
  interestsTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  interestTag: {
    backgroundColor: 'rgba(236, 72, 153, 0.2)',
    borderColor: 'rgba(236, 72, 153, 0.3)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  interestText: {
    fontSize: 12,
    color: '#ec4899',
    fontWeight: '500',
  },
}); 