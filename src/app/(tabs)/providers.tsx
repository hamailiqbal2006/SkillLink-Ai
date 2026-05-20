import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useMarketplaceStore } from '../../store/marketplaceStore';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { MessageSquare, Users, Star, MapPin, Sparkles, CheckCircle2, ShieldCheck, AlertTriangle } from 'lucide-react-native';

const CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'ac', label: 'AC Repair' },
  { id: 'plumber', label: 'Plumbing' },
  { id: 'electrician', label: 'Electrical' },
  { id: 'mechanic', label: 'Mechanic' },
  { id: 'carpenter', label: 'Carpenter' },
  { id: 'beautician', label: 'Beautician' },
  { id: 'driver', label: 'Driver' }
];

export default function ProvidersScreen() {
  const { providers } = useMarketplaceStore();
  const { createSession } = useChatStore();
  const { user } = useAuthStore();
  const router = useRouter();
  
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredProviders = selectedCategory === 'all' 
    ? providers 
    : providers.filter(p => p.serviceCategory === selectedCategory);

  const getProviderScore = (p: any) => {
    let score = 0;
    score += p.availability ? 40 : 0;
    score += p.rating * 10;
    score += (p.reliabilityScore || 90) * 0.4;
    score -= p.distance * 2;
    score -= (p.cancellationRate || 0.05) * 100;
    return Math.round(Math.min(99, Math.max(45, score)));
  };

  // Sort providers by matching score descending
  const rankedProviders = [...filteredProviders].sort((a, b) => getProviderScore(b) - getProviderScore(a));

  const handleChat = (providerId: string, providerName: string) => {
    if (!user) return;
    const sessionId = createSession(user.id, providerId, providerName);
    router.push(`/(chat)/${sessionId}`);
  };

  const getRankIconAndLabel = (index: number, score: number) => {
    if (index === 0) return { label: `#1 Best Match (${score}%)`, style: styles.rankBest, isTop: true };
    if (index === 1) return { label: `#2 Match (${score}%)`, style: styles.rankGreat, isTop: true };
    if (index === 2) return { label: `#3 Match (${score}%)`, style: styles.rankGood, isTop: true };
    return { label: `Match (${score}%)`, style: styles.rankStandard, isTop: false };
  };

  return (
    <View style={styles.container}>
      {/* Category Horizontal Filter List */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <TouchableOpacity 
                key={cat.id} 
                style={[styles.filterTab, isActive && styles.filterTabActive]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <Users color="#208AEF" size={24} />
          <Text style={styles.headerTitle}>
            {selectedCategory === 'all' ? 'All Providers' : `${CATEGORIES.find(c => c.id === selectedCategory)?.label} Providers`} ({rankedProviders.length})
          </Text>
        </View>

        {rankedProviders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No service providers available in this category currently.</Text>
          </View>
        ) : (
          rankedProviders.map((provider, index) => {
            const score = getProviderScore(provider);
            const rank = getRankIconAndLabel(index, score);
            
            return (
              <View key={provider.id} style={styles.card}>
                {/* Ranking Tag */}
                <View style={[styles.rankTag, rank.style]}>
                  <Sparkles color="#fff" size={12} style={{ marginRight: 4 }} />
                  <Text style={styles.rankTagText}>{rank.label}</Text>
                </View>

                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.providerName}>{provider.name}</Text>
                    <Text style={styles.categoryLabel}>{provider.serviceCategory.toUpperCase()}</Text>
                  </View>
                  <View style={styles.ratingBox}>
                    <Star color="#F57C00" fill="#F57C00" size={16} />
                    <Text style={styles.ratingText}>{provider.rating.toFixed(1)}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.detailsGrid}>
                  <View style={styles.detailRow}>
                    <MapPin color="#68778d" size={16} />
                    <Text style={styles.detailText}>{provider.distance} km ({provider.location})</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <CheckCircle2 color={provider.availability ? '#2E7D32' : '#C62828'} size={16} />
                    <Text style={[styles.detailText, { fontWeight: '600' }, provider.availability ? styles.avail : styles.busy]}>
                      {provider.availability ? 'Available Now' : 'Busy'}
                    </Text>
                  </View>
                  
                  {/* Matching System Parameters Display */}
                  <View style={styles.metricsRow}>
                    <View style={styles.metricItem}>
                      <ShieldCheck color="#2E7D32" size={16} style={{ marginRight: 4 }} />
                      <Text style={styles.metricText}>Reliability: {provider.reliabilityScore}%</Text>
                    </View>
                    <View style={styles.metricItem}>
                      <AlertTriangle color="#C62828" size={16} style={{ marginRight: 4 }} />
                      <Text style={styles.metricText}>Cancel Rate: {Math.round(provider.cancellationRate * 100)}%</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.pricingSection}>
                  <Text style={styles.priceLabel}>Base Price Estimate</Text>
                  <Text style={styles.priceValue}>₨ {provider.priceEstimate}</Text>
                </View>

                <TouchableOpacity 
                  style={[styles.chatBtn, !provider.availability && styles.chatBtnDisabled]} 
                  onPress={() => handleChat(provider.id, provider.name)}
                  disabled={!provider.availability}
                >
                  <MessageSquare color="#fff" size={18} style={{ marginRight: 8 }} />
                  <Text style={styles.chatBtnTxt}>Chat & Negotiate Rate</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  filterContainer: { backgroundColor: '#fff', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 4, elevation: 1 },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  filterTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0' },
  filterTabActive: { backgroundColor: '#eef6ff', borderColor: '#208AEF', borderWidth: 1.5 },
  filterText: { fontSize: 13, color: '#68778d', fontWeight: '600' },
  filterTextActive: { color: '#208AEF', fontWeight: '700' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a1f2c' },
  emptyContainer: { padding: 40, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: '#68778d', fontSize: 15, textAlign: 'center', lineHeight: 22 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 2, borderWidth: 1, borderColor: '#e2e8f0', paddingTop: 34, position: 'relative' },
  rankTag: { position: 'absolute', top: 0, left: 16, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center' },
  rankBest: { backgroundColor: '#FFD700' }, // Gold
  rankGreat: { backgroundColor: '#C0C0C0' }, // Silver
  rankGood: { backgroundColor: '#CD7F32' }, // Bronze
  rankStandard: { backgroundColor: '#708090' }, // Slate
  rankTagText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  providerName: { fontSize: 18, fontWeight: 'bold', color: '#1a1f2c' },
  categoryLabel: { fontSize: 11, fontWeight: 'bold', color: '#208AEF', marginTop: 2, letterSpacing: 0.5 },
  ratingBox: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#fff3e0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  ratingText: { fontSize: 14, fontWeight: 'bold', color: '#e65100' },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 14 },
  detailsGrid: { gap: 8, marginBottom: 14 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailText: { fontSize: 14, color: '#4a5568' },
  avail: { color: '#2E7D32' },
  busy: { color: '#C62828' },
  metricsRow: { flexDirection: 'row', gap: 14, marginTop: 4, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8 },
  metricItem: { flexDirection: 'row', alignItems: 'center' },
  metricText: { fontSize: 12, color: '#4a5568', fontWeight: '500' },
  pricingSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', padding: 12, borderRadius: 10, marginBottom: 16 },
  priceLabel: { fontSize: 13, color: '#68778d', fontWeight: '500' },
  priceValue: { fontSize: 18, fontWeight: 'bold', color: '#2e7d32' },
  chatBtn: { flexDirection: 'row', backgroundColor: '#208AEF', paddingVertical: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  chatBtnDisabled: { backgroundColor: '#ccc' },
  chatBtnTxt: { color: '#fff', fontWeight: 'bold', fontSize: 15 }
});
