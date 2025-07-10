// store/useStore.js - 메인 스토어
"use client";
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { persist, createJSONStorage } from 'zustand/middleware';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { setAuthData, clearAuthData, getAuthData, isTokenValid } from '../utils/authUtils';
import { httpAuth } from '../lib/httpClient';

const useStore = create(
  devtools(
    persist(
      subscribeWithSelector(
        immer((set, get) => ({
          // ==========================================
          // 사용자 관련 상태
          // ==========================================
          user: null,
          isAuthenticated: false,
          userCode: null,
          
          // ==========================================
          // UI 관련 상태
          // ==========================================
          theme: 'light',
          language: 'ko',
          sidebarOpen: false,
          loading: false,
          
          // ==========================================
          // 알림 관련 상태
          // ==========================================
          notifications: [],
          
          // ==========================================
          // 앱 설정 관련 상태
          // ==========================================
          settings: {
            autoSave: true,
            soundEnabled: true,
            emailNotifications: true,
          },

          // ==========================================
          // 사용자 액션들
          // ==========================================
          setUser: (user) => set((state) => {
            state.user = user;
            state.isAuthenticated = !!user;
          }),

          login: async (credentials) => {
            set((state) => {
              state.loading = true;
            });

            try {
              // 로그인 API 호출 (인증 불필요한 http 사용)
              const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
              });

              if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || '로그인에 실패했습니다.');
              }

              const authData = await response.json();
              
              // 로그인 응답 데이터 구조: access_token, refresh_token, user_code, token_type
              const { access_token, user_code } = authData;
              
              if (!access_token) {
                throw new Error('액세스 토큰이 없습니다.');
              }

              // 토큰 저장
              setAuthData(authData);

              // 토큰이 유효한지 확인
              if (!isTokenValid(access_token)) {
                throw new Error('유효하지 않은 토큰입니다.');
              }

              // 사용자 정보 가져오기
              const userResponse = await httpAuth.get('/auth/me');
              const userData = userResponse.data;

              set((state) => {
                state.user = userData;
                state.isAuthenticated = true;
                state.userCode = user_code;
                state.loading = false;
              });

              // 성공 알림
              get().addNotification({
                type: 'success',
                message: '로그인 성공!',
              });

              return { 
                success: true, 
                user: userData, 
                userCode: user_code,
                authData 
              };
            } catch (error) {
              set((state) => {
                state.loading = false;
                state.user = null;
                state.isAuthenticated = false;
                state.userCode = null;
              });

              // 토큰 제거
              clearAuthData();

              get().addNotification({
                type: 'error',
                message: error.message || '로그인에 실패했습니다.',
              });

              return { success: false, error: error.message };
            }
          },

          logout: () => set((state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.userCode = null;
            
            // 모든 인증 데이터 제거
            clearAuthData();
            
            get().addNotification({
              type: 'info',
              message: '로그아웃되었습니다.',
            });
          }),

          // ==========================================
          // UI 액션들
          // ==========================================
          setTheme: (theme) => set((state) => {
            state.theme = theme;
          }),

          toggleTheme: () => set((state) => {
            state.theme = state.theme === 'light' ? 'dark' : 'light';
          }),

          setLanguage: (language) => set((state) => {
            state.language = language;
          }),

          toggleSidebar: () => set((state) => {
            state.sidebarOpen = !state.sidebarOpen;
          }),

          setSidebarOpen: (open) => set((state) => {
            state.sidebarOpen = open;
          }),

          setLoading: (loading) => set((state) => {
            state.loading = loading;
          }),

          // ==========================================
          // 알림 액션들
          // ==========================================
          addNotification: (notification) => set((state) => {
            const newNotification = {
              id: Date.now() + Math.random(),
              timestamp: new Date().toISOString(),
              autoRemove: true,
              duration: 5000,
              ...notification,
            };
            state.notifications.push(newNotification);
          }),

          removeNotification: (id) => set((state) => {
            state.notifications = state.notifications.filter(n => n.id !== id);
          }),

          clearAllNotifications: () => set((state) => {
            state.notifications = [];
          }),

          // ==========================================
          // 설정 액션들
          // ==========================================
          updateSettings: (newSettings) => set((state) => {
            state.settings = { ...state.settings, ...newSettings };
          }),

          resetSettings: () => set((state) => {
            state.settings = {
              autoSave: true,
              soundEnabled: true,
              emailNotifications: true,
            };
          }),

          // ==========================================
          // 유틸리티 액션들
          // ==========================================
          resetStore: () => set((state) => {
            // 초기 상태로 복원 (사용자 데이터 제외)
            state.theme = 'light';
            state.language = 'ko';
            state.sidebarOpen = false;
            state.loading = false;
            state.notifications = [];
            state.settings = {
              autoSave: true,
              soundEnabled: true,
              emailNotifications: true,
            };
          }),

          checkAuth: async () => {
            const authData = getAuthData();
            if (!authData || !authData.access_token) {
              set((state) => {
                state.isAuthenticated = false;
                state.user = null;
                state.userCode = null;
              });
              return;
            }

            // 토큰 유효성 검사
            if (!isTokenValid(authData.access_token)) {
              set((state) => {
                state.isAuthenticated = false;
                state.user = null;
                state.userCode = null;
              });
              clearAuthData();
              return;
            }

            try {
              set((state) => {
                state.loading = true;
              });

              // 사용자 정보 가져오기 (httpAuth를 사용하여 자동으로 토큰 추가)
              const response = await httpAuth.get('/auth/me');
              const userData = response.data;

              set((state) => {
                state.user = userData;
                state.isAuthenticated = true;
                state.userCode = authData.user_code;
                state.loading = false;
              });
            } catch {
              set((state) => {
                state.user = null;
                state.isAuthenticated = false;
                state.userCode = null;
                state.loading = false;
              });
              clearAuthData();
            }
          },
        }))
      ),
      {
        name: 'app-storage',
        storage: createJSONStorage(() => localStorage),
        // 특정 상태만 저장
        partialize: (state) => ({
          theme: state.theme,
          language: state.language,
          settings: state.settings,
          user: state.user,
          isAuthenticated: state.isAuthenticated,
          userCode: state.userCode,
        }),
        // 저장하지 않을 상태들
        skipHydration: false,
      }
    ),
    {
      name: 'app-store', // Redux DevTools에서 보여질 이름
    }
  )
);

