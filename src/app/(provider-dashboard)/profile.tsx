import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, ScrollView } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { User, Mail, Phone, MapPin, Building, CreditCard, BadgeCheck, Settings } from 'lucide-react-native';
import { useMarketplaceStore } from '../../store/marketplaceStore';
import { useAppTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore() || {};
  const { showToast, earnings = 0, withdraw } = useMarketplaceStore() || {};
  const [isAvailable, setIsAvailable] = useState(true);
  const [withdrawalMethod, setWithdrawalMethod] = useState('Easypaisa');
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const router = useRouter();

  if (!user || !user.id) return null;

  const handleWithdraw = () => {
    if (earnings <= 0) {
      showToast('⚠️ You have no earnings to withdraw!', 'error');
      return;
    }
    const withdrawAmount = earnings;
    withdraw(withdrawAmount);
    showToast(`💰 Withdrawal of Rs ${withdrawAmount.toLocaleString()} to ${withdrawalMethod} initiated successfully!`, 'success');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.avatarContainer}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <User color="#fff" size={40} />
        </View>
        <Text style={[styles.name, { color: colors.text }]}>{user?.name || 'Provider'}</Text>
        {user?.jobTitle ? (
          <Text style={[styles.jobTitle, { color: colors.textSecondary }]}>{user.jobTitle}</Text>
        ) : null}
        
        <View style={styles.badgesRow}>
          <Text style={[styles.roleBadge, { backgroundColor: colors.primary + '20', color: colors.primary }]}>
            {t('tabs.profile')}
          </Text>
          {user?.cnicVerified && (
            <View style={[styles.cnicBadge, { backgroundColor: '#E8F5E9' }]}>
              <BadgeCheck color="#2E7D32" size={14} style={{ marginRight: 4 }} />
              <Text style={{ color: '#2E7D32', fontSize: 12, fontWeight: 'bold' }}>CNIC Verified</Text>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.border }]}>
        <View style={styles.rowToggle}>
          <Text style={[styles.infoTitle, { color: colors.text }]}>Taking new requests?</Text>
          <Switch 
            value={isAvailable} 
            onValueChange={setIsAvailable} 
            trackColor={{ false: colors.border, true: colors.primary + '80' }}
            thumbColor={isAvailable ? colors.primary : '#f4f3f4'}
          />
        </View>
      </View>

      <Text style={[styles.header, { color: colors.text }]}>Withdrawal Methods</Text>
      <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.border }]}>
        {['JazzCash', 'Easypaisa', 'Nayapay', 'Sadapay', 'Bank Transfer'].map((method) => (
          <TouchableOpacity 
            key={method} 
            style={[styles.methodRow, { borderBottomColor: colors.border }]} 
            onPress={() => setWithdrawalMethod(method)}
          >
            <View style={styles.methodLeft}>
              <CreditCard color={colors.textSecondary} size={20} />
              <Text style={[styles.methodText, { color: colors.text }]}>{method}</Text>
            </View>
            <View style={[styles.radioOuter, { borderColor: colors.border }, withdrawalMethod === method && { borderColor: colors.primary }]}>
              {withdrawalMethod === method && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
            </View>
          </TouchableOpacity>
        ))}
        
        <TouchableOpacity style={styles.withdrawBtn} onPress={handleWithdraw}>
          <Text style={styles.withdrawTxt}>Withdraw Funds to {withdrawalMethod}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.settingsBtn} onPress={() => router.push('/settings')}>
        <Settings color="#fff" size={20} style={{ marginRight: 8 }} />
        <Text style={styles.settingsTxt}>App Settings</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f9f9f9' },
  avatarContainer: { alignItems: 'center', marginTop: 24, marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  name: { fontSize: 24, fontWeight: 'bold' },
  jobTitle: { fontSize: 16, marginTop: 4, fontWeight: '500' },
  badgesRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  roleBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, fontWeight: 'bold', fontSize: 12, overflow: 'hidden' },
  cnicBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  card: { padding: 16, borderRadius: 12, elevation: 2, shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, marginBottom: 16 },
  rowToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  infoTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  header: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12, marginTop: 8 },
  methodRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  methodLeft: { flexDirection: 'row', alignItems: 'center' },
  methodText: { fontSize: 16, color: '#333', marginLeft: 12 },
  radioOuter: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#ccc', justifyContent: 'center', alignItems: 'center' },
  radioActiveOuter: { borderColor: '#208AEF' },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#208AEF' },
  withdrawBtn: { backgroundColor: '#4CAF50', padding: 16, borderRadius: 8, alignItems: 'center', marginTop: 16 },
  withdrawTxt: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  settingsBtn: { flexDirection: 'row', backgroundColor: '#64748b', padding: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  settingsTxt: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
