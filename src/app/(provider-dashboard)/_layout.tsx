import { Tabs } from 'expo-router';
import { Briefcase, DollarSign, User } from 'lucide-react-native';

export default function ProviderTabLayout() {
  return (
    <Tabs screenOptions={{ 
      tabBarActiveTintColor: '#208AEF',
      tabBarInactiveTintColor: '#888',
      headerStyle: { backgroundColor: '#fff' },
      headerShadowVisible: false,
      tabBarStyle: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', height: 60, paddingBottom: 10, paddingTop: 10 }
    }}>
      <Tabs.Screen 
        name="jobs" 
        options={{ 
          title: 'Jobs & Requests',
          tabBarLabel: 'Jobs',
          tabBarIcon: ({ color, size }) => <Briefcase color={color} size={24} />
        }} 
      />
      <Tabs.Screen 
        name="earnings" 
        options={{ 
          title: 'Earnings',
          tabBarLabel: 'Earnings',
          tabBarIcon: ({ color, size }) => <DollarSign color={color} size={24} />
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
