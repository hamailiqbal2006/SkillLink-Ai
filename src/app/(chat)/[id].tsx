import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useChatStore, ChatMessage } from '../../store/chatStore';
import { useMarketplaceStore } from '../../store/marketplaceStore';
import { useAuthStore } from '../../store/authStore';
import { Send, ArrowLeft, ShieldAlert, PlusCircle, MessageSquare, ImagePlus, Camera } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import * as ImagePicker from 'expo-image-picker';
import CustomModal from '../../components/ui/custom-modal';

export default function NegotiationChatScreen() {
  const { id } = useLocalSearchParams();
  const sessionId = Array.isArray(id) ? id[0] : id;
  
  const [text, setText] = useState('');
  const { negotiationSessions, sendMessage, markConverted } = useChatStore();
  const { createOrder, showToast, providers } = useMarketplaceStore();
  const { user } = useAuthStore();
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const { t } = useTranslation();

  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [permissionMsg, setPermissionMsg] = useState('');

  const session = negotiationSessions[sessionId];
  
  useEffect(() => {
    // Scroll to bottom on load/new message
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [session?.messages.length]);

  if (!session || !user) {
    return (
      <View style={styles.errorContainer}>
        <ShieldAlert color="#d32f2f" size={48} />
        <Text style={styles.errorText}>Negotiation session not found.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
          <Text style={styles.backLinkText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const messages = session.messages;

  // Check: Place order enabled only if customer has sent >=1 message AND provider has replied >=1 message
  const customerMsgsCount = messages.filter(m => m.senderId === session.customerId).length;
  const providerMsgsCount = messages.filter(m => m.senderId === session.providerId).length;
  
  const canPlaceOrder = customerMsgsCount >= 1 && providerMsgsCount >= 1 && session.status === 'active';

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage(sessionId, user.id, text.trim());
    setText('');
  };

  const handlePickImage = async (useCamera: boolean = false) => {
    try {
      let result;
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          setPermissionMsg('Sorry, we need camera permissions to make this work!');
          setPermissionModalVisible(true);
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.7,
        });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          setPermissionMsg('Sorry, we need camera roll permissions to make this work!');
          setPermissionModalVisible(true);
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.7,
        });
      }

      if (!result.canceled && result.assets && result.assets.length > 0) {
        sendMessage(sessionId, user.id, '📸 Image attached', result.assets[0].uri);
      }
    } catch (error) {
      console.log('Error picking image:', error);
    }
  };

  const handlePlaceOrder = () => {
    const provider = providers.find(p => p.id === session.providerId);
    const serviceType = provider?.serviceCategory || 'ac';
    const priceEstimate = provider?.priceEstimate || 1500; 

    // Create Order with status 'pending'
    const orderId = createOrder({
      customerId: session.customerId,
      providerId: session.providerId,
      providerName: session.providerName,
      serviceCategory: serviceType, 
      serviceType: serviceType,
      jobId: '',
      price: priceEstimate,
      negotiationId: sessionId
    });

    // Mark negotiation as converted to order
    markConverted(sessionId, orderId);
    
    // Trigger custom premium toast
    showToast(`🎉 Request sent to ${session.providerName} for PKR ${priceEstimate}!`, 'success');
    
    // Redirect immediately to dashboard
    router.replace('/(tabs)/dashboard');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <View style={[styles.header, { 
        paddingTop: insets.top + 14, 
        backgroundColor: colors.card,
        borderBottomColor: colors.border 
      }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <ArrowLeft color={colors.text} size={24} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>{session.providerName}</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {session.status === 'converted' ? t('chat.converted') : t('chat.preOrder')}
          </Text>
        </View>
      </View>

      {/* Negotiation Banner for Customer */}
      {user.role === 'customer' && session.status === 'active' && (
        <View style={styles.banner}>
          <View style={styles.bannerLeft}>
            <Text style={styles.bannerTitle}>Negotiate Rate & Details</Text>
            <Text style={styles.bannerHelper}>
              {customerMsgsCount === 0 ? 'Send a message to start negotiation.' : 
               providerMsgsCount === 0 ? 'Waiting for provider to reply...' : 
               'Negotiation complete!'}
            </Text>
          </View>
          {canPlaceOrder ? (
            <TouchableOpacity 
              style={styles.orderBtn} 
              onPress={handlePlaceOrder}
              activeOpacity={0.8}
            >
              <PlusCircle color="#fff" size={16} style={{ marginRight: 6 }} />
              <Text style={styles.orderBtnTxt}>Place Order</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.negotiateLabelContainer}>
              <Text style={styles.negotiateLabelText}>Chat to negotiate price</Text>
            </View>
          )}
        </View>
      )}

      {/* Chat Messages list */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.messagesList} 
        contentContainerStyle={styles.messagesListContent}
      >
        {messages.length === 0 ? (
          <View style={styles.introContainer}>
            <View style={styles.introCircle}>
              <MessageSquare color="#208AEF" size={28} />
            </View>
            <Text style={styles.introTitle}>Negotiation Started</Text>
            <Text style={styles.introSubtitle}>
              Ask about rates, work requirements, and details. You can place the order as soon as both of you send at least one message.
            </Text>
          </View>
        ) : (
          messages.map((msg: ChatMessage) => {
            const isMe = msg.senderId === user.id;
            return (
              <View key={msg.id} style={[styles.bubbleContainer, isMe ? styles.myContainer : styles.theirContainer]}>
                <View style={[styles.bubble, isMe ? styles.myBubble : styles.theirBubble]}>
                  {msg.imageUri ? (
                    <Image source={{ uri: msg.imageUri }} style={styles.chatImage} />
                  ) : null}
                  <Text style={[styles.messageText, isMe ? styles.myText : styles.theirText]}>
                    {msg.text}
                  </Text>
                  <Text style={[styles.timeText, isMe ? styles.myTimeText : styles.theirTimeText]}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Footer input action */}
      {session.status === 'active' ? (
        <View style={[styles.inputRow, { 
          paddingBottom: insets.bottom + 12,
          backgroundColor: colors.card,
          borderTopColor: colors.border
        }]}>
          <TouchableOpacity style={styles.attachBtn} onPress={() => handlePickImage(false)}>
            <ImagePlus color={colors.textSecondary} size={22} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.attachBtn} onPress={() => handlePickImage(true)}>
            <Camera color={colors.textSecondary} size={22} />
          </TouchableOpacity>
          <TextInput
            style={[styles.input, { 
              backgroundColor: colors.background, 

              borderColor: colors.border,
              color: colors.text
            }]}
            placeholder={t('chat.typeMsg')}
            placeholderTextColor={colors.textSecondary}
            value={text}
            onChangeText={setText}
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity style={[styles.sendBtn, { backgroundColor: colors.primary, shadowColor: colors.primary }]} onPress={handleSend} activeOpacity={0.8}>
            <Send color="#fff" size={18} />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.closedFooter, { paddingBottom: insets.bottom + 16 }]}>
          <Text style={styles.closedFooterText}>
            ✓ Negotiation converted to Order ID: {session.linkedOrderId?.toUpperCase()}
          </Text>
        </View>
      )}

      <CustomModal 
        isVisible={permissionModalVisible}
        onClose={() => setPermissionModalVisible(false)}
        title="Permission Denied"
        description={permissionMsg}
        type="error"
        hideCancel
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#fff' },
  errorText: { fontSize: 16, color: '#68778d', marginTop: 12, marginBottom: 16, fontWeight: '500' },
  backLink: { padding: 12, backgroundColor: '#208AEF', borderRadius: 8 },
  backLinkText: { color: '#fff', fontWeight: 'bold' },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 14, paddingTop: Platform.OS === 'ios' ? 50 : 36, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 4, elevation: 1 },
  backBtn: { padding: 8, marginRight: 10 },
  headerTitleContainer: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a1f2c' },
  headerSubtitle: { fontSize: 12, color: '#68778d', fontWeight: '500', marginTop: 1 },
  banner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#eef6ff', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#d0e5ff' },
  bannerLeft: { flex: 1, marginRight: 12 },
  bannerTitle: { fontSize: 13, fontWeight: 'bold', color: '#1056a2' },
  bannerHelper: { fontSize: 11, color: '#1a6ecc', marginTop: 2, fontWeight: '500' },
  orderBtn: { flexDirection: 'row', backgroundColor: '#4CAF50', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, alignItems: 'center', shadowColor: '#4CAF50', shadowOpacity: 0.15, shadowRadius: 4, elevation: 1 },
  orderBtnDisabled: { backgroundColor: '#a5d6a7', shadowOpacity: 0, elevation: 0 },
  orderBtnTxt: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  negotiateLabelContainer: { backgroundColor: '#f1f5f9', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#cbd5e1' },
  negotiateLabelText: { color: '#475569', fontSize: 13, fontWeight: '700' },
  messagesList: { flex: 1 },
  messagesListContent: { padding: 16, paddingBottom: 24 },
  introContainer: { alignItems: 'center', padding: 24, marginTop: 40 },
  introCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#eef6ff', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  introTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a1f2c', marginBottom: 8 },
  introSubtitle: { fontSize: 13, color: '#68778d', textAlign: 'center', lineHeight: 20, fontWeight: '500' },
  bubbleContainer: { flexDirection: 'row', marginBottom: 12, width: '100%' },
  myContainer: { justifyContent: 'flex-end' },
  theirContainer: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  myBubble: { backgroundColor: '#208AEF', borderBottomRightRadius: 4 },
  theirBubble: { backgroundColor: '#fff', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#e2e8f0' },
  messageText: { fontSize: 15, lineHeight: 20 },
  myText: { color: '#fff' },
  theirText: { color: '#1a1f2c' },
  timeText: { fontSize: 9, marginTop: 4, alignSelf: 'flex-end', fontWeight: '500' },
  myTimeText: { color: 'rgba(255, 255, 255, 0.7)' },
  theirTimeText: { color: '#94a3b8' },
  chatImage: { width: 200, height: 200, borderRadius: 12, marginBottom: 8, backgroundColor: '#e2e8f0' },
  inputRow: { flexDirection: 'row', padding: 12, backgroundColor: '#fff', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingBottom: Platform.OS === 'ios' ? 24 : 12 },
  attachBtn: { padding: 8, marginRight: 4 },
  input: { flex: 1, backgroundColor: '#f8fafc', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, marginRight: 12, borderWidth: 1, borderColor: '#e2e8f0', color: '#1a1f2c' },
  sendBtn: { backgroundColor: '#208AEF', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', shadowColor: '#208AEF', shadowOpacity: 0.15, shadowRadius: 4, elevation: 1 },
  closedFooter: { padding: 16, backgroundColor: '#e8f5e9', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#c8e6c9' },
  closedFooterText: { color: '#2e7d32', fontWeight: 'bold', fontSize: 14 }
});
