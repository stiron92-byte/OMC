// src/app/settings/components/SettingItem.tsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface SettingItemProps {
  icon: string;
  title: string;
  description: string;
  type: 'toggle' | 'navigation';
  value?: boolean;
  action: () => void;
  isLoading?: boolean;
}

export const SettingItem = ({
  icon,
  title,
  description,
  type,
  value,
  action,
  isLoading = false,
}: SettingItemProps) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={action}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={styles.leftSection}>
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={['#ec4899', '#8b5cf6']}
              style={styles.iconGradient}
            >
              <Text style={styles.icon}>{icon}</Text>
            </LinearGradient>
          </View>

          <View style={styles.textContainer}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>
        </View>

        {type === 'toggle' ? (
          <View style={styles.toggleContainer}>
            <View
              style={[
                styles.toggleTrack,
                value ? styles.toggleTrackOn : styles.toggleTrackOff,
              ]}
            >
              <View
                style={[
                  styles.toggleThumb,
                  value ? styles.toggleThumbOn : styles.toggleThumbOff,
                ]}
              />
            </View>
          </View>
        ) : (
          <Text style={styles.chevron}>›</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 16,
  },
  iconGradient: {
    flex: 1,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 20,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    lineHeight: 18,
  },
  toggleContainer: {
    marginLeft: 16,
  },
  toggleTrack: {
    width: 50,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleTrackOn: {
    backgroundColor: '#22c55e', // green-500
  },
  toggleTrackOff: {
    backgroundColor: '#6b7280', // gray-500
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#ffffff',
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
  },
  toggleThumbOff: {
    alignSelf: 'flex-start',
  },
  chevron: {
    fontSize: 24,
    color: 'rgba(255, 255, 255, 0.6)',
    marginLeft: 16,
  },
});
