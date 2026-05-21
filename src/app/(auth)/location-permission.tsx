import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useAuthStore } from '../../store/authStore';
import { useAppTheme } from '../../context/ThemeContext';
import { MapPin, Navigation } from 'lucide-react-native';

export default function LocationPermissionScreen() {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { user, usersDb } = useAuthStore();
  const router = useRouter();
  const { colors } = useAppTheme();

  const handleRequestLocation = async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      // 1. Request Permission Safely
      let { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied. It is required to use SkillLink Ai. Please enable it in your settings.');
        setLoading(false);
        return;
      }

      // 2. Delay slightly to allow Android native location providers to initialize after permission grant
      await new Promise(resolve => setTimeout(resolve, 800));

      // 3. Fetch Location Safely (try last known first to prevent native timeout crashes)
      let location = await Location.getLastKnownPositionAsync({});
      if (!location) {
        location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      }
      
      // 4. Validate Coordinates
      if (!location || !location.coords || typeof location.coords.latitude !== 'number' || typeof location.coords.longitude !== 'number') {
        throw new Error('Received invalid location coordinates.');
      }

      // 5. Update state safely using the global store action
      useAuthStore.getState().updateLocation(location.coords.latitude, location.coords.longitude);
      
      // Note: We don't call setLoading(false) here because _layout.tsx will instantly redirect 
      // us upon seeing user.gpsLat updated, preventing a state-update-on-unmounted-component warning/crash.
      
    } catch (e: any) {
      console.error("[LOCATION CRASH PREVENTED] Error fetching live location:", e);
      setErrorMsg('Unable to fetch location. Please try again.');
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
          <MapPin color={colors.primary} size={48} />
        </View>
        
        <Text style={[styles.title, { color: colors.text }]}>Live Location Required</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          SkillLink AI needs your live GPS location to match you with nearby services and professionals.
        </Text>

        {errorMsg ? (
          <Text style={[styles.error, { color: colors.error }]}>{errorMsg}</Text>
        ) : null}

        <TouchableOpacity 
          style={[styles.button, { backgroundColor: colors.primary }]} 
          onPress={handleRequestLocation}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Navigation color="#fff" size={20} style={{ marginRight: 8 }} />
              <Text style={styles.buttonText}>Allow Location Access</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  card: { borderRadius: 24, padding: 32, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, elevation: 6 },
  iconContainer: { width: 96, height: 96, borderRadius: 48, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  subtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  error: { fontSize: 14, marginBottom: 16, textAlign: 'center' },
  button: { flexDirection: 'row', paddingVertical: 16, paddingHorizontal: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', width: '100%' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
