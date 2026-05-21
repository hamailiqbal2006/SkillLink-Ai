import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { Mail, Lock, LogIn } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuthStore();
  const router = useRouter();
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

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
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top, paddingBottom: insets.bottom }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.header}>
          <View style={[styles.logoContainer, { backgroundColor: colors.backgroundElement }]}>
            <LogIn color={colors.primary} size={32} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{t('auth.loginTitle')}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('auth.loginSubtitle')}</Text>
        </View>
        
        {error ? (
          <View style={[styles.errorBox, { backgroundColor: colors.error + '15', borderColor: colors.error + '40' }]}>
            <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text }]}>{t('auth.emailLabel')}</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Mail color={colors.textSecondary} size={20} style={styles.icon} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder={t('auth.emailPlaceholder')}
              placeholderTextColor={colors.textSecondary}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>
        </View>
        
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text }]}>{t('auth.passwordLabel')}</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Lock color={colors.textSecondary} size={20} style={styles.icon} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder={t('auth.passwordPlaceholder')}
              placeholderTextColor={colors.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>
        </View>
        
        <TouchableOpacity 
          style={[
            styles.button, 
            { backgroundColor: colors.primary, shadowColor: colors.primary },
            (!email.trim() || !password) && [styles.buttonDisabled, { backgroundColor: colors.primary + '80' }]
          ]} 
          onPress={handleLogin}
          disabled={!email.trim() || !password || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{t('auth.loginBtn')}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace('/(auth)/signup')} style={styles.footerLink}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            {t('auth.noAccount')} <Text style={[styles.linkText, { color: colors.primary }]}>{t('auth.signupLink')}</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  card: { borderRadius: 24, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  header: { alignItems: 'center', marginBottom: 28 },
  logoContainer: { width: 64, height: 64, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 28, fontWeight: 'bold', letterSpacing: 0.5 },
  subtitle: { fontSize: 14, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  errorBox: { padding: 12, borderRadius: 12, marginBottom: 16, borderWidth: 1 },
  errorText: { textAlign: 'center', fontSize: 13, fontWeight: '500' },
  formGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, paddingHorizontal: 14 },
  icon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 14, fontSize: 15 },
  button: { paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginTop: 12, shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  buttonDisabled: { shadowOpacity: 0, elevation: 0 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footerLink: { marginTop: 20, alignItems: 'center' },
  footerText: { fontSize: 14 },
  linkText: { fontWeight: '700' }
});
