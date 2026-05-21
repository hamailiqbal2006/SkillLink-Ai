import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useMarketplaceStore } from '../../store/marketplaceStore';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { MessageSquare, Users, Star, MapPin, Sparkles, CheckCircle2, ShieldCheck, AlertTriangle, BadgeCheck, Search } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import { TextInput } from 'react-native';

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
  const { providers: mockMarketplaceProviders } = useMarketplaceStore();
  const { createSession } = useChatStore();
  const { user, usersDb } = useAuthStore();
  const router = useRouter();
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Merge registered providers from AuthStore with mock ones
  const registeredProviders = Object.values(usersDb)
    .filter(u => u.role === 'provider' && u.id !== user?.id)
    .map(u => ({
      id: u.id,
      name: u.name,
      serviceCategory: u.jobTitle?.toLowerCase().includes('ac') ? 'ac' :
                       u.jobTitle?.toLowerCase().includes('plumber') ? 'plumber' :
                       u.jobTitle?.toLowerCase().includes('electrician') ? 'electrician' :
                       u.jobTitle?.toLowerCase().includes('mechanic') ? 'mechanic' :
                       u.jobTitle?.toLowerCase().includes('carpenter') ? 'carpenter' :
                       u.jobTitle?.toLowerCase().includes('beautician') ? 'beautician' :
                       u.jobTitle?.toLowerCase().includes('driver') ? 'driver' : 'other',
      rating: 5.0,
      distance: u.gpsLat && user?.gpsLat ? 
        // Simple mock distance if GPS is available, otherwise 2.5
        parseFloat((Math.sqrt(Math.pow(u.gpsLat - user.gpsLat, 2) + Math.pow(u.gpsLng! - user.gpsLng!, 2)) * 111).toFixed(1)) : 2.5,
      priceEstimate: u.estimatedPrice || 1000,
      availability: true,
      lat: u.gpsLat || u.lat,
      lng: u.gpsLng || u.lng,
      jobTitle: u.jobTitle,
      location: u.location,
      reliabilityScore: 95,
      cancellationRate: 0.0,
      cnicVerified: u.cnicVerified,
      phone: u.whatsapp,
    }));

  const allProviders = [...registeredProviders, ...mockMarketplaceProviders.filter(m => !registeredProviders.some(r => r.id === m.id))];

  const filteredProviders = allProviders.filter(p => {
    const matchesCat = selectedCategory === 'all' || p.serviceCategory === selectedCategory;
    const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (p.jobTitle && p.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={[styles.searchInputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
          <Search color={colors.textSecondary} size={20} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder={t('tabs.providers') + "..."}
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Category Horizontal Filter List */}
      <View style={[styles.filterContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <TouchableOpacity 
                key={cat.id} 
                style={[
                  styles.filterTab, 
                  { backgroundColor: colors.background, borderColor: colors.border },
                  isActive && [styles.filterTabActive, { backgroundColor: colors.primary + '15', borderColor: colors.primary }]
                ]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[styles.filterText, { color: colors.textSecondary }, isActive && [styles.filterTextActive, { color: colors.primary }]]}>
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
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No service providers found.</Text>
          </View>
        ) : (
          rankedProviders.map((provider, index) => {
            const score = getProviderScore(provider);
            const rank = getRankIconAndLabel(index, score);
            
            return (
              <View key={provider.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {/* Ranking Tag */}
                <View style={[styles.rankTag, rank.style]}>
                  <Sparkles color="#fff" size={12} style={{ marginRight: 4 }} />
                  <Text style={styles.rankTagText}>{rank.label}</Text>
                </View>

                <View style={[styles.cardHeader, { marginBottom: 6 }]}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                      <Text style={[styles.providerName, { color: colors.text }]}>{provider.name}</Text>
                      {provider.cnicVerified && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8F5E9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 }}>
                          <BadgeCheck color="#2E7D32" size={12} style={{ marginRight: 2 }} />
                          <Text style={{ color: '#2E7D32', fontSize: 10, fontWeight: 'bold' }}>Verified</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.jobTitleText, { color: colors.primary }]}>{provider.jobTitle || provider.serviceCategory.toUpperCase()}</Text>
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

                <View style={[styles.pricingSection, { backgroundColor: colors.background }]}>
                  <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Estimated Price</Text>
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
  searchContainer: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, borderBottomWidth: 1 },
  searchInputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 12 },
  searchInput: { flex: 1, paddingVertical: 10, marginLeft: 8, fontSize: 15 },
  filterContainer: { paddingVertical: 12, borderBottomWidth: 1, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 4, elevation: 1 },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  filterTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterTabActive: { borderWidth: 1.5 },
  filterText: { fontSize: 13, fontWeight: '600' },
  filterTextActive: { fontWeight: '700' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  emptyContainer: { padding: 40, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  card: { borderRadius: 16, padding: 18, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 2, borderWidth: 1, borderColor: '#e2e8f0', paddingTop: 34, position: 'relative' },
  rankTag: { position: 'absolute', top: 0, left: 16, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center' },
  rankBest: { backgroundColor: '#FFD700' }, // Gold
  rankGreat: { backgroundColor: '#C0C0C0' }, // Silver
  rankGood: { backgroundColor: '#CD7F32' }, // Bronze
  rankStandard: { backgroundColor: '#708090' }, // Slate
  rankTagText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  providerName: { fontSize: 18, fontWeight: 'bold' },
  jobTitleText: { fontSize: 13, fontWeight: 'bold', marginTop: 4, letterSpacing: 0.3 },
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
