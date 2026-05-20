import React from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
import { MapPin, Navigation } from 'lucide-react-native';

interface LiveTrackingMapProps {
  customerLocation: { lat: number; lng: number };
  providerLocation: { lat: number; lng: number };
  providerName: string;
}

// Calculate bearing/direction in degrees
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

  const rotation = calculateBearing(
    providerLocation.lat,
    providerLocation.lng,
    customerLocation.lat,
    customerLocation.lng
  );

  return (
    <View style={styles.container}>
      {/* Visual map background with grid and stylized roads */}
      <View style={styles.mapGridBackdrop}>
        {/* Mocking major roads in the viewport */}
        <svg
          style={{ position: 'absolute', width: '100%', height: '100%' }}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {/* Grid lines */}
          <line x1="20" y1="0" x2="20" y2="100" stroke="#f1f5f9" strokeWidth="0.5" />
          <line x1="40" y1="0" x2="40" y2="100" stroke="#f1f5f9" strokeWidth="0.5" />
          <line x1="60" y1="0" x2="60" y2="100" stroke="#f1f5f9" strokeWidth="0.5" />
          <line x1="80" y1="0" x2="80" y2="100" stroke="#f1f5f9" strokeWidth="0.5" />
          <line x1="0" y1="20" x2="100" y2="20" stroke="#f1f5f9" strokeWidth="0.5" />
          <line x1="0" y1="40" x2="100" y2="40" stroke="#f1f5f9" strokeWidth="0.5" />
          <line x1="0" y1="60" x2="100" y2="60" stroke="#f1f5f9" strokeWidth="0.5" />
          <line x1="0" y1="80" x2="100" y2="80" stroke="#f1f5f9" strokeWidth="0.5" />

          {/* Major stylized avenues */}
          <path d="M 0,25 Q 40,35 100,20" fill="none" stroke="#e2e8f0" strokeWidth="3" />
          <path d="M 30,0 Q 55,60 40,100" fill="none" stroke="#e2e8f0" strokeWidth="4.5" />
          <path d="M 0,75 C 30,65 70,85 100,70" fill="none" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* Dotted path route polyline linking provider to customer */}
          <line
            x1={provX}
            y1={provY}
            x2={custX}
            y2={custY}
            stroke="#208AEF"
            strokeWidth="1.2"
            strokeDasharray="2,2"
            style={{ transition: 'all 2.4s linear' }}
          />
        </svg>
      </View>

      {/* Styled Customer Pin */}
      <View
        style={[
          styles.markerWrapper,
          {
            left: `${custX}%`,
            top: `${custY}%`,
          },
        ]}
      >
        <div style={pulseAnimationContainer}>
          <div style={pulseWaveStyle} />
          <div style={pulseWaveDelayedStyle} />
          <View style={styles.customerMarkerBg}>
            <View style={styles.customerMarkerInner}>
              <MapPin color="#fff" size={14} fill="#fff" />
            </View>
          </View>
        </div>
      </View>

      {/* Styled Provider Marker with CSS Translation and Rotation */}
      <div
        style={{
          position: 'absolute',
          left: `${provX}%`,
          top: `${provY}%`,
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
          transition: 'all 2.4s linear',
          zIndex: 10,
        }}
      >
        <View style={styles.providerMarkerBg}>
          <Navigation color="#fff" fill="#fff" size={16} />
        </View>
      </div>

      {/* Map Labels */}
      <Text style={styles.mapLabelTop}>Live Simulation Map View (Web)</Text>
    </View>
  );
}

// Inline CSS animation definitions for modern web feel
const pulseAnimationContainer: React.CSSProperties = {
  position: 'relative',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  transform: 'translate(-50%, -50%)',
};

const pulseWaveStyle: React.CSSProperties = {
  position: 'absolute',
  width: '32px',
  height: '32px',
  borderRadius: '50%',
  backgroundColor: 'rgba(239, 68, 68, 0.4)',
  animation: 'pulse 1.8s infinite ease-out',
};

const pulseWaveDelayedStyle: React.CSSProperties = {
  position: 'absolute',
  width: '32px',
  height: '32px',
  borderRadius: '50%',
  backgroundColor: 'rgba(239, 68, 68, 0.2)',
  animation: 'pulse 1.8s infinite ease-out',
  animationDelay: '0.9s',
};

const styles = StyleSheet.create({
  container: {
    height: 220,
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    position: 'relative',
  },
  mapGridBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fafbfc',
  },
  markerWrapper: {
    position: 'absolute',
    zIndex: 5,
  },
  customerMarkerBg: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
  },
  customerMarkerInner: {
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
    boxShadow: '0 3px 6px rgba(0,0,0,0.25)',
  },
  mapLabelTop: {
    position: 'absolute',
    top: 10,
    left: 12,
    fontSize: 10,
    fontWeight: 'bold',
    color: '#94a3b8',
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: '#cbd5e1',
  },
});

// Inject keyframe animation for the pulsing destination rings in browser environments
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    @keyframes pulse {
      0% {
        transform: scale(0.5);
        opacity: 0.8;
      }
      100% {
        transform: scale(2.2);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(styleEl);
}
