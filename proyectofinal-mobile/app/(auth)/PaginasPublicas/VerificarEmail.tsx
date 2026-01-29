import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../../constants/theme";
import { API_URL } from "../../../constants";

export default function VerificarEmail() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = params.email as string || '';
  
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [verified, setVerified] = useState(false);

  // Countdown para reenviar
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleResendVerification = async () => {
    if (countdown > 0 || !email) return;
    
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/resend-verification-public`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: email }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        Alert.alert(
          "✅ Correo enviado",
          "Hemos reenviado el correo de verificación. Revisa tu bandeja de entrada y carpeta de spam."
        );
        setCountdown(60);
      } else {
        Alert.alert("Error", data.error || "No se pudo reenviar el correo");
      }
    } catch (error) {
      console.error('Error reenviando:', error);
      Alert.alert("Error", "No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!email) {
      router.push('/PaginasPublicas/login');
      return;
    }

    setLoading(true);
    try {
      // Intentar login para verificar si ya está verificado
      Alert.alert(
        "Verificar",
        "Por favor intenta iniciar sesión. Si tu email está verificado, podrás acceder.",
        [
          { text: "Cancelar", style: "cancel" },
          { 
            text: "Ir al Login", 
            onPress: () => router.push('/PaginasPublicas/login')
          }
        ]
      );
    } catch (error) {
      Alert.alert("Error", "Ocurrió un error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[colors.gradient.start, colors.gradient.middle, colors.gradient.end]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          {/* Icono */}
          <View style={styles.iconContainer}>
            <Ionicons 
              name={verified ? "checkmark-circle" : "mail-unread"} 
              size={80} 
              color={verified ? colors.status.success : colors.accent.primary} 
            />
          </View>

          {/* Título */}
          <Text style={styles.title}>
            {verified ? "¡Correo Verificado!" : "Verifica tu correo"}
          </Text>

          {/* Descripción */}
          <Text style={styles.description}>
            {verified 
              ? "Tu cuenta ha sido verificada exitosamente."
              : `Hemos enviado un correo de verificación a:\n${email || 'tu correo electrónico'}`
            }
          </Text>

          {!verified && (
            <>
              <Text style={styles.instructions}>
                Revisa tu bandeja de entrada y haz clic en el enlace de verificación para activar tu cuenta.
              </Text>

              {/* Card de acciones */}
              <View style={styles.card}>
                {/* Botón Verificar */}
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleCheckVerification}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.background.primary} />
                  ) : (
                    <>
                      <Ionicons name="refresh" size={20} color={colors.background.primary} />
                      <Text style={styles.primaryButtonText}>Ya verifiqué mi correo</Text>
                    </>
                  )}
                </TouchableOpacity>

                {/* Botón Reenviar */}
                <TouchableOpacity
                  style={[styles.secondaryButton, countdown > 0 && styles.buttonDisabled]}
                  onPress={handleResendVerification}
                  disabled={loading || countdown > 0}
                >
                  <Ionicons name="paper-plane" size={20} color={colors.accent.primary} />
                  <Text style={styles.secondaryButtonText}>
                    {countdown > 0 ? `Reenviar en ${countdown}s` : "Reenviar correo"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Tip */}
              <View style={styles.tipContainer}>
                <Ionicons name="bulb-outline" size={18} color={colors.status.warning} />
                <Text style={styles.tipText}>
                  ¿No lo encuentras? Revisa la carpeta de spam.
                </Text>
              </View>
            </>
          )}

          {/* Botón volver */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.push('/PaginasPublicas/login')}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text.secondary} />
            <Text style={styles.backButtonText}>Volver al inicio de sesión</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 24,
  },
  instructions: {
    fontSize: 14,
    color: colors.text.muted,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: colors.background.card,
    borderRadius: 16,
    padding: 20,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border.light,
    marginBottom: 20,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.accent.primary,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  primaryButtonText: {
    color: colors.background.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.background.input,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.accent.primary,
  },
  secondaryButtonText: {
    color: colors.accent.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(234, 179, 8, 0.1)',
    padding: 12,
    borderRadius: 10,
    marginBottom: 24,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: colors.status.warning,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  backButtonText: {
    color: colors.text.secondary,
    fontSize: 15,
  },
});
