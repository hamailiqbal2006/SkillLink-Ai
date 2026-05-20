import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useMarketplaceStore, Order } from '../../store/marketplaceStore';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { MapPin, Clock, MessageSquare, Play, CheckCircle2, XCircle } from 'lucide-react-native';

export default function ProviderJobsScreen() {
  const { orders, updateOrderStatus, completeJob, showToast, providers } = useMarketplaceStore();
  const { user } = useAuthStore();
  const router = useRouter();

  if (!user) return null;

  // Dynamically map logged-in provider user to their provider ID in database
  const providerProfile = providers.find(p => p.name.toLowerCase() === user.name.toLowerCase());
  const currentProviderId = providerProfile ? providerProfile.id : (user.id === 'usr-provider' ? 'p1' : user.id);

  // Filter orders that belong to this logged-in provider
  const providerJobs = orders.filter(o => o.providerId === currentProviderId); 

  const pendingJobs = providerJobs.filter(o => o.status === 'pending');
  const activeJobs = providerJobs.filter(o => ['accepted', 'in_progress'].includes(o.status));

  const handleStatusChange = (orderId: string, status: any) => {
    updateOrderStatus(orderId, status);
  };

  const handleComplete = (orderId: string, price: number) => {
    completeJob(orderId, price);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.sectionHeader}>Incoming Requests ({pendingJobs.length})</Text>
      
      {pendingJobs.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No new incoming service requests right now.</Text>
        </View>
      ) : (
        pendingJobs.map((job: Order) => (
          <View key={job.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.serviceType}>{job.serviceCategory.toUpperCase()} Service</Text>
              <Text style={styles.price}>₨ {job.price}</Text>
            </View>
            
            <Text style={styles.customerName}>Client: Customer #{job.customerId.substr(4, 5).toUpperCase()}</Text>

            <View style={styles.row}>
              <MapPin color="#68778d" size={16} />
              <Text style={styles.detailText}>Gulberg III, Lahore (Mock Location)</Text>
            </View>
            <View style={styles.row}>
              <Clock color="#68778d" size={16} />
              <Text style={styles.detailText}>Requested: Just now</Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity 
                style={[styles.btn, styles.rejectBtn]} 
                onPress={() => handleStatusChange(job.id, 'cancelled')}
                activeOpacity={0.8}
              >
                <XCircle color="#C62828" size={16} style={{ marginRight: 6 }} />
                <Text style={styles.rejectTxt}>Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.btn, styles.acceptBtn]} 
                onPress={() => handleStatusChange(job.id, 'accepted')}
                activeOpacity={0.8}
              >
                <CheckCircle2 color="#fff" size={16} style={{ marginRight: 6 }} />
                <Text style={styles.acceptTxt}>Accept Job</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <Text style={[styles.sectionHeader, { marginTop: 24 }]}>Ongoing Active Jobs ({activeJobs.length})</Text>

      {activeJobs.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>You have no ongoing active bookings right now.</Text>
        </View>
      ) : (
        activeJobs.map((job: Order) => (
          <View key={job.id} style={[styles.card, styles.activeBorder]}>
            <View style={styles.cardHeader}>
              <Text style={styles.serviceType}>{job.serviceCategory.toUpperCase()} Service</Text>
              <Text style={styles.activeBadge}>{job.status.toUpperCase()}</Text>
            </View>

            <Text style={styles.customerName}>Client: Customer #{job.customerId.substr(4, 5).toUpperCase()}</Text>
            <Text style={styles.price}>Payout: ₨ {job.price}</Text>

            <View style={styles.actionRow}>
              {/* Chat Button */}
              <TouchableOpacity 
                style={styles.circleBtn} 
                onPress={() => router.push(`/(chat)/${job.negotiationId}`)}
                activeOpacity={0.7}
              >
                <MessageSquare color="#208AEF" size={20} />
              </TouchableOpacity>
              
              {/* Advance Status flow */}
              {job.status === 'accepted' && (
                <TouchableOpacity 
                  style={[styles.statusAdvanceBtn, { backgroundColor: '#208AEF' }]}
                  onPress={() => handleStatusChange(job.id, 'in_progress')}
                  activeOpacity={0.8}
                >
                  <Play color="#fff" fill="#fff" size={16} style={{ marginRight: 6 }} />
                  <Text style={styles.statusAdvanceTxt}>Start Service Work</Text>
                </TouchableOpacity>
              )}

              {job.status === 'in_progress' && (
                <TouchableOpacity 
                  style={[styles.statusAdvanceBtn, { backgroundColor: '#4CAF50' }]}
                  onPress={() => handleComplete(job.id, job.price)}
                  activeOpacity={0.8}
                >
                  <CheckCircle2 color="#fff" size={16} style={{ marginRight: 6 }} />
                  <Text style={styles.statusAdvanceTxt}>Mark as Completed</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  sectionHeader: { fontSize: 18, fontWeight: 'bold', color: '#1a1f2c', marginBottom: 12 },
  emptyCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  emptyText: { color: '#68778d', fontSize: 14, fontWeight: '500' },
  card: { backgroundColor: '#fff', padding: 18, borderRadius: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 2, borderWidth: 1, borderColor: '#e2e8f0' },
  activeBorder: { borderLeftWidth: 5, borderLeftColor: '#208AEF' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  serviceType: { fontSize: 16, fontWeight: 'bold', color: '#1a1f2c' },
  price: { fontSize: 18, fontWeight: 'bold', color: '#2E7D32' },
  activeBadge: { backgroundColor: '#eef6ff', color: '#208AEF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, fontSize: 11, fontWeight: 'bold', overflow: 'hidden' },
  customerName: { fontSize: 14, color: '#68778d', marginBottom: 12, fontWeight: '500' },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
  detailText: { fontSize: 13, color: '#4a5568', fontWeight: '500' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  rejectBtn: { backgroundColor: '#FFEBEE', borderWidth: 1, borderColor: '#ffcdd2' },
  rejectTxt: { color: '#C62828', fontWeight: 'bold', fontSize: 14 },
  acceptBtn: { backgroundColor: '#208AEF' },
  acceptTxt: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 16, alignItems: 'center' },
  circleBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#eef6ff', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#d0e5ff' },
  statusAdvanceBtn: { flex: 1, flexDirection: 'row', paddingVertical: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statusAdvanceTxt: { color: '#fff', fontWeight: 'bold', fontSize: 14 }
});
