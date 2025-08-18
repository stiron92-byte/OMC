import React from 'react';
import { Text, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useIsAuthenticated } from '../shared/contexts/AuthContext';
import { useNavigationState } from '@react-navigation/native';

// Components
import Header from '../components/Header';

// Screens
import LoginScreen from '../app/login/page';
import SignupScreen from '../app/signup/page';
import { MatchingTestScreen } from '../app/signup/matchingtest/MatchingTestScreen';
import MainScreen from '../app/main/page';
import ProfileScreen from '../app/profile/page';
import MatchingScreen from '../app/matching/page';
import MatchingResultScreen from '../app/matching/[id]/page';

import SettingsScreen from '../app/settings/page';

// Matching Stack Navigator
const MatchingStack = createNativeStackNavigator();

function MatchingStackNavigator() {
  return (
    <MatchingStack.Navigator screenOptions={{ headerShown: false }}>
      <MatchingStack.Screen name="MatchingMain" component={MatchingScreen} />
      <MatchingStack.Screen
        name="MatchingResult"
        component={MatchingResultScreen}
      />
    </MatchingStack.Navigator>
  );
}
import CallScreen from '../app/call/page';
import CallRoomScreen from '../app/call/[id]/page';
import CallEndScreen from '../app/call/end/page';
import CustomerServiceScreen from '../app/customer-service/page';
import FAQScreen from '../app/faq/page';
import VerificationScreen from '../app/verification/page';
import NotificationScreen from '../app/notification/page';
import PrivacyScreen from '../app/privacy/page';
import ProfileEditScreen from '../app/profile/edit/page';
import PreferenceEditScreen from '../app/profile/preferenceedit/page';

// Stack Navigator
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// 아이콘 컴포넌트 (임시로 이모지 사용)
const TabIcon = ({ icon, focused }: { icon: string; focused: boolean }) => (
  <Text
    style={{
      fontSize: 24,
      opacity: focused ? 1 : 0.6,
      transform: [{ scale: focused ? 1.1 : 1 }],
    }}
  >
    {icon}
  </Text>
);

// 메인 네비게이터
function AppNavigator() {
  const isAuthenticated = useIsAuthenticated();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* 모든 사용자가 메인 탭에 접근 가능 */}
      <Stack.Screen name="MainApp" component={MainTabs} />

      {/* 로그인/회원가입 화면 */}
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />

      {/* 고객센터 (모든 사용자 접근 가능) */}
      <Stack.Screen name="CustomerService" component={CustomerServiceScreen} />

      {/* FAQ (모든 사용자 접근 가능) */}
      <Stack.Screen name="FAQ" component={FAQScreen} />

      {/* 알림 화면 (모든 사용자 접근 가능) */}
      <Stack.Screen name="Notification" component={NotificationScreen} />

      {/* 인증이 필요한 화면들 */}
      {isAuthenticated && (
        <Stack.Group>
          {/* 설정 화면 (햄버거 메뉴에서 접근) */}
          <Stack.Screen name="Settings" component={SettingsScreen} />
          {/* 개인정보 보호 화면 (햄버거 메뉴에서 접근) */}
          <Stack.Screen name="Privacy" component={PrivacyScreen} />
          {/* 매칭 테스트 */}
          <Stack.Screen name="MatchingTest" component={MatchingTestScreen} />
          {/* 서류 인증 */}
          <Stack.Screen name="Verification" component={VerificationScreen} />
          {/* 88통화 방 입장 */}
          <Stack.Screen name="CallRoom" component={CallRoomScreen} />
          {/* 88통화 종료 */}
          <Stack.Screen name="CallEnd" component={CallEndScreen} />
          {/* 프로필 편집 */}
          <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
          {/* 선호도 편집 */}
          <Stack.Screen
            name="PreferenceEdit"
            component={PreferenceEditScreen}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}

// 모든 사용자를 위한 메인 Tab Navigator (이름 변경)
function MainTabs() {
  const isAuthenticated = useIsAuthenticated();

  // 현재 활성화된 탭 확인
  const currentTabName = useNavigationState(state => {
    if (state?.routes?.[state.index]?.state?.routes) {
      const tabState = state.routes[state.index].state;
      return tabState.routes[tabState.index]?.name;
    }
    return null;
  });

  return (
    <View style={{ flex: 1 }}>
      {/* 로그인 탭이 아닐 때만 공통 헤더 표시 */}
      {currentTabName !== 'LoginTab' && <Header />}

      {/* 탭 네비게이션 */}
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#1e1b4b', // indigo-900
            borderTopColor: '#374151', // gray-700
            borderTopWidth: 1,
            height: 85,
            paddingBottom: 10,
            paddingTop: 10,
          },
          tabBarActiveTintColor: '#a5b4fc', // indigo-300
          tabBarInactiveTintColor: '#6b7280', // gray-500
        }}
      >
        <Tab.Screen
          name="Main"
          component={MainScreen}
          options={{
            title: '홈',
            tabBarIcon: ({ focused }) => (
              <TabIcon icon="🏠" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Matching"
          component={MatchingStackNavigator}
          options={{
            title: '매칭',
            tabBarIcon: ({ focused }) => (
              <TabIcon icon="💕" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="CallScreen"
          component={CallScreen}
          options={{
            title: '88콜',
            tabBarIcon: ({ focused }) => (
              <TabIcon icon="📞" focused={focused} />
            ),
          }}
        />
        {/* 조건부 프로필/로그인 탭 */}
        {isAuthenticated ? (
          <Tab.Screen
            name="Profile"
            component={ProfileScreen}
            options={{
              title: '프로필',
              tabBarIcon: ({ focused }) => (
                <TabIcon icon="👤" focused={focused} />
              ),
            }}
          />
        ) : (
          <Tab.Screen
            name="LoginTab"
            component={LoginScreen}
            options={{
              title: '로그인',
              tabBarIcon: ({ focused }) => (
                <TabIcon icon="🔑" focused={focused} />
              ),
            }}
          />
        )}
      </Tab.Navigator>
    </View>
  );
}

export default AppNavigator;
