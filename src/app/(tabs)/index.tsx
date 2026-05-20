import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useAgentStore } from '../../store/agentStore';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { MessageSquare, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react-native';

export default function HomeScreen() {
  const [input, setInput] = useState('');
  const { response, loading, error, processRequest, reset } = useAgentStore();
  const { createSession } = useChatStore();
  const { user } = useAuthStore();
  const router = useRouter();

  const handleProcess = async () => {
    if (!input.trim()) return;
    await processRequest(input);
  };

  const handleChat = (providerId: string, providerName: string) => {
    if (!user) return;
    const sessionId = createSession(user.id, providerId, providerName);
    router.push(`/(chat)/${sessionId}`);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Banner */}
        <View style={styles.heroBanner}>
          <Sparkles color="#FFE082" size={24} style={{ marginRight: 8 }} />
          <Text style={styles.heroText}>What service do you need today?</Text>
        </View>

        <Text style={styles.label}>Describe your issue in natural language</Text>
        <Text style={styles.helperText}>Example: "AC kharab hai aur cooling nahi kar raha" or "electrician for switch board repair"</Text>
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            multiline
            numberOfLines={4}
            placeholder="e.g. Electrician chahiye fan repair ke liye, tap leak ho raha hai"
            placeholderTextColor="#999"
            value={input}
            onChangeText={setInput}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity 
          style={[styles.button, !input.trim() && styles.buttonDisabled]} 
          onPress={handleProcess}
          disabled={!input.trim() || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Find Verified Providers</Text>
          )}
        </TouchableOpacity>

        {error && (
          <View style={styles.errorBox}>
            <AlertCircle color="#d32f2f" size={20} style={{ marginRight: 8 }} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* NLP Results */}
        {response && (
          <View style={styles.resultsContainer}>
            {response.needsClarification ? (
              <View style={styles.clarificationBox}>
                <AlertCircle color="#b78103" size={20} style={{ marginRight: 8 }} />
                <Text style={styles.clarificationText}>{response.clarificationMessage}</Text>
              </View>
            ) : (
              <View>
                <View style={styles.resultsHeaderRow}>
                  <Text style={styles.resultHeader}>Top Matches for "{response.intent.serviceType?.toUpperCase()}"</Text>
                  <TouchableOpacity onPress={reset} style={styles.clearBtn}>
                    <Text style={styles.clearBtnTxt}>Clear</Text>
                  </TouchableOpacity>
                </View>
                
                {response.rankedProviders.map((match, idx) => (
                  <View key={match.provider.id} style={[styles.providerCard, idx === 0 && styles.recommendedCard]}>
                    {idx === 0 && (
                      <View style={styles.recommendedBadge}>
                        <ShieldCheck color="#fff" size={12} style={{ marginRight: 4 }} />
                        <Text style={styles.recommendedBadgeTxt}>AI Match Recommendation</Text>
                      </View>
                    )}
                    
                    <View style={styles.cardHeader}>
                      <Text style={styles.providerName}>{match.provider.name}</Text>
                      <Text style={styles.rating}>⭐ {match.provider.rating.toFixed(1)}</Text>
                    </View>
                    
                    <View style={styles.metricsRow}>
                      <Text style={styles.metricItem}>📍 {match.provider.distance} km away</Text>
                      <Text style={[styles.metricItem, match.provider.availability ? styles.avail : styles.busy]}>
                        ● {match.provider.availability ? 'Available Now' : 'Busy'}
                      </Text>
                    </View>
                    
                    <Text style={styles.explanation}>{match.explanation}</Text>
                    <Text style={styles.price}>Estimated Price: <Text style={styles.priceHighlight}>₨ {match.priceEstimate}</Text></Text>
                    
                    <TouchableOpacity 
                      style={[styles.chatBtn, !match.provider.availability && styles.chatBtnDisabled]} 
                      onPress={() => handleChat(match.provider.id, match.provider.name)}
                      disabled={!match.provider.availability}
                    >
                      <MessageSquare color="#fff" size={18} style={{ marginRight: 8 }} />
                      <Text style={styles.chatBtnTxt}>Chat & Negotiate Rate</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  heroBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#208AEF', padding: 16, borderRadius: 16, marginBottom: 20 },
  heroText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  label: { fontSize: 16, fontWeight: '700', color: '#1a1f2c', marginBottom: 4 },
  helperText: { fontSize: 12, color: '#68778d', marginBottom: 12, lineHeight: 16 },
  inputContainer: { backgroundColor: '#fff', borderRadius: 16, borderColor: '#e2e8f0', borderWidth: 1, padding: 14, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 8, elevation: 1 },
  input: { height: 100, fontSize: 15, color: '#1a1f2c', lineHeight: 22 },
  button: { backgroundColor: '#208AEF', paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginTop: 16, shadowColor: '#208AEF', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  buttonDisabled: { backgroundColor: '#a5d1f9', shadowOpacity: 0, elevation: 0 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  errorBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff2f2', padding: 12, borderRadius: 12, marginTop: 16, borderWidth: 1, borderColor: '#ffd1d1' },
  errorText: { color: '#d32f2f', fontSize: 14, fontWeight: '500' },
  resultsContainer: { marginTop: 24 },
  clarificationBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fffbe6', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#ffe58f' },
  clarificationText: { color: '#b78103', fontSize: 14, fontWeight: '500', flex: 1, lineHeight: 20 },
  resultsHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  resultHeader: { fontSize: 18, fontWeight: 'bold', color: '#1a1f2c' },
  clearBtn: { padding: 4 },
  clearBtnTxt: { color: '#208AEF', fontWeight: '700', fontSize: 14 },
  providerCard: { backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 2, borderWidth: 1, borderColor: '#e2e8f0' },
  recommendedCard: { borderColor: '#4CAF50', borderWidth: 2 },
  recommendedBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: '#4CAF50', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginBottom: 12 },
  recommendedBadgeTxt: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  providerName: { fontSize: 18, fontWeight: 'bold', color: '#1a1f2c' },
  rating: { fontSize: 15, fontWeight: '700', color: '#F57C00' },
  metricsRow: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  metricItem: { fontSize: 13, color: '#68778d', fontWeight: '500' },
  avail: { color: '#2E7D32' },
  busy: { color: '#C62828' },
  explanation: { fontSize: 14, color: '#4a5568', lineHeight: 20, marginBottom: 12 },
  price: { fontSize: 15, color: '#4a5568', fontWeight: '500', marginBottom: 16 },
  priceHighlight: { color: '#2E7D32', fontWeight: 'bold', fontSize: 17 },
  chatBtn: { flexDirection: 'row', backgroundColor: '#208AEF', paddingVertical: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  chatBtnDisabled: { backgroundColor: '#ccc' },
  chatBtnTxt: { color: '#fff', fontWeight: 'bold', fontSize: 15 }
});
