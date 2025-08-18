import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface NicknameEditModalProps {
  visible: boolean;
  currentNickname: string;
  onClose: () => void;
  onSave: (newNickname: string) => Promise<boolean>;
}

export const NicknameEditModal: React.FC<NicknameEditModalProps> = ({
  visible,
  currentNickname,
  onClose,
  onSave,
}) => {
  const [nickname, setNickname] = useState(currentNickname);
  const [isLoading, setIsLoading] = useState(false);

  // 모달이 열릴 때마다 현재 닉네임으로 초기화
  useEffect(() => {
    if (visible) {
      setNickname(currentNickname);
    }
  }, [visible, currentNickname]);

  const handleSave = async () => {
    if (!nickname.trim()) {
      Alert.alert('오류', '닉네임을 입력해주세요.');
      return;
    }

    if (nickname.trim() === currentNickname.trim()) {
      Alert.alert('알림', '변경된 내용이 없습니다.');
      return;
    }

    setIsLoading(true);
    try {
      const success = await onSave(nickname.trim());
      if (success) {
        Alert.alert('성공', '닉네임이 변경되었습니다.', [
          { text: '확인', onPress: onClose },
        ]);
      } else {
        Alert.alert('오류', '닉네임 변경에 실패했습니다.');
      }
    } catch (error: any) {
      // 중복 닉네임 에러 처리
      if (error.message === '이미 존재하는 닉네임입니다.') {
        Alert.alert('오류', '이미 존재하는 닉네임입니다.');
      } else {
        Alert.alert('오류', '닉네임 변경 중 오류가 발생했습니다.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setNickname(currentNickname); // 원래 값으로 되돌리기
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={['#1e1b4b', '#312e81', '#4c1d95']}
            style={styles.modalContent}
          >
            {/* 제목 */}
            <Text style={styles.title}>닉네임 변경</Text>

            {/* 설명 */}
            <Text style={styles.description}>새로운 닉네임을 입력해주세요</Text>

            {/* 입력 필드 */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={nickname}
                onChangeText={setNickname}
                placeholder="닉네임 입력"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                maxLength={20}
                autoFocus={true}
                editable={!isLoading}
              />
              <Text style={styles.characterCount}>{nickname.length}/20</Text>
            </View>

            {/* 버튼 영역 */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={handleCancel}
                disabled={isLoading}
              >
                <Text style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={handleSave}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>확인</Text>
                )}
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    maxWidth: 400,
  },
  modalContent: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 24,
    textAlign: 'center',
  },
  inputContainer: {
    width: '100%',
    marginBottom: 24,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
  },
  characterCount: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'right',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 1,
  },
  saveButton: {
    backgroundColor: '#ec4899',
  },
  cancelButtonText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    fontWeight: '500',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
