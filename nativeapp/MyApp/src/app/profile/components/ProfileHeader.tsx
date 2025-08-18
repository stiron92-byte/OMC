// src/app/profile/components/ProfileHeader.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useProfilePhoto } from '../hooks/useProfilePhoto';
import { NicknameEditModal } from './NicknameEditModal';
import { checkNicknameDuplicate, updateProfile } from '../services/profileApi';
import { useAuth } from '../../../shared/contexts/AuthContext';

interface UserProfile {
  name: string;
  age: number;
  location: string;
  job: string;
  profileImage: string;
  hearts: number;
  interestReceived: number;
  isVerified: boolean;
  registrationProgress: number;
}

interface User {
  id: string;
  name: string;
  nickname: string;
  userCode?: string;
  [key: string]: unknown;
}

interface ProfileHeaderProps {
  userInfo: UserProfile | null;
  authUser: User | null;
  onProfileUpdate?: () => void; // 프로필 업데이트 콜백 추가
}

export const ProfileHeader = ({
  userInfo,
  authUser,
  onProfileUpdate,
}: ProfileHeaderProps) => {
  const navigation = useNavigation();
  const [imageError, setImageError] = useState(false);
  const [isNicknameModalVisible, setIsNicknameModalVisible] = useState(false);
  const { state, updateUser } = useAuth();

  // 프로필 사진 관리 훅
  const { showPhotoOptions, uploading, selectedPhoto } =
    useProfilePhoto(onProfileUpdate);

  // 표시할 이미지 결정 (선택된 사진 > 기존 프로필 이미지)
  const displayImage = selectedPhoto || userInfo?.profileImage;

  // selectedPhoto 변경 시 로그 출력 및 이미지 에러 상태 리셋
  useEffect(() => {
    if (selectedPhoto) {
      console.log('🖼️ ProfileHeader - selectedPhoto 업데이트:', selectedPhoto);
      setImageError(false); // 새 이미지 선택 시 에러 상태 리셋
    }
  }, [selectedPhoto]);

  // displayImage 변경 시 로그 출력
  useEffect(() => {
    console.log('🖼️ ProfileHeader - displayImage:', displayImage);
    console.log(
      '🖼️ ProfileHeader - userInfo?.profileImage:',
      userInfo?.profileImage,
    );
    console.log('🖼️ ProfileHeader - selectedPhoto:', selectedPhoto);
  }, [displayImage, userInfo?.profileImage, selectedPhoto]);

  // 이미지 로딩 에러 처리
  const handleImageError = () => {
    console.error('🖼️ 이미지 로딩 에러:', displayImage);
    setImageError(true);
  };

  // 사진 변경 핸들러
  const handlePhotoChange = async () => {
    if (uploading) {
      console.log('📸 이미 업로드 중이므로 무시');
      return; // 업로드 중이면 무시
    }

    console.log('📸 사진 변경 시작');
    showPhotoOptions();
  };

  // 닉네임 편집 핸들러
  const handleNicknameEdit = () => {
    console.log('📝 닉네임 편집 시작');
    setIsNicknameModalVisible(true);
  };

  // 닉네임 변경 API 호출
  const handleNicknameSave = async (newNickname: string): Promise<boolean> => {
    try {
      const userCode = state.user?.userCode;
      if (!userCode) {
        console.error('📝 사용자 코드가 없습니다');
        return false;
      }

      console.log('📝 닉네임 중복 체크 시작:', newNickname);

      // 1. 닉네임 중복 체크
      const duplicateCheck = await checkNicknameDuplicate(newNickname);
      if (!duplicateCheck.available) {
        console.log('📝 닉네임 중복:', duplicateCheck.message);
        // 중복된 닉네임이면 에러 던지기 (모달에서 "이미 존재하는 닉네임입니다" 메시지 표시)
        throw new Error('이미 존재하는 닉네임입니다.');
      }

      console.log('📝 프로필 업데이트 시작:', {
        userCode,
        nickname: newNickname,
      });

      // 2. 프로필 업데이트
      const updateResult = await updateProfile(userCode, {
        nickname: newNickname,
      });
      if (!updateResult.success) {
        console.error('📝 프로필 업데이트 실패:', updateResult.message);
        return false;
      }

      console.log('📝 닉네임 변경 성공');

      // 3. 로컬 상태 업데이트
      updateUser({ nickname: newNickname });

      // 4. 프로필 업데이트 콜백 호출 (상위 컴포넌트 리프레시)
      if (onProfileUpdate) {
        onProfileUpdate();
      }

      return true;
    } catch (error: any) {
      console.error('📝 닉네임 변경 실패:', error);

      // 중복 닉네임 에러의 경우 다시 던지기
      if (error.message === '이미 존재하는 닉네임입니다.') {
        throw error;
      }

      return false;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* 배경 장식 */}
        <View style={styles.decorativeCircle} />

        <View style={styles.content}>
          {/* 프로필 이미지 및 기본 정보 */}
          <View style={styles.profileSection}>
            {/* 프로필 이미지 */}
            <View style={styles.imageContainer}>
              <TouchableOpacity
                style={styles.imageWrapper}
                onPress={handlePhotoChange}
                disabled={uploading}
              >
                {!imageError && displayImage ? (
                  <Image
                    key={displayImage} // 이미지 URI가 변경되면 강제 리렌더링
                    source={{ uri: displayImage }}
                    style={styles.profileImage}
                    onError={handleImageError}
                    onLoad={() =>
                      console.log('🖼️ 이미지 로딩 성공:', displayImage)
                    }
                    onLoadStart={() =>
                      console.log('🖼️ 이미지 로딩 시작:', displayImage)
                    }
                  />
                ) : (
                  <LinearGradient
                    colors={['#ec4899', '#8b5cf6']}
                    style={styles.profileImage}
                  >
                    <Text style={styles.fallbackAvatar}>👤</Text>
                  </LinearGradient>
                )}

                {/* 업로드 중일 때 로딩 오버레이 */}
                {uploading && (
                  <View style={styles.uploadingOverlay}>
                    <ActivityIndicator size="small" color="#fff" />
                  </View>
                )}
              </TouchableOpacity>

              {/* 인증 배지 */}
              {userInfo?.isVerified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedIcon}>🛡️</Text>
                </View>
              )}

              {/* 카메라 아이콘 (사진 변경 버튼) */}
              <TouchableOpacity
                style={[
                  styles.cameraButton,
                  uploading && styles.disabledButton,
                ]}
                onPress={handlePhotoChange}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.cameraIcon}>📷</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* 기본 정보 */}
            <View style={styles.infoContainer}>
              <View style={styles.nameSection}>
                <View style={styles.nameContainer}>
                  <View style={styles.nicknameRow}>
                    <Text
                      style={styles.nickname}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {authUser?.nickname || userInfo?.name || 'user'}
                    </Text>
                    <TouchableOpacity
                      style={styles.nicknameEditButton}
                      onPress={handleNicknameEdit}
                    >
                      <Text style={styles.editIcon}>✏️</Text>
                    </TouchableOpacity>
                  </View>
                  <Text
                    style={styles.name}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {userInfo?.name || authUser?.name || '사용자'}
                  </Text>
                </View>
              </View>

              {/* 나이와 위치 */}
              <View style={styles.detailsSection}>
                {userInfo?.age && (
                  <View style={styles.detailItem}>
                    <Text style={styles.detailIcon}>📅</Text>
                    <Text style={styles.detailText}>{userInfo.age}세</Text>
                  </View>
                )}

                {userInfo?.location && (
                  <View style={styles.detailItem}>
                    <Text style={styles.detailIcon}>📍</Text>
                    <Text style={styles.detailText}>{userInfo.location}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* 등록 진행률 (100%가 아닌 경우에만 표시) */}
          {userInfo && userInfo.registrationProgress < 100 && (
            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressTitle}>프로필 완성도</Text>
                <Text style={styles.progressPercentage}>
                  {userInfo.registrationProgress}%
                </Text>
              </View>

              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <LinearGradient
                    colors={['#ec4899', '#8b5cf6', '#6366f1']}
                    style={[
                      styles.progressFill,
                      { width: `${userInfo.registrationProgress}%` },
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  />
                </View>
              </View>

              <Text style={styles.progressDescription}>
                프로필을 완성하면 더 좋은 매칭을 받을 수 있어요!
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* 닉네임 편집 모달 */}
      <NicknameEditModal
        visible={isNicknameModalVisible}
        currentNickname={authUser?.nickname || userInfo?.name || 'user'}
        onClose={() => setIsNicknameModalVisible(false)}
        onSave={handleNicknameSave}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 24,
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 24,
  },
  decorativeCircle: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 96,
    height: 96,
    backgroundColor: 'rgba(236, 72, 153, 0.2)', // pink-400/20
    borderRadius: 48,
  },
  content: {
    position: 'relative',
    zIndex: 10,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  imageContainer: {
    position: 'relative',
  },
  imageWrapper: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackAvatar: {
    fontSize: 32,
    color: 'white',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 32,
    height: 32,
    backgroundColor: '#22c55e', // green-500
    borderRadius: 16,
    borderWidth: 3,
    borderColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifiedIcon: {
    fontSize: 16,
    color: 'white',
  },
  cameraButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 32,
    height: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIcon: {
    fontSize: 16,
  },
  infoContainer: {
    flex: 1,
    marginLeft: 16,
  },
  nameSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  nameContainer: {
    flex: 1,
    marginRight: 8,
    minWidth: 0, // flex가 제대로 작동하도록
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
  },
  nickname: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  nicknameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  nicknameEditButton: {
    width: 32,
    height: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  editIcon: {
    fontSize: 16,
  },
  detailsSection: {
    marginTop: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailIcon: {
    fontSize: 16,
    marginRight: 8,
    width: 20,
  },
  detailText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  progressContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: 'white',
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
  progressBarContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  disabledButton: {
    opacity: 0.7,
  },
});
