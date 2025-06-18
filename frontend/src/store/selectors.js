// store/selectors.js
// Zustand 스토어에서 사용할 셀렉터들을 정의

// ==========================================
// 기본 셀렉터들 (단일 상태)
// ==========================================
"use client";
// 사용자 관련
export const userSelector = (state) => state.user;
export const isAuthenticatedSelector = (state) => state.isAuthenticated;
export const loadingSelector = (state) => state.loading;

// UI 관련
export const themeSelector = (state) => state.theme;
export const languageSelector = (state) => state.language;
export const sidebarOpenSelector = (state) => state.sidebarOpen;

// 알림 관련
export const notificationsSelector = (state) => state.notifications;
export const notificationCountSelector = (state) => state.notifications.length;

// 설정 관련
export const settingsSelector = (state) => state.settings;

// ==========================================
// 복합 셀렉터들 (여러 상태 조합)
// ==========================================

// 인증 관련 정보 모음
export const authStateSelector = (state) => ({
  user: state.user,
  isAuthenticated: state.isAuthenticated,
  loading: state.loading,
});

// UI 상태 모음
export const uiStateSelector = (state) => ({
  theme: state.theme,
  language: state.language,
  sidebarOpen: state.sidebarOpen,
});

// 전체 앱 상태 (필요한 경우에만)
export const appStateSelector = (state) => ({
  user: state.user,
  isAuthenticated: state.isAuthenticated,
  theme: state.theme,
  language: state.language,
  loading: state.loading,
});

// ==========================================
// 계산된 값 셀렉터들 (Computed Values)
// ==========================================

// 사용자 표시명 (이름 또는 이메일)
export const userDisplayNameSelector = (state) => {
  const user = state.user;
  return user?.name || user?.email || '게스트';
};

// 사용자 권한 확인
export const userPermissionsSelector = (state) => {
  const user = state.user;
  return {
    isAdmin: user?.role === 'admin',
    isModerator: user?.role === 'moderator' || user?.role === 'admin',
    canEdit: user?.permissions?.includes('edit'),
    canDelete: user?.permissions?.includes('delete'),
  };
};

// 테마 관련 계산값
export const themeConfigSelector = (state) => {
  const theme = state.theme;
  return {
    isDark: theme === 'dark',
    isLight: theme === 'light',
    cssClass: `theme-${theme}`,
    iconName: theme === 'dark' ? '☀️' : '🌙',
  };
};

// 알림 분류
export const notificationsByTypeSelector = (state) => {
  const notifications = state.notifications;
  return {
    errors: notifications.filter(n => n.type === 'error'),
    warnings: notifications.filter(n => n.type === 'warning'),
    success: notifications.filter(n => n.type === 'success'),
    info: notifications.filter(n => n.type === 'info'),
  };
};

// 최근 알림 (최근 5개)
export const recentNotificationsSelector = (state) => {
  return state.notifications
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 5);
};

// 읽지 않은 알림 개수
export const unreadNotificationCountSelector = (state) => {
  return state.notifications.filter(n => !n.read).length;
};

// ==========================================
// 조건부 셀렉터들 (Conditional Selectors)
// ==========================================

// 로그인한 사용자만
export const authenticatedUserSelector = (state) => {
  return state.isAuthenticated ? state.user : null;
};

// 관리자만
export const adminDataSelector = (state) => {
  const user = state.user;
  if (user?.role !== 'admin') return null;
  
  return {
    user,
    adminSettings: state.settings.admin,
    systemInfo: state.systemInfo,
  };
};

// 다크모드일 때만 특정 설정
export const darkModeSettingsSelector = (state) => {
  if (state.theme !== 'dark') return null;
  
  return {
    ...state.settings,
    highContrast: true,
    animation: false, // 다크모드에서는 애니메이션 줄이기
  };
};

// ==========================================
// 검색 및 필터링 셀렉터들
// ==========================================

// 특정 타입의 알림 필터링
export const createNotificationFilterSelector = (type) => (state) => {
  return state.notifications.filter(notification => notification.type === type);
};

// 사용자 검색 (예시)
export const createUserSearchSelector = (searchTerm) => (state) => {
  if (!searchTerm) return state.users || [];
  
  const term = searchTerm.toLowerCase();
  return (state.users || []).filter(user => 
    user.name.toLowerCase().includes(term) ||
    user.email.toLowerCase().includes(term)
  );
};

// 날짜 범위 필터 (알림용)
export const createDateRangeNotificationSelector = (startDate, endDate) => (state) => {
  return state.notifications.filter(notification => {
    const notificationDate = new Date(notification.timestamp);
    return notificationDate >= startDate && notificationDate <= endDate;
  });
};

// ==========================================
// 성능 최적화된 셀렉터들
// ==========================================

