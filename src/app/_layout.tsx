import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useMarketplaceStore } from '../store/marketplaceStore';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, StatusBar } from 'react-native';
import { Info, CheckCircle, AlertTriangle, X } from 'lucide-react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemeProvider, useAppTheme } from '../context/ThemeContext';

function RootApp() {
  const { isAuthenticated, user } = useAuthStore();
  const { toast, hideToast } = useMarketplaceStore();
  const segments = useSegments();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const t = setTimeout(() => setIsReady(true), 150);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    
    // Add small delay to prevent navigation state conflicts in Expo Router
    const timer = setTimeout(() => {
      const inAuthGroup = segments[0] === '(auth)';
      if (!isAuthenticated && !inAuthGroup) {
        router.replace('/(auth)/login');
      } else if (isAuthenticated) {
        if (!user?.gpsLat && segments[1] !== 'location-permission') {
          router.replace('/(auth)/location-permission');
        } else if (user?.gpsLat && inAuthGroup) {
          if (user?.role === 'provider') {
            router.replace('/(provider-dashboard)/jobs');
          } else {
            router.replace('/(tabs)');
          }
        }
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isAuthenticated, user, segments, isReady]);

  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => {
        hideToast();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast.visible]);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(provider-dashboard)" options={{ headerShown: false }} />
        <Stack.Screen name="(chat)" options={{ headerShown: false, presentation: 'modal' }} />
      </Stack>

      {toast.visible && (
        <View style={[styles.toastContainer, { bottom: insets.bottom + 20 }]}>
          <View style={[
            styles.toastCard, 
            toast.type === 'success' ? { backgroundColor: colors.success } :
            toast.type === 'error' ? { backgroundColor: colors.error } :
            { backgroundColor: colors.primary }
          ]}>
            {toast.type === 'success' && <CheckCircle color="#fff" size={20} />}
            {toast.type === 'error' && <AlertTriangle color="#fff" size={20} />}
            {toast.type === 'info' && <Info color="#fff" size={20} />}
            
            <Text style={styles.toastText}>{toast.message}</Text>
            
            <TouchableOpacity onPress={hideToast} style={styles.toastClose} activeOpacity={0.7}>
              <X color="#fff" size={16} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 9999,
    alignItems: 'center',
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    width: '100%',
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 10,
    flex: 1,
    lineHeight: 18,
  },
  toastClose: {
    padding: 2,
    marginLeft: 8,
  }
});
