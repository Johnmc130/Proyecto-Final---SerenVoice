import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { useAuth } from "../../../hooks/useAuth";
import { colors } from "../../../constants/theme";
import { API_URL, GOOGLE_CLIENT_ID } from "../../../constants";

// Completar la autenticación web
WebBrowser.maybeCompleteAuthSession();

// Configuración de Google OAuth
const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

export default function Login() {
  const router = useRouter();
  const { login, loading, error } = useAuth();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Configurar Google Auth Request con el mismo flujo que web
  const redirectUri = AuthSession.makeRedirectUri({
    useProxy: true, // Usar el proxy de Expo para evitar configurar redirect URIs
  });
  
  console.log('🔗 Google OAuth Redirect URI:', redirectUri);

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: GOOGLE_CLIENT_ID || '',
      scopes: [
        'openid',
        'profile',
        'email',
        'https://www.googleapis.com/auth/user.birthday.read',
        'https://www.googleapis.com/auth/user.gender.read'
      ],
      redirectUri,
      responseType: AuthSession.ResponseType.Token,
    },
    discovery
  );

  // Manejar respuesta de Google
  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      if (authentication?.accessToken) {
        handleGoogleAuth(authentication.accessToken);
      }
    } else if (response?.type === 'error') {
      console.error('Google OAuth error:', response.error);
      Alert.alert('Error', 'No se pudo completar la autenticación con Google');
      setGoogleLoading(false);
    }
  }, [response]);

  const handleGoogleAuth = async (accessToken: string) => {
    try {
      setGoogleLoading(true);
      console.log('[GOOGLE LOGIN] Iniciando autenticación');
      
      // Obtener información básica del usuario (igual que web)
      const userInfoResponse = await fetch(
        'https://www.googleapis.com/oauth2/v3/userinfo',
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const userInfo = await userInfoResponse.json();
      
      // Obtener información extendida (fecha de nacimiento y género) usando People API
      let peopleData = { birthdays: [], genders: [] };
      try {
        const peopleResponse = await fetch(
          'https://people.googleapis.com/v1/people/me?personFields=birthdays,genders',
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        peopleData = await peopleResponse.json();
        console.log('[GOOGLE LOGIN] Información extendida obtenida');
      } catch (err) {
        console.log('[GOOGLE LOGIN] No se pudo obtener información extendida');
      }
      
      // Procesar fecha de nacimiento (igual que web)
      let fechaNacimiento = null;
      if (peopleData.birthdays && peopleData.birthdays.length > 0) {
        const birthday = peopleData.birthdays.find((b: any) => b.date?.year) || peopleData.birthdays[0];
        if (birthday.date) {
          const { year, month, day } = birthday.date;
          if (year && month && day) {
            fechaNacimiento = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          }
        }
      }
      
      // Procesar género (igual que web)
      let genero = null;
      if (peopleData.genders && peopleData.genders.length > 0) {
        const gender = peopleData.genders.find((g: any) => g.metadata?.primary) || peopleData.genders[0];
        if (gender.value) {
          const genderMap: any = { 'male': 'M', 'female': 'F', 'other': 'O', 'unknown': null };
          genero = genderMap[gender.value.toLowerCase()] || null;
        }
      }
      
      // Preparar datos exactamente como la web
      const googleData = {
        google_uid: userInfo.sub,
        correo: userInfo.email,
        nombre: userInfo.given_name || userInfo.name || '',
        apellido: userInfo.family_name || '',
        foto_perfil: userInfo.picture || '',
        fecha_nacimiento: fechaNacimiento,
        genero: genero
      };
      
      console.log('[GOOGLE LOGIN] Enviando datos al backend');
      
      const res = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(googleData),
      });
      
      const data = await res.json();
      
      if (data.success && data.data?.token) {
        // Guardar token y navegar
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem('token', data.data.token);
        if (data.data.user) {
          await AsyncStorage.setItem('user', JSON.stringify(data.data.user));
        }
        
        // Verificar si el perfil está completo (igual que web)
        if (!data.data.user.edad || !data.data.user.genero) {
          console.log('[GOOGLE LOGIN] Perfil incompleto');
          Alert.alert(
            'Completa tu perfil',
            'Por favor completa tu información de perfil para continuar',
            [{ text: 'OK', onPress: () => router.replace('/PaginaUsuario/EditarPerfil') }]
          );
          return;
        }
        
        router.replace('/PaginaUsuario/Dashboard');
      } else {
        Alert.alert('Error', data.error || 'Error al iniciar sesión con Google');
      }
    } catch (err) {
      console.error('Google auth error:', err);
      Alert.alert('Error', 'No se pudo completar la autenticación');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Por favor, completa todos los campos");
      return;
    }

    if (!email.includes("@")) {
      Alert.alert("Error", "Por favor, ingresa un correo válido");
      return;
    }

    const result = await login({
      correo: email,
      contrasena: password,
    });

    if (result.success) {
      router.replace("/PaginaUsuario/Dashboard");
    } else if (result.requiresVerification) {
      Alert.alert(
        "Verificación requerida",
        "Por favor, verifica tu correo electrónico antes de iniciar sesión.",
        [
          { text: "OK" },
          { 
            text: "Reenviar verificación", 
            onPress: () => router.push(`/PaginasPublicas/VerificarEmail?email=${encodeURIComponent(email)}`)
          }
        ]
      );
    } else {
      Alert.alert("Error", error || "Credenciales incorrectas");
    }
  };

  const handleGoogleLogin = async () => {
    if (!GOOGLE_CLIENT_ID) {
      Alert.alert("Configuración", "Google Sign-In no está configurado");
      return;
    }
    setGoogleLoading(true);
    await promptAsync();
  };

  return (
    <LinearGradient
      colors={[colors.gradient.start, colors.gradient.middle, colors.gradient.end]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Logo y Título */}
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <Ionicons name="mic" size={50} color="#fff" />
            </View>
            <Text style={styles.brandName}>SerenVoice</Text>
          </View>

          {/* Login Card */}
          <View style={styles.loginCard}>
            <Text style={styles.loginTitle}>Iniciar Sesión</Text>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Ionicons name="mail-outline" size={20} color={colors.text.secondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Correo electrónico"
                placeholderTextColor={colors.text.muted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading && !googleLoading}
              />
            </View>

            {/* Contraseña */}
            <View style={styles.inputGroup}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.text.secondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Contraseña"
                placeholderTextColor={colors.text.muted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!loading && !googleLoading}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons 
                  name={showPassword ? "eye-outline" : "eye-off-outline"} 
                  size={20} 
                  color={colors.text.secondary} 
                />
              </TouchableOpacity>
            </View>

            {/* Botón Login */}
            <TouchableOpacity
              style={[styles.loginButton, (loading || googleLoading) && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={loading || googleLoading}
            >
              {loading ? (
                <ActivityIndicator color={colors.background.primary} />
              ) : (
                <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
              )}
            </TouchableOpacity>

            {/* ¿Olvidaste tu contraseña? */}
            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>

            {/* Google Button - Temporalmente deshabilitado
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>o</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={[styles.googleButton, googleLoading && styles.buttonDisabled]}
              onPress={handleGoogleLogin}
              disabled={loading || googleLoading}
            >
              {googleLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="logo-google" size={20} color="#fff" />
                  <Text style={styles.googleButtonText}>Continuar con Google</Text>
                </>
              )}
            </TouchableOpacity>
            */}

            {/* Registrarse */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>¿No tienes una cuenta? </Text>
              <TouchableOpacity onPress={() => router.push("/PaginasPublicas/register")}>
                <Text style={styles.linkText}>Regístrate</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Copyright */}
          <Text style={styles.copyright}>
            © 2025 SerenVoice — Todos los derechos reservados.
          </Text>
        </ScrollView>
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
  },
  scrollContent: {
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
  },

  // Header
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: colors.accent.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  brandName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text.primary,
    letterSpacing: 1,
  },

  // Login Card
  loginCard: {
    backgroundColor: colors.background.card,
    borderRadius: 20,
    padding: 30,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  loginTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 30,
  },

  // Inputs
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.input,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    height: 50,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: colors.text.primary,
    fontSize: 15,
  },
  eyeIcon: {
    padding: 5,
  },

  // Botones
  loginButton: {
    backgroundColor: colors.accent.primary,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: {
    color: colors.background.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.6,
  },

  // Olvidaste contraseña
  forgotPassword: {
    alignItems: 'center',
    marginTop: 15,
  },
  forgotPasswordText: {
    color: colors.accent.primary,
    fontSize: 14,
  },

  // Divider
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 25,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border.light,
  },
  dividerText: {
    color: colors.text.secondary,
    paddingHorizontal: 15,
    fontSize: 14,
  },

  // Google Button
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.background.input,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  googleButtonText: {
    color: colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },
  footerText: {
    color: colors.text.secondary,
    fontSize: 14,
  },
  linkText: {
    color: colors.accent.primary,
    fontSize: 14,
    fontWeight: '600',
  },

  // Copyright
  copyright: {
    color: colors.text.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 30,
  },
});