export default useStore;

// ==========================================
// 개별 스토어 슬라이스들 (선택사항)
// ==========================================

// store/slices/useAuthStore.js - 인증 관련만 분리
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export const useAuthStore = create(
  devtools(
    immer(() => ({
      user: null,
      isAuthenticated: false,
      loading: false,

      login: async () => {
        // 로그인 로직
      },

      logout: () => {
        // 로그아웃 로직
      },

      checkAuth: async () => {
        // 인증 확인 로직
      },
    })),
    { name: 'auth-store' }
  )
);

// store/slices/useUIStore.js - UI 관련만 분리
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useUIStore = create(
  persist(
    (set) => ({
      theme: 'light',
      language: 'ko',
      sidebarOpen: false,

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ 
        theme: state.theme === 'light' ? 'dark' : 'light' 
      })),
      setLanguage: (language) => set({ language }),
      toggleSidebar: () => set((state) => ({ 
        sidebarOpen: !state.sidebarOpen 
      })),
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
      }),
    }
  )
);

// store/slices/useNotificationStore.js - 알림 관련만 분리
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export const useNotificationStore = create(
  subscribeWithSelector((set) => ({
    notifications: [],

    addNotification: (notification) => set((state) => ({
      notifications: [
        ...state.notifications,
        {
          id: Date.now() + Math.random(),
          timestamp: new Date().toISOString(),
          autoRemove: true,
          duration: 5000,
          ...notification,
        }
      ]
    })),

    removeNotification: (id) => set((state) => ({
      notifications: state.notifications.filter(n => n.id !== id)
    })),

    clearAllNotifications: () => set({ notifications: [] }),
  }))
);