// 메모이제이션이 필요한 복잡한 계산
let memoizedUserStats = null;
let lastUser = null;

export const userStatsSelector = (state) => {
  const user = state.user;
  
  // 사용자가 변경되지 않았으면 캐시된 값 반환
  if (user === lastUser && memoizedUserStats) {
    return memoizedUserStats;
  }
  
  // 복잡한 계산 수행
  const stats = {
    loginCount: user?.loginCount || 0,
    lastLogin: user?.lastLogin,
    accountAge: user?.createdAt ? 
      Math.floor((Date.now() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24)) : 0,
    isNewUser: user?.createdAt ? 
      (Date.now() - new Date(user.createdAt)) < (7 * 24 * 60 * 60 * 1000) : false,
  };
  
  // 캐시 업데이트
  lastUser = user;
  memoizedUserStats = stats;
  
  return stats;
};

// ==========================================
// 깊은 중첩 상태 셀렉터들
// ==========================================

// 사용자 설정 중 특정 값
export const userEmailNotificationSelector = (state) => 
  state.user?.settings?.notifications?.email ?? true;

export const userThemePreferenceSelector = (state) => 
  state.user?.preferences?.theme ?? state.theme;

export const userLanguagePreferenceSelector = (state) => 
  state.user?.preferences?.language ?? state.language;

// ==========================================
// 배열 처리 셀렉터들
// ==========================================

// 정렬된 알림
export const sortedNotificationsSelector = (state) => {
  return [...state.notifications].sort((a, b) => {
    // 읽지 않은 것 먼저, 그 다음 최신순
    if (a.read !== b.read) {
      return a.read ? 1 : -1;
    }
    return new Date(b.timestamp) - new Date(a.timestamp);
  });
};

// 그룹화된 알림 (날짜별)
export const groupedNotificationsByDateSelector = (state) => {
  const notifications = state.notifications;
  const grouped = {};
  
  notifications.forEach(notification => {
    const date = new Date(notification.timestamp).toDateString();
    if (!grouped[date]) {
      grouped[date] = [];
    }
    grouped[date].push(notification);
  });
  
  return grouped;
};

// ==========================================
// 유틸리티 셀렉터들
// ==========================================

// 현재 페이지 권한 확인
export const createPagePermissionSelector = (pageName) => (state) => {
  const user = state.user;
  if (!user) return false;
  
  const pagePermissions = {
    admin: ['admin'],
    users: ['admin', 'moderator'],
    settings: ['admin', 'moderator', 'user'],
    profile: ['admin', 'moderator', 'user'],
  };
  
  const allowedRoles = pagePermissions[pageName] || [];
  return allowedRoles.includes(user.role);
};

// 폼 데이터 유효성 검사
export const createFormValidationSelector = (formName) => (state) => {
  const formData = state.forms?.[formName];
  if (!formData) return { isValid: false, errors: [] };
  
  // 여기에 실제 유효성 검사 로직 구현
  const errors = [];
  
  if (formName === 'login') {
    if (!formData.email) errors.push('이메일이 필요합니다');
    if (!formData.password) errors.push('비밀번호가 필요합니다');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

// ==========================================
// 셀렉터 사용 예제 (참고용)
// ==========================================

/*
// 컴포넌트에서 사용법:

import useStore from '../store/useStore';
import { 
  authStateSelector, 
  themeConfigSelector,
  recentNotificationsSelector 
} from '../store/selectors';

function MyComponent() {
  // 1. 기본 사용법
  const { user, isAuthenticated, loading } = useStore(authStateSelector);
  
  // 2. 단일 값
  const theme = useStore(themeSelector);
  
  // 3. 계산된 값
  const { isDark, cssClass } = useStore(themeConfigSelector);
  
  // 4. 조건부 셀렉터
  const adminData = useStore(adminDataSelector);
  
  // 5. 필터링 셀렉터
  const errorNotifications = useStore(
    createNotificationFilterSelector('error')
  );
  
  return (
    <div className={cssClass}>
      {isAuthenticated && <p>안녕하세요, {user.name}님!</p>}
      {adminData && <AdminPanel data={adminData} />}
    </div>
  );
}
*/

// ==========================================
// TypeScript 타입 정의 (TypeScript 사용시)
// ==========================================

/*
// types/store.ts
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'moderator' | 'user';
  permissions?: string[];
  settings?: {
    notifications?: {
      email?: boolean;
    };
  };
  preferences?: {
    theme?: string;
    language?: string;
  };
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: string;
  read?: boolean;
  autoRemove?: boolean;
  duration?: number;
}

export interface StoreState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  theme: 'light' | 'dark';
  language: string;
  sidebarOpen: boolean;
  notifications: Notification[];
  settings: Record<string, any>;
}

// 셀렉터 타입
export type Selector<T> = (state: StoreState) => T;
*/