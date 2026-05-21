import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { Mail, Lock, Phone, MapPin, UserPlus, Home, Briefcase, User, Languages, FileText, BadgeDollarSign, CreditCard } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import { useSettingsStore } from '../../store/settingsStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const JOB_TITLES = ['Plumber', 'Electrician', 'AC Service', 'Painter', 'Carpenter', 'Mechanic', 'Beautician', 'Driver', 'Other'];

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [location, setLocation] = useState('');
  const [locationType, setLocationType] = useState<'home' | 'shop'>('home');
  const [role, setRole] = useState<'customer' | 'provider'>('customer');
  
  // New Worker Fields
  const [jobTitle, setJobTitle] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [cnic, setCnic] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup } = useAuthStore();
  const { language, setLanguage } = useSettingsStore();
  const router = useRouter();
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const handleUseMockLocation = () => {
    setLocation('Mock Location (Will be replaced by GPS)');
  };

  const handleSignup = async () => {
    setError('');
    
    // Validation
    const nameTrim = name.trim();
    const emailTrim = email.trim();
    const whatsappTrim = whatsapp.trim();
    const locationTrim = location.trim();

    if (!nameTrim || !emailTrim || !password || !whatsappTrim || !locationTrim) {
      setError('All basic fields are mandatory.');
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

    const pkPhoneRegex = /^((\+92)|(92)|0)?3\d{9}$/;
    if (!pkPhoneRegex.test(whatsappTrim)) {
      setError('Please enter a valid WhatsApp number (e.g. 03xx-xxxxxxx).');
      return;
    }
    
    if (role === 'provider') {
      if (!jobTitle) {
        setError('Job Title is mandatory for workers.');
        return;
      }
      if (!estimatedPrice || isNaN(Number(estimatedPrice))) {
        setError('Estimated Price must be a valid number.');
        return;
      }
      if (cnic && !/^\d{5}-\d{7}-\d{1}$/.test(cnic)) {
        setError('CNIC must be in format XXXXX-XXXXXXX-X');
        return;
      }
    }

    setLoading(true);

    if (role === 'provider') {
      try {
        // 1. Request Permission Safely
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('Location permission is required to create a worker account.');
          setLoading(false);
          return; // STOP signup, do not crash
        }

        // 2. Small delay for Android native location to initialize
        await new Promise(resolve => setTimeout(resolve, 800));

        // 3. Fetch Location Safely
        let locationData = await Location.getLastKnownPositionAsync({});
        if (!locationData) {
          locationData = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        }

        // 4. Validate Coordinates
        if (!locationData || !locationData.coords || typeof locationData.coords.latitude !== 'number' || typeof locationData.coords.longitude !== 'number') {
          setError('Failed to fetch valid location coordinates.');
          setLoading(false);
          return;
        }

        // 5. Atomic Account Creation with GPS coordinates 
        // This ensures _layout.tsx skips the secondary location-permission screen entirely
        const result = signup({
          name: nameTrim,
          email: emailTrim,
          password,
          whatsapp: whatsappTrim,
          location: locationTrim,
          locationType,
          role,
          jobTitle,
          estimatedPrice: Number(estimatedPrice),
          cnic,
          language,
          gpsLat: locationData.coords.latitude,
          gpsLng: locationData.coords.longitude
        });

        if (!result.success) {
          setError(result.error || 'Signup failed.');
        }
        
      } catch (e: any) {
        console.error("Worker Signup Crash Prevented:", e);
        setError('Unable to fetch location. Please ensure GPS is enabled and try again.');
      } finally {
        setLoading(false);
      }
    } else {
      // Customer Flow (Unchanged)
      setTimeout(() => {
        const result = signup({
          name: nameTrim,
          email: emailTrim,
          password,
          whatsapp: whatsappTrim,
          location: locationTrim,
          locationType,
          role,
          language
        });
        
        setLoading(false);

        if (!result.success) {
          setError(result.error || 'Signup failed.');
        }
      }, 800);
    }
  };

  const formatCnic = (text: string) => {
    let clean = text.replace(/[^0-9]/g, '');
    let formatted = '';
    if (clean.length > 0) formatted += clean.substring(0, 5);
    if (clean.length > 5) formatted += '-' + clean.substring(5, 12);
    if (clean.length > 12) formatted += '-' + clean.substring(12, 13);
    setCnic(formatted);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top, paddingBottom: insets.bottom }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.header}>
            <View style={[styles.logoContainer, { backgroundColor: colors.backgroundElement }]}>
              <UserPlus color={colors.primary} size={32} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>{t('auth.createAccount')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('auth.createSubtitle')}</Text>
          </View>

          {/* Language Selection */}
          <Text style={[styles.selectLabel, { color: colors.text }]}>{t('auth.languageSelect')}</Text>
          <View style={styles.roleContainer}>
            <TouchableOpacity 
              style={[styles.roleButton, { borderColor: colors.border, backgroundColor: colors.background }, language === 'en' && [styles.roleActive, { borderColor: colors.primary, backgroundColor: colors.primary + '15' }]]} 
              onPress={() => setLanguage('en')}
            >
              <Languages color={language === 'en' ? colors.primary : colors.textSecondary} size={20} />
              <Text style={[styles.roleText, { color: colors.textSecondary }, language === 'en' && [styles.roleTextActive, { color: colors.primary }]]}>English</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roleButton, { borderColor: colors.border, backgroundColor: colors.background }, language === 'ur' && [styles.roleActive, { borderColor: colors.primary, backgroundColor: colors.primary + '15' }]]} 
              onPress={() => setLanguage('ur')}
            >
              <Languages color={language === 'ur' ? colors.primary : colors.textSecondary} size={20} />
              <Text style={[styles.roleText, { color: colors.textSecondary }, language === 'ur' && [styles.roleTextActive, { color: colors.primary }]]}>اردو (Urdu)</Text>
            </TouchableOpacity>
          </View>

          {error ? (
            <View style={[styles.errorBox, { backgroundColor: colors.error + '15', borderColor: colors.error + '40' }]}>
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            </View>
          ) : null}

          {/* Role Selection */}
          <Text style={[styles.selectLabel, { color: colors.text, marginTop: 8 }]}>{t('auth.registerAs')}</Text>
          <View style={styles.roleContainer}>
            <TouchableOpacity 
              style={[styles.roleButton, { borderColor: colors.border, backgroundColor: colors.background }, role === 'customer' && [styles.roleActive, { borderColor: colors.primary, backgroundColor: colors.primary + '15' }]]} 
              onPress={() => setRole('customer')}
            >
              <User color={role === 'customer' ? colors.primary : colors.textSecondary} size={20} />
              <Text style={[styles.roleText, { color: colors.textSecondary }, role === 'customer' && [styles.roleTextActive, { color: colors.primary }]]}>{t('auth.serviceSeeker')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roleButton, { borderColor: colors.border, backgroundColor: colors.background }, role === 'provider' && [styles.roleActive, { borderColor: colors.primary, backgroundColor: colors.primary + '15' }]]} 
              onPress={() => setRole('provider')}
            >
              <Briefcase color={role === 'provider' ? colors.primary : colors.textSecondary} size={20} />
              <Text style={[styles.roleText, { color: colors.textSecondary }, role === 'provider' && [styles.roleTextActive, { color: colors.primary }]]}>{t('auth.worker')}</Text>
            </TouchableOpacity>
          </View>

          {/* Full Name */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>{t('auth.fullName')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <User color={colors.textSecondary} size={20} style={styles.icon} />
              <TextInput 
                style={[styles.input, { color: colors.text }]} 
                placeholder={t('auth.fullNamePlaceholder')} 
                placeholderTextColor={colors.textSecondary}
                value={name} 
                onChangeText={setName} 
              />
            </View>
          </View>

          {/* Email Address */}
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

          {/* Password */}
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

          {/* WhatsApp */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>{t('auth.whatsappLabel')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Phone color={colors.textSecondary} size={20} style={styles.icon} />
              <TextInput 
                style={[styles.input, { color: colors.text }]} 
                placeholder={t('auth.whatsappPlaceholder')} 
                placeholderTextColor={colors.textSecondary}
                value={whatsapp} 
                onChangeText={setWhatsapp} 
                keyboardType="phone-pad" 
              />
            </View>
          </View>

          {/* Worker Specific Fields */}
          {role === 'provider' && (
            <View style={styles.workerSection}>
              <Text style={[styles.sectionTitle, { color: colors.primary }]}>Worker Details</Text>
              
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>{t('auth.jobTitle')}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagsContainer}>
                  {JOB_TITLES.map(title => (
                    <TouchableOpacity 
                      key={title}
                      style={[styles.tag, { backgroundColor: colors.background, borderColor: colors.border }, jobTitle === title && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                      onPress={() => setJobTitle(title)}
                    >
                      <Text style={[styles.tagText, { color: colors.textSecondary }, jobTitle === title && { color: '#fff' }]}>{title}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>{t('auth.estimatedPrice')}</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <BadgeDollarSign color={colors.textSecondary} size={20} style={styles.icon} />
                  <TextInput 
                    style={[styles.input, { color: colors.text }]} 
                    placeholder="e.g. 1500" 
                    placeholderTextColor={colors.textSecondary}
                    value={estimatedPrice} 
                    onChangeText={setEstimatedPrice} 
                    keyboardType="numeric" 
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>{t('auth.cnic')}</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <CreditCard color={colors.textSecondary} size={20} style={styles.icon} />
                  <TextInput 
                    style={[styles.input, { color: colors.text }]} 
                    placeholder={t('auth.cnicPlaceholder')} 
                    placeholderTextColor={colors.textSecondary}
                    value={cnic} 
                    onChangeText={formatCnic} 
                    keyboardType="numeric" 
                    maxLength={15}
                  />
                </View>
              </View>
            </View>
          )}

          {/* Location Area */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>{t('auth.locationMandatory')}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <MapPin color={colors.textSecondary} size={20} style={styles.icon} />
              <TextInput 
                style={[styles.input, { color: colors.text }]} 
                placeholder="Select your home or shop location" 
                placeholderTextColor={colors.textSecondary}
                value={location} 
                onChangeText={setLocation} 
              />
            </View>
            <TouchableOpacity onPress={() => setLocation('Using real GPS coordinates')} style={styles.mockBtn}>
              <Text style={[styles.mockBtnText, { color: colors.primary }]}>📍 Use GPS current location</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.selectLabel, { color: colors.text }]}>{t('auth.locationType')}</Text>
          <View style={styles.roleContainer}>
            <TouchableOpacity 
              style={[styles.roleButton, { borderColor: colors.border, backgroundColor: colors.background }, locationType === 'home' && [styles.roleActive, { borderColor: colors.primary, backgroundColor: colors.primary + '15' }]]} 
              onPress={() => setLocationType('home')}
            >
              <Home color={locationType === 'home' ? colors.primary : colors.textSecondary} size={20} />
              <Text style={[styles.roleText, { color: colors.textSecondary }, locationType === 'home' && [styles.roleTextActive, { color: colors.primary }]]}>{t('auth.home')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roleButton, { borderColor: colors.border, backgroundColor: colors.background }, locationType === 'shop' && [styles.roleActive, { borderColor: colors.primary, backgroundColor: colors.primary + '15' }]]} 
              onPress={() => setLocationType('shop')}
            >
              <Briefcase color={locationType === 'shop' ? colors.primary : colors.textSecondary} size={20} />
              <Text style={[styles.roleText, { color: colors.textSecondary }, locationType === 'shop' && [styles.roleTextActive, { color: colors.primary }]]}>{t('auth.shop')}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary, shadowColor: colors.primary }]} onPress={handleSignup} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{t('auth.signupBtn')}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace('/(auth)/login')} style={styles.footerLink}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>{t('auth.haveAccount')} <Text style={[styles.linkText, { color: colors.primary }]}>{t('auth.loginLink')}</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  card: { borderRadius: 24, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6, marginVertical: 20 },
  header: { alignItems: 'center', marginBottom: 24 },
  logoContainer: { width: 64, height: 64, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 26, fontWeight: 'bold', letterSpacing: 0.5 },
  subtitle: { fontSize: 13, textAlign: 'center', marginTop: 4, lineHeight: 18 },
  errorBox: { padding: 12, borderRadius: 12, marginBottom: 16, borderWidth: 1 },
  errorText: { textAlign: 'center', fontSize: 13, fontWeight: '500' },
  formGroup: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, paddingHorizontal: 14 },
  icon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 12, fontSize: 15 },
  mockBtn: { alignSelf: 'flex-start', marginTop: 4 },
  mockBtnText: { fontSize: 13, fontWeight: '600' },
  selectLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 4 },
  roleContainer: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  roleButton: { flex: 1, flexDirection: 'row', gap: 8, padding: 12, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  roleActive: { borderWidth: 2 },
  roleText: { fontSize: 14, fontWeight: '500' },
  roleTextActive: { fontWeight: '700' },
  button: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 12, shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footerLink: { marginTop: 18, alignItems: 'center' },
  footerText: { fontSize: 14 },
  linkText: { fontWeight: '700' },
  workerSection: { padding: 16, backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 16, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  tagsContainer: { flexDirection: 'row', marginBottom: 4 },
  tag: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  tagText: { fontSize: 13, fontWeight: '600' }
});
