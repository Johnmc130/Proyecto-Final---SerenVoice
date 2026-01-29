import React, { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';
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
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { useAuth } from '../../../hooks/useAuth';
import { colors } from '../../../constants/theme';
import { API_URL, GOOGLE_CLIENT_ID } from '../../../constants';

// Completar la autenticación web
WebBrowser.maybeCompleteAuthSession();

// Configuración de Google OAuth
const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

export default function Register() {
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [genero, setGenero] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [edad, setEdad] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profileImage, setProfileImage] = useState<any>(null);
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);

  // Configurar Google Auth Request con el mismo flujo que web
  const redirectUri = AuthSession.makeRedirectUri({
    useProxy: true, // Usar el proxy de Expo
  });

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
      console.log('[GOOGLE REGISTER] Iniciando registro');
      
      // Obtener información básica del usuario (igual que web)
      const userInfoResponse = await fetch(
        'https://www.googleapis.com/oauth2/v3/userinfo',
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const userInfo = await userInfoResponse.json();
      
      // Obtener información extendida usando People API
      let peopleData = { birthdays: [], genders: [] };
      try {
        const peopleResponse = await fetch(
          'https://people.googleapis.com/v1/people/me?personFields=birthdays,genders',
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        peopleData = await peopleResponse.json();
      } catch (err) {
        console.log('[GOOGLE REGISTER] No se pudo obtener información extendida');
      }
      
      // Procesar fecha de nacimiento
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
      
      // Procesar género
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
      
      console.log('[GOOGLE REGISTER] Enviando datos al backend');
      
      const res = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(googleData),
      });
      
      const data = await res.json();
      
      if (data.success && data.data?.token) {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem('token', data.data.token);
        if (data.data.user) {
          await AsyncStorage.setItem('user', JSON.stringify(data.data.user));
        }
        
        // Verificar si el perfil está completo
        if (!data.data.user.edad || !data.data.user.genero) {
          console.log('[GOOGLE REGISTER] Perfil incompleto');
          Alert.alert(
            'Completa tu perfil',
            'Por favor completa tu información de perfil para continuar',
            [{ text: 'OK', onPress: () => router.replace('/PaginaUsuario/EditarPerfil') }]
          );
          return;
        }
        
        router.replace('/PaginaUsuario/Dashboard');
      } else {
        Alert.alert('Error', data.error || 'Error al registrar con Google');
      }
    } catch (err) {
      console.error('Google auth error:', err);
      Alert.alert('Error', 'No se pudo completar la autenticación');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleRegister = async () => {
    // Log para depuración: mostrar el objeto de la imagen seleccionada
    if (profileImage) {
      console.log('🟢 profileImage:', profileImage);
      if (profileImage.uri && profileImage.uri.startsWith('blob:')) {
        console.warn('⚠️ Estás usando la app en modo web. El registro de imagen solo funciona en emulador o dispositivo físico.');
      } else if (profileImage.uri && profileImage.uri.startsWith('file:')) {
        console.log('✅ La uri de la imagen es local y válida para backend:', profileImage.uri);
      } else {
        console.warn('❓ La uri de la imagen no es reconocida:', profileImage.uri);
      }
    }
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre es requerido');
      return;
    }
    if (!apellido.trim()) {
      Alert.alert('Error', 'El apellido es requerido');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Error', 'Correo inválido');
      return;
    }
    if (!password || password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      let response;
      if (profileImage && profileImageUri) {
        const formData = new FormData();
        formData.append('nombre', nombre.trim());
        formData.append('apellido', apellido.trim());
        formData.append('correo', email.trim().toLowerCase());
        formData.append('contrasena', password);
        if (genero)
          formData.append('genero',
            genero === 'masculino' ? 'M' : genero === 'femenino' ? 'F' : genero === 'otro' ? 'O' : '');
        formData.append('fecha_nacimiento', convertirFecha(fechaNacimiento) || '');
        if (edad) formData.append('edad', edad);
        formData.append('auth_provider', 'local');

        // Asegurar campos correctos para la imagen
        const imageName = profileImage.fileName || profileImage.uri?.split('/').pop() || 'profile.jpg';
        const imageType = profileImage.mimeType || profileImage.type || 'image/jpeg';
        formData.append('foto_perfil', {
          uri: profileImage.uri,
          name: imageName,
          type: imageType,
        } as unknown as Blob);

        // Debug: mostrar el objeto imagen
        console.log('🖼️ Imagen enviada:', { uri: profileImage.uri, name: imageName, type: imageType });
        response = await register(formData, true);
      } else {
        const registerData = {
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          correo: email.trim().toLowerCase(),
          contrasena: password,
          genero:
            genero === 'masculino'
              ? 'M'
              : genero === 'femenino'
              ? 'F'
              : genero === 'otro'
              ? 'O'
              : undefined,
          fecha_nacimiento: convertirFecha(fechaNacimiento),
          edad: edad ? parseInt(edad) : undefined,
          foto_perfil: undefined,
          auth_provider: 'local',
        };
        response = await register(registerData);
      }
      Alert.alert(
        '✅ Registro exitoso',
        'Te hemos enviado un correo de verificación. Por favor revisa tu bandeja de entrada.',
        [{ text: 'Verificar Email', onPress: () => router.push(`/PaginasPublicas/VerificarEmail?email=${encodeURIComponent(email)}`) }]
      );
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'No se pudo completar el registro');
    } finally {
      setLoading(false);
    }
  };

  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Permiso requerido', 'Se necesita permiso para acceder a tus fotos');
      return;
    }
    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      setProfileImage(pickerResult.assets[0]);
      setProfileImageUri(pickerResult.assets[0].uri);
    }
  };

  const handleGoogleRegister = async () => {
    if (!GOOGLE_CLIENT_ID) {
      Alert.alert("Configuración", "Google Sign-In no está configurado");
      return;
    }
    setGoogleLoading(true);
    await promptAsync();
  };

  const handleFechaChange = (text: string) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length > 8) {
      cleaned = cleaned.substring(0, 8);
    }
    let formatted = cleaned;
    if (cleaned.length >= 3) {
      formatted = `${cleaned.substring(0, 2)}/${cleaned.substring(2)}`;
    }
    if (cleaned.length >= 5) {
      formatted = `${cleaned.substring(0, 2)}/${cleaned.substring(2, 4)}/${cleaned.substring(4)}`;
    }
    setFechaNacimiento(formatted);
    if (cleaned.length === 8) {
      const dia = parseInt(cleaned.substring(0, 2));
      const mes = parseInt(cleaned.substring(2, 4));
      const anio = parseInt(cleaned.substring(4, 8));
      const hoy = new Date();
      const nacimiento = new Date(anio, mes - 1, dia);
      if (nacimiento <= hoy) {
        let edadCalculada = hoy.getFullYear() - nacimiento.getFullYear();
        const m = hoy.getMonth() - nacimiento.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
          edadCalculada--;
        }
        setEdad(edadCalculada.toString());
      }
    } else {
      setEdad('');
    }
  };

  const convertirFecha = (fecha: string): string | undefined => {
    if (!fecha || fecha.length !== 10) return undefined;
    const [dia, mes, anio] = fecha.split('/');
    return `${anio}-${mes}-${dia}`;
  };

  return (
    <LinearGradient colors={[colors.gradient.start, colors.gradient.middle, colors.gradient.end]} style={styles.gradient}>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <View style={styles.header}>
              <View style={styles.iconCircle}>
                <Ionicons name="person-add" size={40} color="#fff" />
              </View>
              <Text style={styles.title}>Crear Cuenta</Text>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="person-outline" size={18} color={colors.accent.primary} style={styles.sectionIcon} />
                <Text style={styles.sectionTitle}>Datos personales</Text>
              </View>
              <View style={styles.inputGroup}>
                <Ionicons name="person-outline" size={18} color={colors.text.secondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Nombre"
                  placeholderTextColor={colors.text.muted}
                  value={nombre}
                  onChangeText={setNombre}
                  editable={!loading && !googleLoading}
                />
              </View>
              <View style={styles.inputGroup}>
                <Ionicons name="person-outline" size={18} color={colors.text.secondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Apellido"
                  placeholderTextColor={colors.text.muted}
                  value={apellido}
                  onChangeText={setApellido}
                  editable={!loading && !googleLoading}
                />
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="image-outline" size={18} color={colors.accent.primary} style={styles.sectionIcon} />
                <Text style={styles.sectionTitle}>Foto de perfil (opcional)</Text>
              </View>
              <TouchableOpacity style={styles.photoButton} onPress={handlePickImage}>
                <Text style={styles.photoButtonText}>Seleccionar foto</Text>
              </TouchableOpacity>
              {profileImageUri ? (
                <View style={styles.imagePreviewContainer}>
                  <Image source={{ uri: profileImageUri }} style={styles.imagePreview} />
                </View>
              ) : null}
              <Text style={styles.photoNote}>Formato: JPG, PNG, GIF o WebP (max 5MB)</Text>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="mail-outline" size={18} color={colors.accent.primary} style={styles.sectionIcon} />
                <Text style={styles.sectionTitle}>Datos de contacto</Text>
              </View>
              <View style={styles.inputGroup}>
                <Ionicons name="mail-outline" size={18} color={colors.text.secondary} style={styles.inputIcon} />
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
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="lock-closed-outline" size={18} color={colors.accent.primary} style={styles.sectionIcon} />
                <Text style={styles.sectionTitle}>Seguridad</Text>
              </View>
              <View style={styles.inputGroup}>
                <Ionicons name="lock-closed-outline" size={18} color={colors.text.secondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Contraseña (mínimo 6 caracteres)"
                  placeholderTextColor={colors.text.muted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  editable={!loading && !googleLoading}
                />
                <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={18} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>
              <View style={styles.inputGroup}>
                <Ionicons name="lock-closed-outline" size={18} color={colors.text.secondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Confirmar contraseña"
                  placeholderTextColor={colors.text.muted}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  editable={!loading && !googleLoading}
                />
                <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <Ionicons name={showConfirmPassword ? "eye-outline" : "eye-off-outline"} size={18} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="information-circle-outline" size={18} color={colors.accent.primary} style={styles.sectionIcon} />
                <Text style={styles.sectionTitle}>Información adicional</Text>
              </View>
              <View style={styles.subLabelContainer}>
                <Ionicons name="male-female-outline" size={14} color={colors.text.secondary} style={styles.subLabelIcon} />
                <Text style={styles.subLabel}>Género</Text>
              </View>
              <View style={styles.genderRow}>
                <TouchableOpacity
                  style={[styles.genderButton, genero === 'masculino' && styles.genderButtonActive]}
                  onPress={() => setGenero('masculino')}
                  disabled={loading || googleLoading}
                >
                  <Ionicons name="male" size={18} color={genero === 'masculino' ? colors.background.primary : colors.text.primary} style={styles.genderIcon} />
                  <Text style={[styles.genderButtonText, genero === 'masculino' && styles.genderButtonTextActive]}>Masculino</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.genderButton, genero === 'femenino' && styles.genderButtonActive]}
                  onPress={() => setGenero('femenino')}
                  disabled={loading || googleLoading}
                >
                  <Ionicons name="female" size={18} color={genero === 'femenino' ? colors.background.primary : colors.text.primary} style={styles.genderIcon} />
                  <Text style={[styles.genderButtonText, genero === 'femenino' && styles.genderButtonTextActive]}>Femenino</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.genderButton, genero === 'otro' && styles.genderButtonActive]}
                  onPress={() => setGenero('otro')}
                  disabled={loading || googleLoading}
                >
                  <Ionicons name="transgender" size={18} color={genero === 'otro' ? colors.background.primary : colors.text.primary} style={styles.genderIcon} />
                  <Text style={[styles.genderButtonText, genero === 'otro' && styles.genderButtonTextActive]}>Otro</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.subLabelContainer}>
                <Ionicons name="calendar-outline" size={14} color={colors.text.secondary} style={styles.subLabelIcon} />
                <Text style={styles.subLabel}>Fecha de nacimiento</Text>
              </View>
              <View style={styles.inputGroup}>
                <Ionicons name="calendar-outline" size={18} color={colors.text.secondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="dd/mm/aaaa"
                  placeholderTextColor={colors.text.muted}
                  value={fechaNacimiento}
                  onChangeText={handleFechaChange}
                  keyboardType="numeric"
                  maxLength={10}
                  editable={!loading && !googleLoading}
                />
                {fechaNacimiento.length === 10 ? <Ionicons name="calendar" size={18} color={colors.accent.primary} style={styles.inputIcon} /> : null}
              </View>
              {edad ? (
                <View style={styles.inputGroup}>
                  <Ionicons name="time-outline" size={18} color={colors.text.secondary} style={styles.inputIcon} />
                  <TextInput style={[styles.input, { color: colors.accent.primary }]} value={`${edad} años`} editable={false} />
                </View>
              ) : null}
            </View>

            <TouchableOpacity
              style={[styles.registerButton, (loading || googleLoading) && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={loading || googleLoading}
            >
              {loading ? <ActivityIndicator color={colors.background.primary} /> : <Text style={styles.registerButtonText}>Registrarse</Text>}
            </TouchableOpacity>

            {/* Google Button - Temporalmente deshabilitado
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>o</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity 
              style={[styles.googleButton, googleLoading && styles.buttonDisabled]} 
              onPress={handleGoogleRegister} 
              disabled={loading || googleLoading}
            >
              {googleLoading ? (
                <ActivityIndicator color={colors.text.primary} />
              ) : (
                <>
                  <Ionicons name="logo-google" size={18} color={colors.text.primary} style={styles.googleIcon} />
                  <Text style={styles.googleButtonText}>Continuar con Google</Text>
                </>
              )}
            </TouchableOpacity>
            */}

            <View style={styles.footer}>
              <Text style={styles.footerText}>¿Ya tienes una cuenta? </Text>
              <TouchableOpacity onPress={() => router.push('/PaginasPublicas/login')}>
                <Text style={styles.linkText}>Inicia sesión</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.copyright}>© 2025 SerenVoice — Todos los derechos reservados</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingTop: 30 },
  card: { 
    backgroundColor: colors.background.card, 
    borderRadius: 20, 
    padding: 25, 
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  header: { alignItems: 'center', marginBottom: 25 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: colors.accent.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: colors.text.primary },
  section: { marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  sectionIcon: { marginRight: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: colors.text.primary },
  subLabelContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, marginTop: 5 },
  subLabelIcon: { marginRight: 6 },
  subLabel: { fontSize: 13, color: colors.text.secondary },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.input,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 50,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, color: colors.text.primary, fontSize: 15 },
  eyeIcon: { padding: 5 },
  photoButton: { 
    backgroundColor: colors.accent.primary, 
    paddingVertical: 12, 
    borderRadius: 10, 
    alignItems: 'center', 
    marginBottom: 8 
  },
  photoButtonText: { color: colors.background.primary, fontSize: 14, fontWeight: '600' },
  photoNote: { fontSize: 11, color: colors.text.muted, textAlign: 'center' },
  imagePreviewContainer: { alignItems: 'center', marginVertical: 8 },
  imagePreview: { width: 80, height: 80, borderRadius: 40, borderWidth: 2, borderColor: colors.accent.primary },
  genderRow: { flexDirection: 'row', marginBottom: 15 },
  genderButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.input,
    paddingVertical: 12,
    borderRadius: 10,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  genderIcon: { marginRight: 5 },
  genderButtonActive: { backgroundColor: colors.accent.primary, borderColor: colors.accent.primary },
  genderButtonText: { color: colors.text.primary, fontSize: 12, fontWeight: '600' },
  genderButtonTextActive: { color: colors.background.primary },
  registerButton: { 
    backgroundColor: colors.accent.primary, 
    paddingVertical: 15, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginTop: 10 
  },
  registerButtonText: { color: colors.background.primary, fontSize: 16, fontWeight: 'bold' },
  buttonDisabled: { opacity: 0.6 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border.light },
  dividerText: { color: colors.text.secondary, paddingHorizontal: 15, fontSize: 14 },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.input,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  googleIcon: { marginRight: 10 },
  googleButtonText: { color: colors.text.primary, fontSize: 15, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { color: colors.text.secondary, fontSize: 14 },
  linkText: { color: colors.accent.primary, fontSize: 14, fontWeight: '600' },
  copyright: { color: colors.text.muted, fontSize: 12, textAlign: 'center', marginTop: 10 },
});