import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore, AppTheme } from '../store/settingsStore';
import { useAppTheme } from '../context/ThemeContext';
import { Moon, Sun, Monitor, Bell, Languages, Shield, User, Info, LogOut, ChevronLeft } from 'lucide-react-native';
import { LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomModal from '../components/ui/custom-modal';

export default function SettingsScreen() {
  const { logout } = useAuthStore();
  const { theme, setTheme, language, setLanguage, notificationsEnabled, setNotificationsEnabled, privacyPrivateProfile, setPrivacyPrivateProfile } = useSettingsStore();
  const { colors, isDark } = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [accountModalVisible, setAccountModalVisible] = useState(false);

  const handleLogoutConfirm = () => {
    logout();
    router.replace('/(auth)/login');
  };

  const renderSectionHeader = (title: string) => (
    <Text style={[styles.sectionHeader, { color: colors.primary }]}>{title}</Text>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft color={colors.text} size={28} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>App Settings</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}>
        
        {renderSectionHeader('Theme Preferences')}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <TouchableOpacity style={[styles.row, { borderBottomColor: colors.border, borderBottomWidth: 1 }]} onPress={() => setTheme('light')}>
            <View style={styles.rowLeft}>
              <Sun color={theme === 'light' ? colors.primary : colors.textSecondary} size={20} />
              <Text style={[styles.rowText, { color: colors.text }]}>Light Mode</Text>
            </View>
            {theme === 'light' && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
          </TouchableOpacity>
          <TouchableOpacity style={[styles.row, { borderBottomColor: colors.border, borderBottomWidth: 1 }]} onPress={() => setTheme('dark')}>
            <View style={styles.rowLeft}>
              <Moon color={theme === 'dark' ? colors.primary : colors.textSecondary} size={20} />
              <Text style={[styles.rowText, { color: colors.text }]}>Dark Mode</Text>
            </View>
            {theme === 'dark' && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={() => setTheme('system')}>
            <View style={styles.rowLeft}>
              <Monitor color={theme === 'system' ? colors.primary : colors.textSecondary} size={20} />
              <Text style={[styles.rowText, { color: colors.text }]}>System Default</Text>
            </View>
            {theme === 'system' && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
          </TouchableOpacity>
        </View>

        {renderSectionHeader('App Preferences')}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={[styles.row, { borderBottomColor: colors.border, borderBottomWidth: 1 }]}>
            <View style={styles.rowLeft}>
              <Bell color={colors.textSecondary} size={20} />
              <Text style={[styles.rowText, { color: colors.text }]}>Push Notifications</Text>
            </View>
            <Switch 
              value={notificationsEnabled} 
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.border, true: colors.primary + '80' }}
              thumbColor={notificationsEnabled ? colors.primary : '#f4f3f4'}
            />
          </View>
          <TouchableOpacity style={styles.row} onPress={() => setLanguage(language === 'en' ? 'ur' : 'en')}>
            <View style={styles.rowLeft}>
              <Languages color={colors.textSecondary} size={20} />
              <Text style={[styles.rowText, { color: colors.text }]}>Language</Text>
            </View>
            <Text style={[styles.valueText, { color: colors.primary }]}>{language === 'en' ? 'English' : 'Urdu'}</Text>
          </TouchableOpacity>
        </View>

        {renderSectionHeader('Privacy & Account')}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={[styles.row, { borderBottomColor: colors.border, borderBottomWidth: 1 }]}>
            <View style={styles.rowLeft}>
              <Shield color={colors.textSecondary} size={20} />
              <Text style={[styles.rowText, { color: colors.text }]}>Private Profile</Text>
            </View>
            <Switch 
              value={privacyPrivateProfile} 
              onValueChange={setPrivacyPrivateProfile}
              trackColor={{ false: colors.border, true: colors.primary + '80' }}
              thumbColor={privacyPrivateProfile ? colors.primary : '#f4f3f4'}
            />
          </View>
          <TouchableOpacity style={styles.row} onPress={() => setAccountModalVisible(true)}>
            <View style={styles.rowLeft}>
              <User color={colors.textSecondary} size={20} />
              <Text style={[styles.rowText, { color: colors.text }]}>Account Options</Text>
            </View>
          </TouchableOpacity>
        </View>

        {renderSectionHeader('System')}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <TouchableOpacity style={[styles.row, { borderBottomColor: colors.border, borderBottomWidth: 1 }]} onPress={() => router.push('/about')}>
            <View style={styles.rowLeft}>
              <Info color={colors.textSecondary} size={20} />
              <Text style={[styles.rowText, { color: colors.text }]}>About App</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={() => setLogoutModalVisible(true)}>
            <View style={styles.rowLeft}>
              <LogOut color={colors.error} size={20} />
              <Text style={[styles.rowText, { color: colors.error, fontWeight: 'bold' }]}>Log Out</Text>
            </View>
          </TouchableOpacity>
        </View>

      </ScrollView>

      <CustomModal 
        isVisible={logoutModalVisible}
        onClose={() => setLogoutModalVisible(false)}
        title="Log Out"
        description="Are you sure you want to log out of your account?"
        type="warning"
        confirmText="Log Out"
        onConfirm={handleLogoutConfirm}
      />

      <CustomModal 
        isVisible={accountModalVisible}
        onClose={() => setAccountModalVisible(false)}
        title="Account Settings"
        description="Account management options will appear here in a future update."
        type="info"
        hideCancel
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, elevation: 2, shadowOpacity: 0.05, shadowRadius: 3, shadowOffset: { width: 0, height: 2 } },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 20 },
  sectionHeader: { fontSize: 14, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, marginTop: 16, marginLeft: 8 },
  card: { borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)', shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, paddingHorizontal: 20 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { fontSize: 16, fontWeight: '500' },
  valueText: { fontSize: 16, fontWeight: '600' },
  dot: { width: 10, height: 10, borderRadius: 5 }
});
