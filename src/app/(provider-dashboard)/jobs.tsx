import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking, Platform } from 'react-native';
import Modal from 'react-native-modal';
import { useMarketplaceStore, Order } from '../../store/marketplaceStore';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { MapPin, Clock, MessageSquare, Play, CheckCircle2, XCircle, Navigation, Phone } from 'lucide-react-native';

export default function ProviderJobsScreen() {
  const { orders = [], updateOrderStatus, completeJob, showToast, providers = [] } = useMarketplaceStore() || {};
  const { user } = useAuthStore() || {};
  const router = useRouter();
  const [callModalOrder, setCallModalOrder] = useState<Order | null>(null);

  if (!user || !user.id) return null;

  // Dynamically map logged-in provider user to their provider ID in database
  const providerProfile = providers.find(p => p?.name?.toLowerCase() === user?.name?.toLowerCase());
  const currentProviderId = providerProfile ? providerProfile.id : (user.id === 'usr-provider' ? 'p1' : user.id);

  // Filter orders that belong to this logged-in provider
  const providerJobs = (orders || []).filter(o => o?.providerId === currentProviderId); 

  const pendingJobs = providerJobs.filter(o => o?.status === 'pending');
  const activeJobs = providerJobs.filter(o => o?.status && ['accepted', 'on_the_way', 'in_progress'].includes(o.status));

  const handleStatusChange = (orderId: string, status: any) => {
    updateOrderStatus(orderId, status);
  };

  const handleComplete = (orderId: string, price: number) => {
    completeJob(orderId, price);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionHeader}>Incoming Requests ({pendingJobs.length})</Text>
      
      {pendingJobs.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No new incoming service requests right now.</Text>
        </View>
      ) : (
        pendingJobs.map((job: Order) => (
          <View key={job.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.serviceType}>{job?.serviceCategory ? job.serviceCategory.toUpperCase() : 'SERVICE'} Service</Text>
              <Text style={styles.price}>₨ {job.price}</Text>
            </View>
            
            <Text style={styles.customerName}>Client: Customer #{job.customerId ? job.customerId.substring(4, 9).toUpperCase() : 'UNKNOWN'}</Text>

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
              <Text style={styles.serviceType}>{job?.serviceCategory ? job.serviceCategory.toUpperCase() : 'SERVICE'} Service</Text>
              <Text style={styles.activeBadge}>{job?.status ? job.status.toUpperCase() : 'ACTIVE'}</Text>
            </View>

            <Text style={styles.customerName}>Client: Customer #{job.customerId ? job.customerId.substring(4, 9).toUpperCase() : 'UNKNOWN'}</Text>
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

              {/* Call Button */}
              <TouchableOpacity 
                style={[styles.circleBtn, { borderColor: '#ffd1d1', backgroundColor: '#fff2f2' }]} 
                onPress={() => setCallModalOrder(job)}
                activeOpacity={0.7}
              >
                <Phone color="#f97316" size={20} />
              </TouchableOpacity>
              
              {/* Advance Status flow */}
              {job.status === 'accepted' && (
                <TouchableOpacity 
                  style={[styles.statusAdvanceBtn, { backgroundColor: '#f59e0b' }]}
                  onPress={() => {
                    handleStatusChange(job.id, 'on_the_way');
                    showToast('Notification sent: Worker is on the way', 'info');
                  }}
                  activeOpacity={0.8}
                >
                  <Navigation color="#fff" size={16} style={{ marginRight: 6 }} />
                  <Text style={styles.statusAdvanceTxt}>Start Journey</Text>
                </TouchableOpacity>
              )}

              {job.status === 'on_the_way' && (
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

      {/* Call Options Modal */}
      <Modal 
        isVisible={!!callModalOrder}
        onBackdropPress={() => setCallModalOrder(null)}
        onBackButtonPress={() => setCallModalOrder(null)}
        style={{ margin: 0, justifyContent: 'flex-end' }}
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Contact Customer</Text>
          <Text style={styles.modalSubtitle}>Choose how you want to connect</Text>
          
          <TouchableOpacity 
            style={[styles.modalBtn, { backgroundColor: '#4CAF50' }]} 
            onPress={() => {
              const phone = user?.whatsapp || '03001234567';
              Linking.openURL(`whatsapp://send?phone=${phone.replace(/[^0-9]/g, '')}`);
              setCallModalOrder(null);
            }}
          >
            <MessageSquare color="#fff" size={20} style={{ marginRight: 10 }} />
            <Text style={styles.modalBtnTxt}>WhatsApp Message</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.modalBtn, { backgroundColor: '#208AEF' }]} 
            onPress={() => {
              const phone = user?.whatsapp || '03001234567';
              Linking.openURL(`tel:${phone}`);
              setCallModalOrder(null);
            }}
          >
            <Phone color="#fff" size={20} style={{ marginRight: 10 }} />
            <Text style={styles.modalBtnTxt}>Regular SIM Call</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.modalCancelBtn} 
            onPress={() => setCallModalOrder(null)}
          >
            <Text style={styles.modalCancelTxt}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>

    </View>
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
  statusAdvanceTxt: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  modalContent: { backgroundColor: '#fff', padding: 24, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1a1f2c', marginBottom: 6, textAlign: 'center' },
  modalSubtitle: { fontSize: 14, color: '#68778d', marginBottom: 24, textAlign: 'center' },
  modalBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, marginBottom: 12 },
  modalBtnTxt: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalCancelBtn: { paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  modalCancelTxt: { color: '#ef4444', fontSize: 16, fontWeight: 'bold' }
});
