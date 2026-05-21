import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Platform } from 'react-native';
import { useMarketplaceStore, Order } from '../../store/marketplaceStore';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { MessageSquare, MapPin, CheckCircle, Navigation, Clock, Star, Phone } from 'lucide-react-native';
import Modal from 'react-native-modal';

export default function Dashboard() {
  const { orders, rateProvider, providers } = useMarketplaceStore();
  const { user } = useAuthStore();
  const router = useRouter();

  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [callModalOrder, setCallModalOrder] = useState<Order | null>(null);

  const userOrders = user ? orders.filter(o => o.customerId === user.id) : [];

  if (userOrders.length === 0) {
    return (
      <View style={styles.center}>
        <View style={styles.emptyCircle}>
          <Clock color="#208AEF" size={32} />
        </View>
        <Text style={styles.emptyTitle}>No Active Orders</Text>
        <Text style={styles.emptyText}>Go to the request screen to describe what you need, chat with providers, and book a service.</Text>
      </View>
    );
  }

  const getEtaMessage = (order: Order) => {
    const dist = order.distanceSnapshot;
    const eta = Math.max(1, Math.round(dist * 2.5));

    switch (order.status) {
      case 'pending':
        return "Order Confirmed - Awaiting provider confirmation";
      case 'accepted':
      case 'active':
        return `Provider Assigned - Preparing & traveling (Est. ETA: ${eta} mins)`;
      case 'on_the_way':
        return `Provider is on the way (Est. ETA: ${eta} mins)`;
      case 'in_progress':
        return "Service In Progress - Provider is working";
      case 'completed':
        return "Completed successfully";
      case 'cancelled':
        return "Order Cancelled";
      default:
        return "";
    }
  };

  const getTimelineStepStyle = (currentStatus: string, stepName: string) => {
    const statuses = ['pending', 'accepted', 'on_the_way', 'in_progress', 'completed'];
    let normalizedStatus = currentStatus;
    if (normalizedStatus === 'active') {
      normalizedStatus = 'accepted';
    }
    const currentIndex = statuses.indexOf(normalizedStatus);
    const stepIndex = statuses.indexOf(stepName);

    if (currentStatus === 'cancelled') {
      return { backgroundColor: '#ef4444' };
    }

    if (stepIndex <= currentIndex) {
      return { backgroundColor: '#4CAF50', borderWidth: 2, borderColor: '#c8e6c9' };
    }
    return { backgroundColor: '#cbd5e1' };
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.header}>Track My Orders</Text>
      
      {userOrders.map((order: Order) => (
        <View key={order.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.serviceType}>
                {order.serviceType.toUpperCase()} Service
              </Text>
              <Text style={styles.orderId}>ID: #{order.id ? order.id.toUpperCase().substring(4, 10) : 'UNK'}</Text>
            </View>
            <Text style={styles.price}>₨ {order.price}</Text>
          </View>
          
          <Text style={styles.providerName}>Assigned Professional: <Text style={{ fontWeight: 'bold', color: '#1a1f2c' }}>{order.providerName}</Text></Text>
          
          {/* Elegant Text-based Order Status Screen (Replacing Interactive Map entirely) */}
          {['pending', 'accepted', 'active', 'in_progress', 'completed'].includes(order.status) && (() => {
            const dist = order.distanceSnapshot;
            const eta = Math.max(1, Math.round(dist * 2.5));
            
            // Map statuses to required titles & custom text description
            let statusTitle = "Order Confirmed";
            let statusDesc = "Your request has been successfully created. We are notifying the professional.";
            let statusColor = "#208AEF"; // Premium Blue
            
            if (order.status === 'accepted' || order.status === 'active') {
              statusTitle = "Provider Assigned";
              statusDesc = `${order.providerName} has accepted your request.`;
              statusColor = "#f59e0b"; // Premium Amber
            } else if (order.status === 'on_the_way') {
              statusTitle = "On the Way";
              statusDesc = `${order.providerName} is on the way to your location.`;
              statusColor = "#f97316"; // Orange
            } else if (order.status === 'in_progress') {
              statusTitle = "Service In Progress";
              statusDesc = "The service professional is currently on-site working on your request.";
              statusColor = "#8b5cf6"; // Premium Purple
            } else if (order.status === 'completed') {
              statusTitle = "Completed";
              statusDesc = "This service booking has been successfully completed. Thank you!";
              statusColor = "#10b981"; // Premium Emerald
            }

            return (
              <View style={styles.statusDisplayCard}>
                <View style={[styles.statusHeaderBadge, { backgroundColor: statusColor }]}>
                  <Text style={styles.statusHeaderBadgeText}>{statusTitle.toUpperCase()}</Text>
                </View>
                
                <Text style={styles.statusDetailDesc}>{statusDesc}</Text>
                
                <View style={styles.infoDivider} />
                
                <View style={styles.staticMetricsRow}>
                  <View style={styles.metricColumn}>
                    <Text style={styles.metricLabel}>Distance (Fixed)</Text>
                    <Text style={styles.metricValue}>{dist} km</Text>
                  </View>
                  <View style={styles.metricColumn}>
                    <Text style={styles.metricLabel}>Est. Arrival</Text>
                    <Text style={styles.metricValue}>{eta} mins</Text>
                  </View>
                </View>
              </View>
            );
          })()}

          {/* Visual Step Timeline */}
          {order.status !== 'cancelled' ? (
            <View style={styles.timelineRow}>
              <View style={[styles.timelineNode, getTimelineStepStyle(order.status, 'pending')]} />
              <View style={styles.timelineLine} />
              <View style={[styles.timelineNode, getTimelineStepStyle(order.status, 'accepted')]} />
              <View style={styles.timelineLine} />
              <View style={[styles.timelineNode, getTimelineStepStyle(order.status, 'on_the_way')]} />
              <View style={styles.timelineLine} />
              <View style={[styles.timelineNode, getTimelineStepStyle(order.status, 'in_progress')]} />
              <View style={styles.timelineLine} />
              <View style={[styles.timelineNode, getTimelineStepStyle(order.status, 'completed')]} />
            </View>
          ) : (
            <View style={styles.cancelledBox}>
              <Text style={styles.cancelledText}>This booking was cancelled.</Text>
            </View>
          )}

          {order.status !== 'cancelled' && (
            <View style={styles.timelineLabels}>
              <Text style={styles.timelineLabel}>Confirmed</Text>
              <Text style={styles.timelineLabel}>Assigned</Text>
              <Text style={styles.timelineLabel}>On the Way</Text>
              <Text style={styles.timelineLabel}>In Progress</Text>
              <Text style={styles.timelineLabel}>Completed</Text>
            </View>
          )}

          <View style={styles.statusBox}>
            <Clock color="#208AEF" size={14} style={{ marginRight: 6 }} />
            <Text style={styles.statusMessage}>{getEtaMessage(order)}</Text>
          </View>

          {/* Actions */}
          <View style={styles.actionRow}>
            {['pending', 'accepted', 'on_the_way', 'in_progress'].includes(order.status) && (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity 
                  style={[styles.chatBtn, { flex: 1, paddingVertical: 10, paddingHorizontal: 4 }]}
                  onPress={() => router.push(`/(chat)/${order.negotiationId}`)}
                  activeOpacity={0.8}
                >
                  <MessageSquare color="#fff" size={16} />
                  <Text style={[styles.chatBtnTxt, { fontSize: 13, marginLeft: 4 }]}>Chat</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.chatBtn, { flex: 1, backgroundColor: '#f97316', paddingVertical: 10, paddingHorizontal: 4 }]}
                  onPress={() => setCallModalOrder(order)}
                  activeOpacity={0.8}
                >
                  <Phone color="#fff" size={16} />
                  <Text style={[styles.chatBtnTxt, { fontSize: 13, marginLeft: 4 }]}>Call</Text>
                </TouchableOpacity>

                {['accepted', 'on_the_way', 'in_progress'].includes(order.status) && (
                  <TouchableOpacity 
                    style={[styles.chatBtn, { flex: 1, backgroundColor: '#4CAF50', paddingVertical: 10, paddingHorizontal: 4 }]}
                    onPress={() => alert('Live tracking map will be displayed here.')}
                    activeOpacity={0.8}
                  >
                    <Navigation color="#fff" size={16} />
                    <Text style={[styles.chatBtnTxt, { fontSize: 13, marginLeft: 4 }]}>Track</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Premium Job Rating Screen & Submission Card */}
            {order.status === 'completed' && (
              <View style={styles.ratingCard}>
                <Text style={styles.ratingTitle}>Rate your experience with {order.providerName}</Text>
                
                {order.rating ? (
                  <View style={styles.ratedContainer}>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          color="#F57C00" 
                          fill={star <= order.rating! ? "#F57C00" : "none"} 
                          size={20} 
                        />
                      ))}
                    </View>
                    <Text style={styles.ratedTxt}>Rated {order.rating} stars! Job Completed</Text>
                  </View>
                ) : (
                  <View style={{ marginTop: 8 }}>
                    <View style={styles.starsSelectRow}>
                      {[1, 2, 3, 4, 5].map((star) => {
                        const isSelected = (ratings[order.id] || 0) >= star;
                        return (
                          <TouchableOpacity 
                            key={star} 
                            onPress={() => setRatings({ ...ratings, [order.id]: star })}
                            activeOpacity={0.7}
                            style={styles.starTouch}
                          >
                            <Star 
                              color="#F57C00" 
                              fill={isSelected ? "#F57C00" : "none"} 
                              size={28} 
                            />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    
                    <TouchableOpacity 
                      style={[styles.submitRatingBtn, !(ratings[order.id]) && styles.submitRatingDisabled]}
                      disabled={!(ratings[order.id])}
                      onPress={() => {
                        rateProvider(order.providerId, order.id, ratings[order.id]);
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.submitRatingTxt}>Submit Star Rating</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
          </View>
        </View>
      ))}

      {/* Call Options Modal */}
      <Modal 
        isVisible={!!callModalOrder}
        onBackdropPress={() => setCallModalOrder(null)}
        onBackButtonPress={() => setCallModalOrder(null)}
        style={{ margin: 0, justifyContent: 'flex-end' }}
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Contact {callModalOrder?.providerName}</Text>
          <Text style={styles.modalSubtitle}>Choose how you want to connect</Text>
          
          <TouchableOpacity 
            style={[styles.modalBtn, { backgroundColor: '#4CAF50' }]} 
            onPress={() => {
              const phone = providers.find(p => p.id === callModalOrder?.providerId)?.phone || '03001234567';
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
              const phone = providers.find(p => p.id === callModalOrder?.providerId)?.phone || '03001234567';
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

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, backgroundColor: '#f5f7fb' },
  emptyCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#eef6ff', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#1a1f2c', marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#68778d', textAlign: 'center', lineHeight: 22, fontWeight: '500' },
  header: { fontSize: 22, fontWeight: 'bold', color: '#1a1f2c', marginBottom: 20 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3, borderWidth: 1, borderColor: '#e2e8f0' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  serviceType: { fontSize: 16, fontWeight: 'bold', color: '#208AEF', letterSpacing: 0.5 },
  orderId: { fontSize: 12, color: '#68778d', fontWeight: '500', marginTop: 2 },
  price: { fontSize: 18, fontWeight: 'bold', color: '#2E7D32' },
  providerName: { fontSize: 14, color: '#4a5568', marginBottom: 16, fontWeight: '500' },
  trackingContainer: { marginBottom: 16, gap: 10 },
  gpsBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#eef6ff', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#d0e5ff' },
  gpsIcon: { marginRight: 10 },
  gpsTitle: { fontSize: 11, fontWeight: 'bold', color: '#1056a2', textTransform: 'uppercase', letterSpacing: 0.5 },
  gpsCoords: { fontSize: 13, color: '#1a6ecc', fontWeight: '600', marginTop: 2 },
  etaDisplayCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#bbf7d0' },
  etaLabelText: { fontSize: 11, fontWeight: 'bold', color: '#15803d', textTransform: 'uppercase' },
  etaValueText: { fontSize: 13, color: '#166534', fontWeight: '600', marginTop: 2 },
  arrivingSoonCard: { backgroundColor: '#E91E63', borderColor: '#C2185B' },
  arrivingIcon: { transform: [{ rotate: '45deg' }] },
  timelineRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginHorizontal: 20, marginTop: 8 },
  timelineNode: { width: 14, height: 14, borderRadius: 7 },
  timelineStepActive: { backgroundColor: '#4CAF50', borderWidth: 2, borderColor: '#c8e6c9' },
  timelineStepInactive: { backgroundColor: '#cbd5e1' },
  timelineCanceled: { backgroundColor: '#ef4444' },
  timelineLine: { flex: 1, height: 3, backgroundColor: '#e2e8f0', marginHorizontal: 4 },
  timelineLabels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, marginTop: 6, marginBottom: 14 },
  timelineLabel: { fontSize: 11, fontWeight: 'bold', color: '#68778d' },
  cancelledBox: { backgroundColor: '#fff2f2', padding: 10, borderRadius: 8, alignItems: 'center', marginVertical: 8, borderWidth: 1, borderColor: '#ffd1d1' },
  cancelledText: { color: '#ef4444', fontWeight: 'bold', fontSize: 13 },
  statusBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, alignSelf: 'flex-start', marginVertical: 8 },
  statusMessage: { fontSize: 13, fontWeight: '700', color: '#334155' },
  actionRow: { marginTop: 14 },
  chatBtn: { flexDirection: 'row', backgroundColor: '#208AEF', paddingVertical: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 8 },
  chatBtnTxt: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  ratingCard: { backgroundColor: '#f8fafc', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', marginTop: 8 },
  ratingTitle: { fontSize: 14, fontWeight: 'bold', color: '#334155', marginBottom: 8, textAlign: 'center' },
  starsRow: { flexDirection: 'row', gap: 4, justifyContent: 'center', marginBottom: 6 },
  starsSelectRow: { flexDirection: 'row', gap: 10, justifyContent: 'center', marginVertical: 10 },
  starTouch: { padding: 4 },
  submitRatingBtn: { backgroundColor: '#4CAF50', paddingVertical: 10, borderRadius: 8, alignItems: 'center', shadowColor: '#4CAF50', shadowOpacity: 0.15, shadowRadius: 4, elevation: 1 },
  submitRatingDisabled: { backgroundColor: '#a5d6a7' },
  submitRatingTxt: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  ratedContainer: { alignItems: 'center' },
  ratedTxt: { color: '#2E7D32', fontWeight: 'bold', fontSize: 13, marginTop: 4 },
  statusDisplayCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  statusHeaderBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  statusHeaderBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  statusDetailDesc: {
    fontSize: 15,
    color: '#4a5568',
    lineHeight: 22,
    fontWeight: '500',
    marginBottom: 16,
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginBottom: 16,
  },
  staticMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  metricColumn: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e293b',
  },
  modalContent: { backgroundColor: '#fff', padding: 24, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1a1f2c', marginBottom: 6, textAlign: 'center' },
  modalSubtitle: { fontSize: 14, color: '#68778d', marginBottom: 24, textAlign: 'center' },
  modalBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, marginBottom: 12 },
  modalBtnTxt: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalCancelBtn: { paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  modalCancelTxt: { color: '#ef4444', fontSize: 16, fontWeight: 'bold' }
});
