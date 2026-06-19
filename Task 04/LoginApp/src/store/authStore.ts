import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type User = {
  id: string;
  name: string;
  email: string;
};

type AuthStore = {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
};

const STORAGE_KEYS = {
  TOKEN: '@auth_token',
  USER: '@auth_user',
};

const TEST_CREDENTIALS = {
  EMAIL: 'admin@empresa.com',
  PASSWORD: '123456',
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  token: null,
  user: null,
  isLoading: true,

  login: async (email: string, password: string): Promise<boolean> => {
    // Simulate API call with fixed credentials
    if (email === TEST_CREDENTIALS.EMAIL && password === TEST_CREDENTIALS.PASSWORD) {
      const token = `tok_${Date.now()}`;
      const user: User = {
        id: '1',
        name: 'Admin User',
        email: email,
      };

      // Save to AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

      // Update state
      set({ token, user, isLoading: false });
      return true;
    }

    // Invalid credentials
    set({ isLoading: false });
    return false;
  },

  logout: async (): Promise<void> => {
    // Clear AsyncStorage
    await AsyncStorage.removeItem(STORAGE_KEYS.TOKEN);
    await AsyncStorage.removeItem(STORAGE_KEYS.USER);

    // Clear state
    set({ token: null, user: null });
  },

  loadSession: async (): Promise<void> => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
      const userJson = await AsyncStorage.getItem(STORAGE_KEYS.USER);

      if (token && userJson) {
        const user = JSON.parse(userJson) as User;
        set({ token, user, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },
}));
