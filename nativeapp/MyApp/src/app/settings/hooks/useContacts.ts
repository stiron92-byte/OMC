// src/app/settings/hooks/useContacts.ts
import { useState, useEffect } from 'react';
import { Platform, PermissionsAndroid, Alert } from 'react-native';
import Contacts from 'react-native-contacts';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Contact {
  recordID: string;
  displayName: string;
  phoneNumbers: Array<{
    label: string;
    number: string;
  }>;
}

const CONTACTS_STORAGE_KEY = 'user_contacts';
const CONTACTS_PERMISSION_KEY = 'contacts_permission_granted';

export const useContacts = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // 저장된 권한 상태 및 연락처 로드
  useEffect(() => {
    loadStoredData();
  }, []);

  const loadStoredData = async () => {
    try {
      // 권한 상태 로드
      const permissionGranted = await AsyncStorage.getItem(
        CONTACTS_PERMISSION_KEY,
      );
      if (permissionGranted === 'true') {
        setHasPermission(true);

        // 저장된 연락처 로드
        const storedContacts = await AsyncStorage.getItem(CONTACTS_STORAGE_KEY);
        if (storedContacts) {
          setContacts(JSON.parse(storedContacts));
        }
      }
    } catch (error) {
      console.error('📱 연락처 데이터 로드 실패:', error);
    }
  };

  const requestContactsPermission = async (): Promise<boolean> => {
    try {
      setIsLoading(true);

      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
          {
            title: '연락처 접근 권한',
            message: '지인 매칭을 방지하기 위해 연락처 접근 권한이 필요합니다.',
            buttonNeutral: '나중에',
            buttonNegative: '거부',
            buttonPositive: '허용',
          },
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('📱 Android 연락처 권한 허용됨');
          return true;
        } else {
          console.log('📱 Android 연락처 권한 거부됨');
          return false;
        }
      } else {
        // iOS
        const permission = await Contacts.requestPermission();
        console.log('📱 iOS 연락처 권한 상태:', permission);
        return permission === 'authorized';
      }
    } catch (error) {
      console.error('📱 연락처 권한 요청 실패:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const loadContacts = async (): Promise<Contact[]> => {
    try {
      setIsLoading(true);
      console.log('📱 연락처 로드 시작');

      const contactsData = await Contacts.getAll();
      console.log(`📱 총 ${contactsData.length}개의 연락처 로드됨`);

      // 전화번호가 있는 연락처만 필터링
      const filteredContacts: Contact[] = contactsData
        .filter(
          contact => contact.phoneNumbers && contact.phoneNumbers.length > 0,
        )
        .map(contact => ({
          recordID: contact.recordID,
          displayName:
            contact.displayName ||
            contact.givenName ||
            contact.familyName ||
            '이름 없음',
          phoneNumbers: contact.phoneNumbers.map(phone => ({
            label: phone.label || 'mobile',
            number: phone.number.replace(/\s+/g, '').replace(/-/g, ''), // 공백과 하이픈 제거
          })),
        }));

      console.log(`📱 전화번호가 있는 연락처: ${filteredContacts.length}개`);

      // AsyncStorage에 저장
      await AsyncStorage.setItem(
        CONTACTS_STORAGE_KEY,
        JSON.stringify(filteredContacts),
      );
      await AsyncStorage.setItem(CONTACTS_PERMISSION_KEY, 'true');

      setContacts(filteredContacts);
      setHasPermission(true);

      return filteredContacts;
    } catch (error) {
      console.error('📱 연락처 로드 실패:', error);
      Alert.alert('오류', '연락처를 불러오는데 실패했습니다.');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const enableContactsMatching = async (): Promise<boolean> => {
    try {
      console.log('📱 지인 매칭 허용 활성화 시작');

      const permissionGranted = await requestContactsPermission();
      if (!permissionGranted) {
        Alert.alert(
          '권한 필요',
          '지인 매칭을 위해 연락처 접근 권한이 필요합니다.\n설정에서 권한을 허용해주세요.',
          [{ text: '확인' }],
        );
        return false;
      }

      await loadContacts();
      console.log('📱 지인 매칭 허용 활성화 완료');
      return true;
    } catch (error) {
      console.error('📱 지인 매칭 허용 활성화 실패:', error);
      return false;
    }
  };

  const disableContactsMatching = async (): Promise<void> => {
    try {
      console.log('📱 지인 매칭 허용 비활성화');

      // 저장된 데이터 삭제
      await AsyncStorage.removeItem(CONTACTS_STORAGE_KEY);
      await AsyncStorage.removeItem(CONTACTS_PERMISSION_KEY);

      setContacts([]);
      setHasPermission(false);

      console.log('📱 지인 매칭 허용 비활성화 완료');
    } catch (error) {
      console.error('📱 지인 매칭 허용 비활성화 실패:', error);
    }
  };

  return {
    contacts,
    hasPermission,
    isLoading,
    enableContactsMatching,
    disableContactsMatching,
    loadContacts,
  };
};
