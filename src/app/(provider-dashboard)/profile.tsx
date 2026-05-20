import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, ScrollView } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { User, Mail, Phone, MapPin, Building, CreditCard } from 'lucide-react-native';
import { useMarketplaceStore } from '../../store/marketplaceStore';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { showToast, earnings, withdraw } = useMarketplaceStore();
  const [isAvailable, setIsAvailable] = useState(true);
  const [withdrawalMethod, setWithdrawalMethod] = useState('Easypaisa');

  if (!user) return null;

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
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <User color="#fff" size={40} />
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.roleBadge}>SERVICE PROVIDER</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.rowToggle}>
          <Text style={styles.infoTitle}>Taking new requests?</Text>
          <Switch 
            value={isAvailable} 
            onValueChange={setIsAvailable} 
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={isAvailable ? '#208AEF' : '#f4f3f4'}
          />
        </View>
      </View>

      <Text style={styles.header}>Withdrawal Methods</Text>
      <View style={styles.card}>
        {['JazzCash', 'Easypaisa', 'Nayapay', 'Sadapay', 'Bank Transfer'].map((method) => (
          <TouchableOpacity 
            key={method} 
            style={styles.methodRow} 
            onPress={() => setWithdrawalMethod(method)}
          >
            <View style={styles.methodLeft}>
              <CreditCard color="#666" size={20} />
              <Text style={styles.methodText}>{method}</Text>
            </View>
            <View style={[styles.radioOuter, withdrawalMethod === method && styles.radioActiveOuter]}>
              {withdrawalMethod === method && <View style={styles.radioInner} />}
            </View>
          </TouchableOpacity>
        ))}
        
        <TouchableOpacity style={styles.withdrawBtn} onPress={handleWithdraw}>
          <Text style={styles.withdrawTxt}>Withdraw Funds to {withdrawalMethod}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutTxt}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f9f9f9' },
  avatarContainer: { alignItems: 'center', marginTop: 24, marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#4CAF50', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  name: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  roleBadge: { marginTop: 4, backgroundColor: '#E8F5E9', color: '#2E7D32', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, fontWeight: 'bold', fontSize: 12, overflow: 'hidden' },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, marginBottom: 16 },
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
  logoutBtn: { backgroundColor: '#FF3B30', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  logoutTxt: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
