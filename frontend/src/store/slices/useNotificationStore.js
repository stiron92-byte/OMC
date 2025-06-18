"use client";
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export const useNotificationStore = create(
  subscribeWithSelector((set, get) => ({
    notifications: [],
    
    addNotification: (notification) => {
      const id = Date.now() + Math.random();
      const newNotification = {
        id,
        type: 'info', // 'success', 'error', 'warning', 'info'
        title: '',
        message: '',
        duration: 5000,
        autoClose: true,
        ...notification,
      };

      set((state) => ({
        notifications: [...state.notifications, newNotification]
      }));

      // 자동 닫기
      if (newNotification.autoClose) {
        setTimeout(() => {
          get().removeNotification(id);
        }, newNotification.duration);
      }

      return id;
    },

    removeNotification: (id) => set((state) => ({
      notifications: state.notifications.filter(n => n.id !== id)
    })),

    clearAllNotifications: () => set({ notifications: [] }),

    // 편의 메서드들
    success: (message, options = {}) => get().addNotification({
      type: 'success',
      message,
      ...options
    }),

    error: (message, options = {}) => get().addNotification({
      type: 'error',
      message,
      duration: 7000, // 에러는 조금 더 오래 표시
      ...options
    }),

    warning: (message, options = {}) => get().addNotification({
      type: 'warning',
      message,
      ...options
    }),

    info: (message, options = {}) => get().addNotification({
      type: 'info',
      message,
      ...options
    }),
  }))
);