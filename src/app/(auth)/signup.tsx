import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { Mail, Lock, Phone, MapPin, UserPlus, Home, Briefcase, User } from 'lucide-react-native';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [location, setLocation] = useState('');
  const [locationType, setLocationType] = useState<'home' | 'shop'>('home');
  const [role, setRole] = useState<'customer' | 'provider'>('customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup } = useAuthStore();
  const router = useRouter();

  const handleUseMockLocation = () => {
    setLocation('Mock Shop location (33.6844° N, 73.0479° E)');
  };

  const handleSignup = () => {
    setError('');
    
    // Validation
    const nameTrim = name.trim();
    const emailTrim = email.trim();
    const whatsappTrim = whatsapp.trim();
    const locationTrim = location.trim();

    if (!nameTrim || !emailTrim || !password || !whatsappTrim || !locationTrim) {
      setError('All fields are mandatory.');
      return;
    }

    if (nameTrim.length < 3) {
      setError('Full name must be at least 3 characters.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailTrim)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    // Pakistan WhatsApp format validation: starts with 03 or +923 or 923 and is correct length
    const pkPhoneRegex = /^((\+92)|(92)|0)?3\d{9}$/;
    if (!pkPhoneRegex.test(whatsappTrim)) {
      setError('Please enter a valid WhatsApp number (e.g. 03xx-xxxxxxx).');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const result = signup({
        name: nameTrim,
        email: emailTrim,
        password,
        whatsapp: whatsappTrim,
        location: locationTrim,
        locationType,
        role
      });
      
      setLoading(false);

      if (!result.success) {
        setError(result.error || 'Signup failed.');
      }
    }, 800);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <UserPlus color="#208AEF" size={32} />
            </View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join Pakistan's premier service network</Text>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Full Name */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputContainer}>
              <User color="#666" size={20} style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="Enter your full name" 
                placeholderTextColor="#999"
                value={name} 
                onChangeText={setName} 
              />
            </View>
          </View>

          {/* Email Address */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputContainer}>
              <Mail color="#666" size={20} style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="Enter your email address" 
                placeholderTextColor="#999"
                value={email} 
                onChangeText={setEmail} 
                autoCapitalize="none" 
                keyboardType="email-address" 
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Lock color="#666" size={20} style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="Enter your password" 
                placeholderTextColor="#999"
                value={password} 
                onChangeText={setPassword} 
                secureTextEntry 
              />
            </View>
          </View>

          {/* WhatsApp */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>WhatsApp Number (Mandatory)</Text>
            <View style={styles.inputContainer}>
              <Phone color="#666" size={20} style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="03xx-xxxxxxx" 
                placeholderTextColor="#999"
                value={whatsapp} 
                onChangeText={setWhatsapp} 
                keyboardType="phone-pad" 
              />
            </View>
          </View>

          {/* Location */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Home or Shop Location (Mandatory)</Text>
            <View style={styles.inputContainer}>
              <MapPin color="#666" size={20} style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="Select your home or shop location" 
                placeholderTextColor="#999"
                value={location} 
                onChangeText={setLocation} 
              />
            </View>
            <TouchableOpacity onPress={handleUseMockLocation} style={styles.mockBtn}>
              <Text style={styles.mockBtnText}>📍 Use GPS current location (mock)</Text>
            </TouchableOpacity>
          </View>

          {/* Location Type Selection */}
          <Text style={styles.selectLabel}>Location Type</Text>
          <View style={styles.roleContainer}>
            <TouchableOpacity 
              style={[styles.roleButton, locationType === 'home' && styles.roleActive]} 
              onPress={() => setLocationType('home')}
            >
              <Home color={locationType === 'home' ? '#208AEF' : '#666'} size={20} />
              <Text style={[styles.roleText, locationType === 'home' && styles.roleTextActive]}>Home</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roleButton, locationType === 'shop' && styles.roleActive]} 
              onPress={() => setLocationType('shop')}
            >
              <Briefcase color={locationType === 'shop' ? '#208AEF' : '#666'} size={20} />
              <Text style={[styles.roleText, locationType === 'shop' && styles.roleTextActive]}>Shop/Business</Text>
            </TouchableOpacity>
          </View>

          {/* Role Selection */}
          <Text style={styles.selectLabel}>Register As</Text>
          <View style={styles.roleContainer}>
            <TouchableOpacity 
              style={[styles.roleButton, role === 'customer' && styles.roleActive]} 
              onPress={() => setRole('customer')}
            >
              <User color={role === 'customer' ? '#208AEF' : '#666'} size={20} />
              <Text style={[styles.roleText, role === 'customer' && styles.roleTextActive]}>Customer</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roleButton, role === 'provider' && styles.roleActive]} 
              onPress={() => setRole('provider')}
            >
              <Briefcase color={role === 'provider' ? '#208AEF' : '#666'} size={20} />
              <Text style={[styles.roleText, role === 'provider' && styles.roleTextActive]}>Provider</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign Up</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace('/(auth)/login')} style={styles.footerLink}>
            <Text style={styles.footerText}>Already have an account? <Text style={styles.linkText}>Log in</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#f5f7fb', justifyContent: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6, marginVertical: 20 },
  header: { alignItems: 'center', marginBottom: 24 },
  logoContainer: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#eef6ff', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#1a1f2c', letterSpacing: 0.5 },
  subtitle: { fontSize: 13, color: '#68778d', textAlign: 'center', marginTop: 4, lineHeight: 18 },
  errorBox: { backgroundColor: '#fff2f2', padding: 12, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#ffd1d1' },
  errorText: { color: '#d32f2f', textAlign: 'center', fontSize: 13, fontWeight: '500' },
  formGroup: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '600', color: '#3a4454', marginBottom: 6 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', paddingHorizontal: 14 },
  icon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: '#1a1f2c' },
  mockBtn: { alignSelf: 'flex-start', marginTop: 4 },
  mockBtnText: { color: '#208AEF', fontSize: 13, fontWeight: '600' },
  selectLabel: { fontSize: 14, fontWeight: '600', color: '#3a4454', marginBottom: 8, marginTop: 4 },
  roleContainer: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  roleButton: { flex: 1, flexDirection: 'row', gap: 8, padding: 12, borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' },
  roleActive: { borderColor: '#208AEF', backgroundColor: '#eef6ff', borderWidth: 2 },
  roleText: { color: '#68778d', fontSize: 14, fontWeight: '500' },
  roleTextActive: { color: '#208AEF', fontWeight: '700' },
  button: { backgroundColor: '#208AEF', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 12, shadowColor: '#208AEF', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footerLink: { marginTop: 18, alignItems: 'center' },
  footerText: { color: '#68778d', fontSize: 14 },
  linkText: { color: '#208AEF', fontWeight: '700' }
});
