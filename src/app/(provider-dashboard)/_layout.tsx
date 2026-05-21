import { Tabs, useRouter } from 'expo-router';
import { Briefcase, DollarSign, User as UserIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import { useAuthStore } from '../../store/authStore';
import { View, Text, ActivityIndicator } from 'react-native';
import { useEffect, useState } from 'react';

export default function ProviderTabLayout() {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const { user } = useAuthStore() || {};
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!user || user.role !== 'provider') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <Text style={{ color: colors.text }}>No Provider Data Available</Text>
      </View>
    );
  }

  return (
    <Tabs screenOptions={{ 
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textSecondary,
      headerStyle: { backgroundColor: colors.card },
      headerShadowVisible: false,
      headerTintColor: colors.text,
      tabBarStyle: { 
        backgroundColor: colors.card, 
        borderTopWidth: 1, 
        borderTopColor: colors.border, 
        height: 60 + insets.bottom, 
        paddingBottom: insets.bottom + 10, 
        paddingTop: 10 
      }
    }}>
      <Tabs.Screen 
        name="jobs" 
        options={{ 
          title: t('tabs.jobs'),
          tabBarLabel: 'Jobs',
          tabBarIcon: ({ color, size }) => <Briefcase color={color} size={24} />
        }} 
      />
      <Tabs.Screen 
        name="earnings" 
        options={{ 
          title: t('tabs.earnings'),
          tabBarLabel: 'Earnings',
          tabBarIcon: ({ color, size }) => <DollarSign color={color} size={24} />
        }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ 
          title: t('tabs.profile'),
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => <UserIcon color={color} size={24} />
        }} 
      />
    </Tabs>
  );
}
