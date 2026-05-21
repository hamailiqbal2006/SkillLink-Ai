import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useMarketplaceStore, Order } from '../../store/marketplaceStore';
import { Wallet, TrendingUp } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import { LineChart } from 'react-native-chart-kit';

export default function EarningsScreen() {
  const { orders = [], earnings = 0 } = useMarketplaceStore() || {};
  const { colors, isDark } = useAppTheme();
  const { t } = useTranslation();

  const completedJobs = (orders || []).filter(o => o?.status === 'completed');

  // Generate mock chart data
  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        data: [
          earnings * 0.1, 
          earnings * 0.3, 
          earnings * 0.2, 
          earnings * 0.5, 
          earnings * 0.8, 
          earnings
        ]
      }
    ]
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={[styles.hero, { backgroundColor: colors.primary, shadowColor: colors.primary }]}>
        <View style={styles.iconCircle}>
          <Wallet color="#fff" size={32} />
        </View>
        <Text style={styles.heroLabel}>{t('tabs.earnings')} Balance</Text>
        <Text style={styles.heroAmount}>₨ {(earnings || 0).toLocaleString()}</Text>
      </View>

      <View style={styles.chartSection}>
        <View style={styles.chartHeader}>
          <TrendingUp color={colors.text} size={20} />
          <Text style={[styles.header, { color: colors.text, marginBottom: 0, marginLeft: 8 }]}>Performance Analytics</Text>
        </View>
        <View style={[styles.chartCard, { backgroundColor: colors.card, shadowColor: colors.border }]}>
          <LineChart
            data={chartData}
            width={Dimensions.get('window').width - 64} // from react-native
            height={220}
            yAxisLabel="₨ "
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: colors.card,
              backgroundGradientFrom: colors.card,
              backgroundGradientTo: colors.card,
              decimalPlaces: 0,
              color: (opacity = 1) => colors.primary,
              labelColor: (opacity = 1) => colors.textSecondary,
              style: {
                borderRadius: 16
              },
              propsForDots: {
                r: "6",
                strokeWidth: "2",
                stroke: colors.primary
              }
            }}
            bezier
            style={{
              marginVertical: 8,
              borderRadius: 16
            }}
          />
        </View>
      </View>

      <Text style={[styles.header, { color: colors.text, marginTop: 16 }]}>Completed Jobs ({completedJobs.length})</Text>

      {completedJobs.length === 0 ? (
        <View style={styles.center}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No completed jobs yet.</Text>
        </View>
      ) : (
        completedJobs.map((job: Order) => (
          <View key={job.id} style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.border }]}>
            <View>
              <Text style={[styles.serviceType, { color: colors.text }]}>{job?.serviceCategory ? job.serviceCategory.toUpperCase() : 'SERVICE'}</Text>
              <Text style={[styles.date, { color: colors.textSecondary }]}>{job?.createdAt ? new Date(job.createdAt).toLocaleDateString() : ''}</Text>
            </View>
            <Text style={styles.price}>+ ₨ {job.price}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 16, textAlign: 'center' },
  hero: { padding: 24, borderRadius: 16, alignItems: 'center', marginBottom: 24, elevation: 4, shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  iconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  heroLabel: { color: '#E6F4FE', fontSize: 16, marginBottom: 4 },
  heroAmount: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  header: { fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  card: { padding: 16, borderRadius: 12, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 1, shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  serviceType: { fontSize: 16, fontWeight: 'bold' },
  date: { fontSize: 13, marginTop: 4 },
  price: { fontSize: 16, fontWeight: 'bold', color: '#2E7D32' },
  chartSection: { marginBottom: 16 },
  chartHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  chartCard: { padding: 16, borderRadius: 16, alignItems: 'center', elevation: 2, shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 4 } }
});
