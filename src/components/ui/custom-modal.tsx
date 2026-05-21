import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import Modal from 'react-native-modal';
import { useAppTheme } from '../../context/ThemeContext';
import { CheckCircle2, AlertTriangle, XCircle, Info, LucideIcon } from 'lucide-react-native';

export type ModalType = 'success' | 'error' | 'warning' | 'info' | 'confirm';

interface CustomModalProps {
  isVisible: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  type?: ModalType;
  icon?: LucideIcon;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  hideCancel?: boolean;
}

export default function CustomModal({
  isVisible,
  onClose,
  title,
  description,
  type = 'info',
  icon: CustomIcon,
  confirmText = 'Okay',
  cancelText = 'Cancel',
  onConfirm,
  hideCancel = false,
}: CustomModalProps) {
  const { colors } = useAppTheme();

  let Icon = CustomIcon || Info;
  let iconColor = colors.primary;

  switch (type) {
    case 'success':
      Icon = CheckCircle2;
      iconColor = colors.success;
      break;
    case 'error':
      Icon = XCircle;
      iconColor = colors.error;
      break;
    case 'warning':
      Icon = AlertTriangle;
      iconColor = colors.warning;
      break;
    case 'confirm':
      Icon = AlertTriangle;
      iconColor = colors.primary;
      break;
  }

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    onClose();
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="fadeInUp"
      animationOut="fadeOutDown"
      backdropOpacity={0.5}
      style={styles.modalContainer}
    >
      <View style={[styles.content, { backgroundColor: colors.card }]}>
        <View style={[styles.iconBox, { backgroundColor: iconColor + '15' }]}>
          <Icon color={iconColor} size={32} />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {description ? (
          <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
        ) : null}

        <View style={styles.actions}>
          {!hideCancel && (
            <TouchableOpacity 
              style={[styles.btn, styles.cancelBtn, { borderColor: colors.border }]} 
              onPress={onClose}
            >
              <Text style={[styles.cancelTxt, { color: colors.textSecondary }]}>{cancelText}</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity 
            style={[styles.btn, styles.confirmBtn, { backgroundColor: iconColor }]} 
            onPress={handleConfirm}
          >
            <Text style={styles.confirmTxt}>{confirmText}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    margin: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  content: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%'
  },
  btn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelBtn: {
    borderWidth: 1,
    backgroundColor: 'transparent'
  },
  confirmBtn: {
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  cancelTxt: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  confirmTxt: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});
