import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, Platform, Animated, Easing } from 'react-native';
import { MapPin, Navigation } from 'lucide-react-native';

// Try to dynamically require react-native-maps to avoid crashes on web or Expo Go
let MapView: any = null;
let Marker: any = null;
let Polyline: any = null;
let PROVIDER_DEFAULT: any = null;
let isMapAvailable = false;

try {
  const Maps = require('react-native-maps');
  MapView = Maps.default || Maps.MapView;
  Marker = Maps.Marker;
  Polyline = Maps.Polyline;
  PROVIDER_DEFAULT = Maps.PROVIDER_DEFAULT;
  isMapAvailable = !!MapView;
} catch (e) {
  // Gracefully caught, will use custom simulated map
  isMapAvailable = false;
}

interface LiveTrackingMapProps {
  customerLocation: { lat: number; lng: number };
  providerLocation: { lat: number; lng: number };
  providerName: string;
}

// Calculate direction (bearing) in degrees from provider to customer
const calculateBearing = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const lat1Rad = (lat1 * Math.PI) / 180;
  const lat2Rad = (lat2 * Math.PI) / 180;

  const y = Math.sin(dLon) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);

  const brng = (Math.atan2(y, x) * 180) / Math.PI;
  return (brng + 360) % 360;
};

export default function LiveTrackingMap({
  customerLocation,
  providerLocation,
  providerName,
}: LiveTrackingMapProps) {
  const mapRef = useRef<any>(null);

  // Bearing direction rotation
  const rotation = calculateBearing(
    providerLocation.lat,
    providerLocation.lng,
    customerLocation.lat,
    customerLocation.lng
  );

  // Normalize coordinates into absolute percentage values for the 2D bounding viewport
  const latMin = Math.min(customerLocation.lat, providerLocation.lat);
  const latMax = Math.max(customerLocation.lat, providerLocation.lat);
  const lngMin = Math.min(customerLocation.lng, providerLocation.lng);
  const lngMax = Math.max(customerLocation.lng, providerLocation.lng);

  const latRange = Math.max(latMax - latMin, 0.0001);
  const lngRange = Math.max(lngMax - lngMin, 0.0001);

  // Pad the bounding box slightly
  const marginLat = latRange * 0.4;
  const marginLng = lngRange * 0.4;

  const bounds = {
    latMin: latMin - marginLat,
    latMax: latMax + marginLat,
    lngMin: lngMin - marginLng,
    lngMax: lngMax + marginLng,
  };

  const getRelativeX = (lng: number) => {
    return ((lng - bounds.lngMin) / (bounds.lngMax - bounds.lngMin)) * 100;
  };

  const getRelativeY = (lat: number) => {
    // 0 is top, 100 is bottom
    return (1 - (lat - bounds.latMin) / (bounds.latMax - bounds.latMin)) * 100;
  };

  const custX = getRelativeX(customerLocation.lng);
  const custY = getRelativeY(customerLocation.lat);
  const provX = getRelativeX(providerLocation.lng);
  const provY = getRelativeY(providerLocation.lat);

  // React Native Animated values for fallback map animation
  const animProvX = useRef(new Animated.Value(provX)).current;
  const animProvY = useRef(new Animated.Value(provY)).current;
  const animPulse = useRef(new Animated.Value(0.5)).current;

  // Track provider marker rotation locally as an animated interpolation target if needed
  useEffect(() => {
    Animated.parallel([
      Animated.timing(animProvX, {
        toValue: provX,
        duration: 2200,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
      Animated.timing(animProvY, {
        toValue: provY,
        duration: 2200,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    ]).start();
  }, [provX, provY]);

  // Pulse animation for the customer's marker
  useEffect(() => {
    const pulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(animPulse, {
          toValue: 2.2,
          duration: 1800,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(animPulse, {
          toValue: 0.5,
          duration: 0,
          useNativeDriver: false,
        }),
      ])
    );
    pulseAnim.start();
    return () => pulseAnim.stop();
  }, []);

  // Standard bounding region for native react-native-maps
  const region = {
    latitude: (latMin + latMax) / 2,
    longitude: (lngMin + lngMax) / 2,
    latitudeDelta: Math.max(latRange * 1.6, 0.008),
    longitudeDelta: Math.max(lngRange * 1.6, 0.008),
  };

  useEffect(() => {
    if (isMapAvailable && mapRef.current) {
      try {
        mapRef.current.animateToRegion(region, 1200);
      } catch (err) {
        // Safe check in case native animation throws
      }
    }
  }, [providerLocation.lat, providerLocation.lng]);

  // RENDER NATIVE MAP IF SUPPORTED & STABLE
  if (isMapAvailable && MapView && Marker && Polyline) {
    return (
      <View style={styles.container}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_DEFAULT}
          initialRegion={region}
          showsUserLocation={false}
          showsMyLocationButton={false}
          showsCompass={false}
          scrollEnabled={true}
          zoomEnabled={true}
          pitchEnabled={true}
          rotateEnabled={true}
        >
          {/* Route path line */}
          <Polyline
            coordinates={[
              { latitude: providerLocation.lat, longitude: providerLocation.lng },
              { latitude: customerLocation.lat, longitude: customerLocation.lng },
            ]}
            strokeWidth={4}
            strokeColor="#208AEF"
            lineDashPattern={[6, 6]}
          />

          {/* Customer Destination Marker */}
          <Marker
            coordinate={{
              latitude: customerLocation.lat,
              longitude: customerLocation.lng,
            }}
            title="Your Location"
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.customerMarkerBg}>
              <View style={styles.customerMarkerInner}>
                <MapPin color="#fff" size={14} fill="#fff" />
              </View>
            </View>
          </Marker>

          {/* Live Tracking Provider Marker */}
          <Marker
            coordinate={{
              latitude: providerLocation.lat,
              longitude: providerLocation.lng,
            }}
            title={`${providerName} (On the Way)`}
            anchor={{ x: 0.5, y: 0.5 }}
            rotation={rotation}
          >
            <View style={styles.providerMarkerBg}>
              <Navigation color="#fff" fill="#fff" size={16} />
            </View>
          </Marker>
        </MapView>
      </View>
    );
  }

  // RENDER PURE ANIMATED FALLBACK UI (For Expo Go without prebuilds, Web, or native load failures)
  return (
    <View style={styles.container}>
      <View style={styles.simulatedMapGrid}>
        {/* Draw a stylized background grid */}
        <View style={[styles.gridLineH, { top: '25%' }]} />
        <View style={[styles.gridLineH, { top: '50%' }]} />
        <View style={[styles.gridLineH, { top: '75%' }]} />
        <View style={[styles.gridLineV, { left: '25%' }]} />
        <View style={[styles.gridLineV, { left: '50%' }]} />
        <View style={[styles.gridLineV, { left: '75%' }]} />

        {/* Diagonal stylized avenues */}
        <View style={styles.diagonalStreet1} />
        <View style={styles.diagonalStreet2} />

        {/* Path route line */}
        <View
          style={[
            styles.pathLineSimulated,
            {
              left: `${Math.min(provX, custX)}%`,
              top: `${Math.min(provY, custY)}%`,
              width: `${Math.max(2, Math.abs(provX - custX))}%`,
              height: `${Math.max(2, Math.abs(provY - custY))}%`,
            },
          ]}
        />
      </View>

      {/* Customer Marker with Pulse Ring */}
      <View style={[styles.markerWrapper, { left: `${custX}%`, top: `${custY}%` }]}>
        <View style={styles.pulseContainer}>
          {/* Animated pulse ring */}
          <Animated.View
            style={[
              styles.pulseRing,
              {
                transform: [{ scale: animPulse }],
                opacity: animPulse.interpolate({
                  inputRange: [0.5, 1.5, 2.2],
                  outputRange: [0.7, 0.4, 0],
                }),
              },
            ]}
          />
          <View style={styles.customerMarkerBgFallback}>
            <View style={styles.customerMarkerInnerFallback}>
              <MapPin color="#fff" size={12} fill="#fff" />
            </View>
          </View>
        </View>
      </View>

      {/* Provider Marker with Smooth Glide & Directional Bearing Rotation */}
      <Animated.View
        style={[
          styles.markerWrapper,
          {
            left: animProvX.interpolate({
              inputRange: [0, 100],
              outputRange: ['0%', '100%'],
            }),
            top: animProvY.interpolate({
              inputRange: [0, 100],
              outputRange: ['0%', '100%'],
            }),
            transform: [
              { translateX: -17 },
              { translateY: -17 },
              { rotate: `${rotation}deg` },
            ],
          },
        ]}
      >
        <View style={styles.providerMarkerBg}>
          <Navigation color="#fff" fill="#fff" size={16} />
        </View>
      </Animated.View>

      <Text style={styles.mapLabelTop}>Live Simulation Map View (Fallback)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 220,
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  simulatedMapGrid: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fafbfc',
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#e2e8f0',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#e2e8f0',
  },
  diagonalStreet1: {
    position: 'absolute',
    top: -50,
    bottom: -50,
    left: '45%',
    width: 25,
    backgroundColor: '#eef2f6',
    transform: [{ rotate: '35deg' }],
  },
  diagonalStreet2: {
    position: 'absolute',
    top: -50,
    bottom: -50,
    left: '20%',
    width: 15,
    backgroundColor: '#eef2f6',
    transform: [{ rotate: '-45deg' }],
  },
  pathLineSimulated: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: '#208AEF',
    borderStyle: 'dashed',
    borderRadius: 1,
    opacity: 0.8,
  },
  markerWrapper: {
    position: 'absolute',
    zIndex: 10,
  },
  pulseContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ translateX: -11 }, { translateY: -11 }],
  },
  pulseRing: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.4)',
  },
  customerMarkerBg: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  customerMarkerInner: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  customerMarkerBgFallback: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  customerMarkerInnerFallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  providerMarkerBg: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#208AEF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  mapLabelTop: {
    position: 'absolute',
    top: 10,
    left: 12,
    fontSize: 10,
    fontWeight: 'bold',
    color: '#94a3b8',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: '#cbd5e1',
  },
});
