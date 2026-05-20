import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { Mail, Lock, LogIn } from 'lucide-react-native';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const router = useRouter();

  const handleLogin = async () => {
    setError('');
    
    // Validation
    const emailTrim = email.trim();
    if (!emailTrim || !password) {
      setError('Please fill in all fields.');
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

    setLoading(true);
    // Simulate slight loading delay for premium feel
    setTimeout(() => {
      const res = login(emailTrim, password);
      setLoading(false);
      if (!res.success) {
        setError(res.error || 'Login failed.');
      }
    }, 800);
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <LogIn color="#208AEF" size={32} />
          </View>
          <Text style={styles.title}>SkillLink AI</Text>
          <Text style={styles.subtitle}>Log in to access your services marketplace</Text>
        </View>
        
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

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
        
        <TouchableOpacity 
          style={[styles.button, (!email.trim() || !password) && styles.buttonDisabled]} 
          onPress={handleLogin}
          disabled={!email.trim() || !password || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Log In</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace('/(auth)/signup')} style={styles.footerLink}>
          <Text style={styles.footerText}>Don't have an account? <Text style={styles.linkText}>Sign up</Text></Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f7fb' },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  header: { alignItems: 'center', marginBottom: 28 },
  logoContainer: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#eef6ff', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1a1f2c', letterSpacing: 0.5 },
  subtitle: { fontSize: 14, color: '#68778d', textAlign: 'center', marginTop: 6, lineHeight: 20 },
  errorBox: { backgroundColor: '#fff2f2', padding: 12, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#ffd1d1' },
  errorText: { color: '#d32f2f', textAlign: 'center', fontSize: 13, fontWeight: '500' },
  formGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#3a4454', marginBottom: 8 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', paddingHorizontal: 14 },
  icon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: '#1a1f2c' },
  button: { backgroundColor: '#208AEF', paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginTop: 12, shadowColor: '#208AEF', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  buttonDisabled: { backgroundColor: '#a5d1f9', shadowOpacity: 0, elevation: 0 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footerLink: { marginTop: 20, alignItems: 'center' },
  footerText: { color: '#68778d', fontSize: 14 },
  linkText: { color: '#208AEF', fontWeight: '700' }
});
