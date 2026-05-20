import { Tabs } from 'expo-router';
import { Home, LayoutGrid, Users, User } from 'lucide-react-native';

export default function CustomerTabLayout() {
  return (
    <Tabs screenOptions={{ 
      tabBarActiveTintColor: '#208AEF',
      tabBarInactiveTintColor: '#888',
      headerStyle: { backgroundColor: '#fff' },
      headerShadowVisible: false,
      tabBarStyle: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', height: 60, paddingBottom: 10, paddingTop: 10 }
    }}>
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'AI Request',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={24} />
        }} 
      />
      <Tabs.Screen 
        name="dashboard" 
        options={{ 
          title: 'My Services',
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => <LayoutGrid color={color} size={24} />
        }} 
      />
      <Tabs.Screen 
        name="providers" 
        options={{ 
          title: 'Matches',
          tabBarLabel: 'Providers',
          tabBarIcon: ({ color, size }) => <Users color={color} size={24} />
        }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ 
          title: 'Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => <User color={color} size={24} />
        }} 
      />
    </Tabs>
  );
}
