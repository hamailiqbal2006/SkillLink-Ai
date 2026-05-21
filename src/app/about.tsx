import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../context/ThemeContext';
import { ChevronLeft, Info, Mail, Globe, Users, Target, Rocket } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AboutScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft color={colors.text} size={28} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>About App</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}>
        
        {/* App Logo & Version */}
        <View style={styles.heroSection}>
          <View style={[styles.logoPlaceholder, { backgroundColor: colors.primary }]}>
            <Text style={styles.logoText}>SA</Text>
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>SkillLink AI</Text>
          <Text style={[styles.appVersion, { color: colors.textSecondary }]}>Version 1.0.0</Text>
        </View>

        {/* Description Section */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.descriptionText, { color: colors.text }]}>
            SkillLink AI bridges the gap between talent and demand. Our purpose is to connect skilled service providers with customers in need of immediate, reliable assistance. We ensure customers get fast, high-quality help while enabling workers to expand their reach, manage their jobs efficiently, and secure steady earnings.
          </Text>
        </View>

        {/* Mission & Vision */}
        <View style={styles.sectionHeader}>
          <Target color={colors.primary} size={20} />
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>Our Mission</Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, marginBottom: 16 }]}>
          <View style={styles.rowItem}>
            <Rocket color={colors.textSecondary} size={20} style={styles.iconSpaced} />
            <Text style={[styles.rowText, { color: colors.text }]}>
              To empower local communities by providing a seamless, reliable platform that connects skilled service professionals with customers seamlessly.
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Globe color={colors.primary} size={20} />
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>Our Vision</Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.rowItem}>
            <Globe color={colors.textSecondary} size={20} style={styles.iconSpaced} />
            <Text style={[styles.rowText, { color: colors.text }]}>
              To become the leading digital marketplace for local services, fostering economic growth and trust through technology-driven connections.
            </Text>
          </View>
        </View>

        {/* Team Section */}
        <View style={styles.sectionHeader}>
          <Users color={colors.primary} size={20} />
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>Built By Team of 3</Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.teamRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.teamName, { color: colors.text }]}>Fahad Ali</Text>
          </View>
          <View style={[styles.teamRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.teamName, { color: colors.text }]}>Meer Hamza</Text>
          </View>
          <View style={[styles.teamRow, { borderBottomWidth: 0 }]}>
            <Text style={[styles.teamName, { color: colors.text }]}>Hamail Iqbal</Text>
          </View>
        </View>

        {/* Contact & Support */}
        <View style={styles.sectionHeader}>
          <Info color={colors.primary} size={20} />
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>Contact & Support</Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity style={[styles.actionRow, { borderBottomColor: colors.border }]}>
            <Mail color={colors.textSecondary} size={20} style={styles.iconSpaced} />
            <Text style={[styles.actionText, { color: colors.text }]}>support@skilllinkai.com</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionRow}>
            <Globe color={colors.textSecondary} size={20} style={styles.iconSpaced} />
            <Text style={[styles.actionText, { color: colors.text }]}>www.skilllinkai.com</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, elevation: 2, shadowOpacity: 0.05, shadowRadius: 3, shadowOffset: { width: 0, height: 2 } },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 20 },
  heroSection: { alignItems: 'center', marginVertical: 32 },
  logoPlaceholder: { width: 80, height: 80, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 16, elevation: 4, shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  logoText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  appName: { fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  appVersion: { fontSize: 14, fontWeight: '500' },
  card: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  descriptionText: { fontSize: 15, lineHeight: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, marginLeft: 4 },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 0.5, marginLeft: 8 },
  rowItem: { flexDirection: 'row', alignItems: 'flex-start' },
  iconSpaced: { marginRight: 12, marginTop: 2 },
  rowText: { flex: 1, fontSize: 15, lineHeight: 22 },
  teamRow: { paddingVertical: 12, borderBottomWidth: 1 },
  teamName: { fontSize: 16, fontWeight: '600' },
  actionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1 },
  actionText: { fontSize: 15, fontWeight: '500' }
});
