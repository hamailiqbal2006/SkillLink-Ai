import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useMarketplaceStore, Order } from '../../store/marketplaceStore';
import { DollarSign } from 'lucide-react-native';

export default function EarningsScreen() {
  const { orders, earnings } = useMarketplaceStore();

  const completedJobs = orders.filter(o => o.status === 'completed');

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <DollarSign color="#fff" size={32} />
        </View>
        <Text style={styles.heroLabel}>Total Balance</Text>
        <Text style={styles.heroAmount}>Rs {earnings.toLocaleString()}</Text>
      </View>

      <Text style={styles.header}>Completed Jobs ({completedJobs.length})</Text>

      {completedJobs.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No completed jobs yet.</Text>
        </View>
      ) : (
        completedJobs.map((job: Order) => (
          <View key={job.id} style={styles.card}>
            <View>
              <Text style={styles.serviceType}>{job.serviceCategory}</Text>
              <Text style={styles.date}>{new Date(job.createdAt).toLocaleDateString()}</Text>
            </View>
            <Text style={styles.price}>+ Rs {job.price}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f9f9f9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 16, color: '#666', textAlign: 'center' },
  hero: { backgroundColor: '#208AEF', padding: 24, borderRadius: 16, alignItems: 'center', marginBottom: 24, elevation: 4, shadowColor: '#208AEF', shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  iconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  heroLabel: { color: '#E6F4FE', fontSize: 16, marginBottom: 4 },
  heroAmount: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  header: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  serviceType: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  date: { fontSize: 13, color: '#888', marginTop: 4 },
  price: { fontSize: 16, fontWeight: 'bold', color: '#2E7D32' }
});
