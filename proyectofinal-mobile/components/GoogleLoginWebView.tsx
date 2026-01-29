/**
 * GoogleLoginWebView - Componente alternativo para login con Google
 * Usa WebView para evitar problemas de OAuth redirect en Expo Go
 */
import React, { useState } from 'react';
import { Modal, View, StyleSheet, ActivityIndicator, Alert, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../constants';
import { colors } from '../constants/theme';

interface GoogleLoginWebViewProps {
  onSuccess: (token: string, user: any) => void;
  onError?: (error: string) => void;
}

export default function GoogleLoginWebView({ onSuccess, onError }: GoogleLoginWebViewProps) {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleWebViewNavigationStateChange = (navState: any) => {
    const { url } = navState;
    
    // Detectar si la URL contiene el token de autenticación
    if (url.includes('/dashboard') || url.includes('?token=')) {
      // Extraer token de la URL si está presente
      const tokenMatch = url.match(/[?&]token=([^&]+)/);
      if (tokenMatch) {
        const token = tokenMatch[1];
        setVisible(false);
        onSuccess(token, {}); // El usuario se cargará desde AsyncStorage
      }
    }
  };

  return (
    <>
      <TouchableOpacity
        style={styles.googleButton}
        onPress={() => setVisible(true)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="logo-google" size={20} color="#fff" style={styles.icon} />
            <Text style={styles.buttonText}>Continuar con Google</Text>
          </>
        )}
      </TouchableOpacity>

      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Iniciar sesión con Google</Text>
            <TouchableOpacity onPress={() => setVisible(false)}>
              <Ionicons name="close" size={28} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
          
          <WebView
            source={{ uri: `${API_URL.replace('/api', '')}/login` }}
            onNavigationStateChange={handleWebViewNavigationStateChange}
            startInLoadingState={true}
            renderLoading={() => (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.accent.primary} />
              </View>
            )}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4285F4',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 16,
  },
  icon: {
    marginRight: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  headerText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
});
