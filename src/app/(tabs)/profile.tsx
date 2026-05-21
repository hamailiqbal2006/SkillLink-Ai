import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useMarketplaceStore } from '../../store/marketplaceStore';
import { User, Mail, Phone, MapPin, CheckCircle, Settings } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { orders } = useMarketplaceStore();
  const router = useRouter();

  if (!user) return null;

  // Filter orders for current user and sort latest first
  const userOrders = orders.filter(o => o.customerId === user.id);
  const sortedOrders = [...userOrders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'completed':
        return { color: '#10b981', label: 'Completed' };
      case 'cancelled':
        return { color: '#ef4444', label: 'Cancelled' };
      case 'pending':
        return { color: '#208AEF', label: 'Pending' };
      case 'accepted':
      case 'active':
        return { color: '#f59e0b', label: 'Assigned' };
      case 'in_progress':
        return { color: '#8b5cf6', label: 'In Progress' };
      default:
        return { color: '#64748b', label: status };
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <User color="#fff" size={40} />
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.roleBadge}>{user.role.toUpperCase()}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Mail color="#68778d" size={20} />
          <Text style={styles.info}>{user.email}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Phone color="#68778d" size={20} />
          <Text style={styles.info}>{user.whatsapp}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <MapPin color="#68778d" size={20} />
          <Text style={styles.info}>{user.location} ({user.locationType})</Text>
        </View>
      </View>

      <Text style={styles.header}>Service Booking History</Text>
      
      {sortedOrders.length === 0 ? (
        <View style={styles.emptyHistoryCard}>
          <Text style={styles.emptyHistoryText}>No service history found. Book a service to get started!</Text>
        </View>
      ) : (
        sortedOrders.map((order) => {
          const statusInfo = getStatusBadgeStyle(order.status);
          return (
            <View key={order.id} style={styles.historyCard}>
              <View style={styles.historyRow}>
                <Text style={styles.historyService}>
                  {order.serviceType.toUpperCase()} Service
                </Text>
                <Text style={styles.historyDate}>{formatDate(order.createdAt)}</Text>
              </View>
              <Text style={styles.historyProvider}>Professional: {order.providerName}</Text>
              <View style={[styles.historyRow, { marginTop: 4 }]}>
                <Text style={[styles.historyStatus, { color: statusInfo.color }]}>
                  Status: {statusInfo.label}
                </Text>
                <Text style={styles.historyDistance}>
                  {order.distanceSnapshot} km (Fixed)
                </Text>
              </View>
              <View style={styles.historyPriceRow}>
                <Text style={styles.historyPrice}>₨ {order.price}</Text>
                {order.rating ? (
                  <View style={styles.ratingRow}>
                    <Text style={styles.historyRating}>Rated: {order.rating}⭐</Text>
                    <CheckCircle color="#4CAF50" size={16} style={{ marginLeft: 8 }} />
                  </View>
                ) : order.status === 'completed' ? (
                  <Text style={[styles.historyRating, { color: '#68778d' }]}>Not Rated</Text>
                ) : null}
              </View>
            </View>
          );
        })
      )}

      <TouchableOpacity style={styles.settingsBtn} onPress={() => router.push('/settings')} activeOpacity={0.8}>
        <Settings color="#fff" size={20} style={{ marginRight: 8 }} />
        <Text style={styles.settingsTxt}>App Settings</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  avatarContainer: { alignItems: 'center', marginTop: 12, marginBottom: 20 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#208AEF', justifyContent: 'center', alignItems: 'center', marginBottom: 12, shadowColor: '#208AEF', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  name: { fontSize: 22, fontWeight: 'bold', color: '#1a1f2c' },
  roleBadge: { marginTop: 6, backgroundColor: '#eef6ff', color: '#208AEF', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, fontWeight: 'bold', fontSize: 11, letterSpacing: 0.5, overflow: 'hidden' },
  card: { backgroundColor: '#fff', padding: 18, borderRadius: 16, elevation: 1, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, marginBottom: 24, borderWidth: 1, borderColor: '#e2e8f0' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  info: { fontSize: 15, color: '#334155', marginLeft: 14, fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 4 },
  header: { fontSize: 18, fontWeight: 'bold', color: '#1a1f2c', marginBottom: 14 },
  historyCard: { backgroundColor: '#fff', padding: 16, borderRadius: 14, marginBottom: 12, elevation: 1, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, borderWidth: 1, borderColor: '#e2e8f0' },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  historyService: { fontSize: 15, fontWeight: 'bold', color: '#1a1f2c' },
  historyDate: { fontSize: 12, color: '#68778d', fontWeight: '500' },
  historyProvider: { fontSize: 13, color: '#4a5568', marginBottom: 8, fontWeight: '500' },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  historyRating: { fontSize: 13, fontWeight: 'bold', color: '#e65100' },
  settingsBtn: { flexDirection: 'row', backgroundColor: '#64748b', paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 24, shadowColor: '#64748b', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  settingsTxt: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  emptyHistoryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
    marginBottom: 12,
  },
  emptyHistoryText: {
    fontSize: 14,
    color: '#68778d',
    fontWeight: '500',
    textAlign: 'center',
  },
  historyStatus: {
    fontSize: 13,
    fontWeight: '700',
  },
  historyDistance: {
    fontSize: 12,
    color: '#68778d',
    fontWeight: '600',
  },
  historyPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  historyPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2e7d32',
  }
});
