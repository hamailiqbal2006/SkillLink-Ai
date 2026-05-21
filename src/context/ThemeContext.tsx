import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useSettingsStore } from '../store/settingsStore';

type ThemeColors = {
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  success: string;
  error: string;
  warning: string;
  backgroundElement: string;
};

const lightColors: ThemeColors = {
  background: '#f5f7fb',
  card: '#ffffff',
  text: '#1a1f2c',
  textSecondary: '#68778d',
  border: '#e2e8f0',
  primary: '#208AEF',
  success: '#4CAF50',
  error: '#d32f2f',
  warning: '#F57C00',
  backgroundElement: '#eef6ff',
};

const darkColors: ThemeColors = {
  background: '#0f1118',
  card: '#1a1d27',
  text: '#e8eaed',
  textSecondary: '#9aa0ab',
  border: '#2a2d37',
  primary: '#4da6ff',
  success: '#388E3C',
  error: '#e57373',
  warning: '#FFB74D',
  backgroundElement: '#1a2332',
};

interface ThemeContextType {
  colors: ThemeColors;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: lightColors,
  isDark: false
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { theme } = useSettingsStore();
  const systemColorScheme = useColorScheme();
  
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (theme === 'system') {
      setIsDark(systemColorScheme === 'dark');
    } else {
      setIsDark(theme === 'dark');
    }
  }, [theme, systemColorScheme]);

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ colors, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
