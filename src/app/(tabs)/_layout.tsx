import { Tabs } from 'expo-router';
import { Home, LayoutGrid, Users, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';

export default function CustomerTabLayout() {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const { t } = useTranslation();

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
        name="index" 
        options={{ 
          title: t('tabs.home'),
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={24} />
        }} 
      />
      <Tabs.Screen 
        name="dashboard" 
        options={{ 
          title: t('tabs.dashboard'),
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => <LayoutGrid color={color} size={24} />
        }} 
      />
      <Tabs.Screen 
        name="providers" 
        options={{ 
          title: t('tabs.providers'),
          tabBarLabel: 'Providers',
          tabBarIcon: ({ color, size }) => <Users color={color} size={24} />
        }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ 
          title: t('tabs.profile'),
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => <User color={color} size={24} />
        }} 
      />
    </Tabs>
  );
}
