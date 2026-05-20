import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useMarketplaceStore } from '../store/marketplaceStore';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Info, CheckCircle, AlertTriangle, X } from 'lucide-react-native';

export default function RootLayout() {
  const { isAuthenticated, user } = useAuthStore();
  const { toast, hideToast } = useMarketplaceStore();
  const segments = useSegments();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIsReady(true), 150);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    
    const inAuthGroup = segments[0] === '(auth)';
    
    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      if (user?.role === 'provider') {
        router.replace('/(provider-dashboard)/jobs');
      } else {
        router.replace('/(tabs)');
      }
    }
  }, [isAuthenticated, user, segments, isReady]);

  // Toast automatic dismiss timer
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
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#208AEF" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(provider-dashboard)" options={{ headerShown: false }} />
        <Stack.Screen name="(chat)" options={{ headerShown: false, presentation: 'modal' }} />
      </Stack>

      {/* Global Premium Floating Toast Notifications */}
      {toast.visible && (
        <View style={styles.toastContainer}>
          <View style={[styles.toastCard, styles[toast.type] || styles.info]}>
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

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    bottom: 50,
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
  success: {
    backgroundColor: '#2E7D32',
  },
  error: {
    backgroundColor: '#C62828',
  },
  info: {
    backgroundColor: '#1976D2',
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
