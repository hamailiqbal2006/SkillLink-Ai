import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppTheme = 'light' | 'dark' | 'system';
export type AppLanguage = 'en' | 'ur';

interface SettingsState {
  theme: AppTheme;
  language: AppLanguage;
  notificationsEnabled: boolean;
  privacyPrivateProfile: boolean;
  setTheme: (theme: AppTheme) => void;
  setLanguage: (lang: AppLanguage) => void;
  setNotificationsEnabled: (val: boolean) => void;
  setPrivacyPrivateProfile: (val: boolean) => void;
}

const storageApi = (typeof AsyncStorage !== 'undefined' && AsyncStorage !== null) ? {
  getItem: async (name: string) => {
    try { return await AsyncStorage.getItem(name); } catch (e) { return null; }
  },
  setItem: async (name: string, value: string) => {
    try { await AsyncStorage.setItem(name, value); } catch (e) {}
  },
  removeItem: async (name: string) => {
    try { await AsyncStorage.removeItem(name); } catch (e) {}
  }
} : { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} };

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      language: 'en',
      notificationsEnabled: true,
      privacyPrivateProfile: false,
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setNotificationsEnabled: (val) => set({ notificationsEnabled: val }),
      setPrivacyPrivateProfile: (val) => set({ privacyPrivateProfile: val })
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => storageApi)
    }
  )
);
