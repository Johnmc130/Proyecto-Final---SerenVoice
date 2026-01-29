import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  Animated,
  Easing,
  Dimensions,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Audio } from "expo-av";
import { useAuth } from "../../../hooks/useAuth";
import { useActividadGrupal } from "../../../hooks/useActividadGrupal";
import { colors } from "../../../constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// 🌟 Frases motivacionales para mostrar mientras esperan
const FRASES_MOTIVACIONALES = [
  "🌟 Respirar juntos nos conecta",
  "💪 La unión hace la fuerza emocional",
  "🌈 Cada voz cuenta en este grupo",
  "🧘 Un momento de calma para todos",
  "🌻 Juntos construimos bienestar",
  "✨ Tu participación es valiosa",
  "🤝 Conectados por el bienestar",
  "🌊 Fluye con el grupo",
  "💜 Comparte tu energía positiva",
  "🎯 Enfocados en crecer juntos",
];

export default function ActividadDetalle() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  
  const {
    actividadActual,
    participantes,
    resultado,
    loading,
    error,
    obtenerActividad,
    iniciarActividad,
    marcarConectado,
    enviarAnalisis,
    obtenerParticipantes,
    obtenerResultado,
    setActividadActual,
  } = useActividadGrupal();

  const [iniciando, setIniciando] = useState(false);
  const [grabando, setGrabando] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [tiempoGrabacion, setTiempoGrabacion] = useState(0);
  const [enviandoNotificaciones, setEnviandoNotificaciones] = useState(false);
  const [notificacionesEnviadas, setNotificacionesEnviadas] = useState(false);
  const [puedeReenviar, setPuedeReenviar] = useState(true); // Permitir reenviar después de timeout
  const [analizando, setAnalizando] = useState(false); // Nuevo estado para mostrar análisis en progreso
  const [progresoAnalisis, setProgresoAnalisis] = useState(0); // Progreso del análisis (0-100)
  const [mostrarResultados, setMostrarResultados] = useState(false); // Modal de resultados grupales
  const [mostrarResultadoIndividual, setMostrarResultadoIndividual] = useState(false); // Pantalla de resultado individual
  const [resultadoIndividual, setResultadoIndividual] = useState<any>(null); // Datos del análisis individual
  const [esperandoResultados, setEsperandoResultados] = useState(false); // Esperando a que todos completen
  
  // 🌟 Estados para animaciones y frases motivacionales
  const [fraseActual, setFraseActual] = useState(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // 🔍 Debug: Monitor cambios en mostrarResultados
  useEffect(() => {
    console.log('🔍 mostrarResultados cambió a:', mostrarResultados);
    if (mostrarResultados) {
      console.log('🔍 resultado existe:', !!resultado);
      console.log('🔍 resultado.emociones_promedio:', resultado?.emociones_promedio);
    }
  }, [mostrarResultados]);
  const waveAnim = useRef(new Animated.Value(0)).current; // Nueva animación para ondas de audio

  // ✅ Cargar actividad por ID al montar
  useEffect(() => {
    if (id) {
      console.log(`🔄 Cargando actividad con ID: ${id}`);
      obtenerActividad(Number(id));
    }
  }, [id, obtenerActividad]);

  // ✅ Cargar participantes cuando tenemos la actividad (solo una vez cuando carga)
  useEffect(() => {
    if (actividadActual && actividadActual.id_grupo) {
      console.log(`👥 Cargando participantes del grupo ${actividadActual.id_grupo}`);
      obtenerParticipantes(actividadActual.id_actividad, actividadActual.id_grupo);
    }
  }, [actividadActual?.id_actividad, actividadActual?.id_grupo, obtenerParticipantes]);

  // 🔄 Auto-refresh cuando se regresa a la pantalla (después de gestionar participantes)
  useFocusEffect(
    useCallback(() => {
      if (id) {
        console.log('📱 ActividadDetalle: Pantalla enfocada, recargando datos...');
        obtenerActividad(Number(id));
        
        // Recargar participantes si ya tenemos la actividad
        if (actividadActual && actividadActual.id_grupo) {
          obtenerParticipantes(Number(id), actividadActual.id_grupo);
        }
      }
    }, [id, actividadActual?.id_grupo, obtenerActividad, obtenerParticipantes])
  );

  // Timer de grabación
  useEffect(() => {
    if (!grabando) return;
    const interval = setInterval(() => {
      setTiempoGrabacion((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [grabando]);

  // 🌟 Animación de pulso para indicador de espera
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  // 🌟 Rotación suave para ícono de espera
  useEffect(() => {
    const rotate = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    rotate.start();
    return () => rotate.stop();
  }, []);

  // 🌟 Cambiar frases motivacionales cada 5 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setFraseActual((prev) => (prev + 1) % FRASES_MOTIVACIONALES.length);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // 🎤 Animación de ondas de audio durante grabación
  useEffect(() => {
    if (grabando) {
      const waveAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(waveAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(waveAnim, {
            toValue: 0,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      waveAnimation.start();
      return () => waveAnimation.stop();
    }
  }, [grabando]);

  // ✅ Mostrar error si no se encuentra la actividad
  if (error && !loading && !actividadActual) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={60} color="#e74c3c" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Helper para verificar si todos los participantes están conectados
  const todosConectados = () => {
    if (!participantes || participantes.length === 0) return false;
    return participantes.every(
      (p) => p.estado === 'conectado' || p.estado === 'completado'
    );
  };

  const handleEnviarNotificaciones = async () => {
    if (!actividadActual) return;

    // Verificar que hay participantes
    if (totalParticipantes === 0) {
      Alert.alert(
        "⚠️ Sin Participantes",
        "Primero debes agregar participantes a la actividad. Usa el botón 'Gestionar Participantes'.",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      setEnviandoNotificaciones(true);
      setPuedeReenviar(false);
      console.log("📨 Enviando notificaciones:", actividadActual.id_actividad);

      const result = await iniciarActividad(actividadActual.id_actividad);

      if (result) {
        setNotificacionesEnviadas(true);
        Alert.alert(
          "✅ ¡Notificaciones Enviadas!",
          `Se enviaron ${result.notificaciones_enviadas || 0} notificaciones a los participantes`,
          [{ text: "OK" }]
        );
        // Recargar actividad para actualizar estado
        const actividadActualizada = await obtenerActividad(actividadActual.id_actividad);
        if (actividadActualizada) {
          setActividadActual(actividadActualizada);
        }
        // Recargar participantes
        obtenerParticipantes(actividadActual.id_actividad, actividadActual.id_grupo);
        
        // Permitir reenviar después de 30 segundos
        setTimeout(() => {
          setPuedeReenviar(true);
        }, 30000);
      }
    } catch (error: any) {
      console.error("❌ Error:", error);
      Alert.alert("Error", "No se pudieron enviar las notificaciones");
      setPuedeReenviar(true); // Permitir reintentar si hubo error
    } finally {
      setEnviandoNotificaciones(false);
    }
  };

  const handleConectarme = async () => {
    if (!actividadActual) return;

    try {
      console.log("🔌 Conectándome a la actividad:", actividadActual.id_actividad);
      await marcarConectado(actividadActual.id_actividad);
      
      Alert.alert(
        "✅ Conectado",
        "Te has conectado exitosamente. Esperando a que todos se conecten...",
        [{ text: "OK" }]
      );
      
      // Recargar participantes para actualizar el estado
      obtenerParticipantes(actividadActual.id_actividad, actividadActual.id_grupo);
    } catch (error: any) {
      console.error("❌ Error al conectarse:", error);
      Alert.alert("Error", "No se pudo conectar a la actividad");
    }
  };

  const handleIniciarActividad = async () => {
    if (!actividadActual) return;

    // Verificar que todos estén conectados
    if (!todosConectados()) {
      Alert.alert(
        "⚠️ Espera",
        "No todos los participantes están conectados. Espera a que todos se conecten antes de iniciar.",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      setIniciando(true);
      console.log("🚀 Iniciando actividad con todos conectados:", actividadActual.id_actividad);

      Alert.alert(
        "✅ ¡Actividad Iniciada!",
        "Todos pueden empezar a grabar sus análisis",
        [{ text: "OK" }]
      );
    } catch (error: any) {
      console.error("❌ Error:", error);
      Alert.alert("Error", "No se pudo iniciar la actividad");
    } finally {
      setIniciando(false);
    }
  };

  const requestAudioPermission = async () => {
    try {
      // Usar expo-av para permisos (funciona en iOS, Android y Web)
      const { status } = await Audio.requestPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          "Permiso Requerido",
          "SerenVoice necesita acceso al micrófono para analizar tu voz. Por favor, habilita el permiso en la configuración.",
          [{ text: "OK" }]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error("❌ Error solicitando permisos:", error);
      return false;
    }
  };

  const iniciarGrabacion = async () => {
    try {
      console.log("🎤 Iniciando grabación...");

      // Solicitar permiso de audio
      const hasPermission = await requestAudioPermission();
      if (!hasPermission) {
        return;
      }

      // Configurar modo de audio
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync({
        android: {
          extension: '.m4a',
          outputFormat: Audio.AndroidOutputFormat.MPEG_4,
          audioEncoder: Audio.AndroidAudioEncoder.AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
          audioQuality: Audio.IOSAudioQuality.HIGH,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        web: {
          mimeType: 'audio/webm',
          bitsPerSecond: 128000,
        },
      });
      await recording.startAsync();

      setRecording(recording);
      setGrabando(true);
      setTiempoGrabacion(0);
      
      // Marcar como conectado al iniciar grabación
      if (actividadActual) {
        await marcarConectado(actividadActual.id_actividad);
      }

      console.log("✅ Grabación iniciada");
    } catch (error) {
      console.error("❌ Error:", error);
      Alert.alert("Error", "No se pudo iniciar la grabación");
    }
  };

  const detenerGrabacion = async () => {
    if (!recording || !actividadActual) return;

    try {
      console.log("⏹️ Deteniendo grabación...");
      setGrabando(false);

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        setAnalizando(true);
        setProgresoAnalisis(0);
        console.log("📤 Enviando análisis...");

        // Simular progreso visual
        const progressInterval = setInterval(() => {
          setProgresoAnalisis(prev => Math.min(prev + 10, 90));
        }, 300);

        try {
          // Crear FormData
          const formData = new FormData();
          
          // Detectar extensión del archivo
          const fileExtension = uri.split('.').pop() || 'm4a';
          const mimeType = fileExtension === 'webm' ? 'audio/webm' : 'audio/m4a';
          const fileName = `audio.${fileExtension}`;
          
          if (Platform.OS === 'web') {
            // En web: Convertir URI a Blob
            console.log('🌐 Plataforma web: convirtiendo audio a Blob...');
            const response = await fetch(uri);
            const blob = await response.blob();
            formData.append('audio', blob, fileName);
          } else {
            // En nativo (iOS/Android): Usar URI directamente
            console.log('📱 Plataforma nativa: usando URI directamente...');
            formData.append('audio', {
              uri: uri,
              type: mimeType,
              name: fileName,
            } as any);
          }
          
          formData.append('duracion', tiempoGrabacion.toString());

          // Enviar usando el hook
          const result = await enviarAnalisis(
            actividadActual.id_actividad,
            formData as any, // Pasamos FormData en lugar de Blob
            tiempoGrabacion
          );

          clearInterval(progressInterval);
          setProgresoAnalisis(100);

          if (result) {
            console.log("✅ Análisis completado");
            console.log("📊 Todos completados:", result.todos_completados);
            console.log("📊 Resultado grupal en respuesta:", !!result.resultado_grupal);

            setAnalizando(false);
            
            // Guardar resultado individual
            setResultadoIndividual({
              emocion: result.emocion,
              nivel_estres: result.nivel_estres,
              nivel_ansiedad: result.nivel_ansiedad,
            });
            
            // Mostrar pantalla de resultado individual
            setMostrarResultadoIndividual(true);
            setEsperandoResultados(false);

            // Recargar participantes inmediatamente
            obtenerParticipantes(actividadActual.id_actividad, actividadActual.id_grupo);

            if (result.todos_completados) {
              console.log("🎉 ¡Todos completaron! Obteniendo resultado grupal...");
              
              // Obtener resultado grupal (sin transición automática)
              obtenerResultado(actividadActual.id_actividad).then((resultadoObtenido) => {
                console.log("📊 Resultado grupal obtenido:", !!resultadoObtenido);
                // No hacer nada más, solo dejar que el usuario cierre el modal
              }).catch((error) => {
                console.error("❌ Error obteniendo resultado grupal:", error);
              });
            } else {
              // Si no todos completaron, mostrar que estamos esperando
              const completados = participantes.filter(p => p.estado === 'completado').length;
              console.log(`⏳ Esperando a otros participantes... (${completados}/${participantes.length})`);
              setEsperandoResultados(true);
            }
          }
        } catch (error) {
          clearInterval(progressInterval);
          throw error;
        }
      }
    } catch (error) {
      console.error("❌ Error:", error);
      setAnalizando(false);
      Alert.alert("Error", "No se pudo procesar el audio");
    }
  };

  const mostrarResultadoGrupal = () => {
    if (!resultado) return;
    setMostrarResultados(true);
  };

  const formatearTiempo = (segundos: number) => {
    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    return `${min.toString().padStart(2, '0')}:${seg.toString().padStart(2, '0')}`;
  };

  const esFacilitador = actividadActual && user && user.id_usuario === actividadActual.id_creador;
  const conectadosCount = participantes.filter((p) => p.estado === 'conectado' || p.estado === 'completado').length;
  const completadosCount = participantes.filter((p) => p.estado === 'completado').length;
  const totalParticipantes = participantes.length;
  const todosConectadosCheck = conectadosCount >= totalParticipantes && totalParticipantes > 0;
  
  // Rotación interpolada
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (loading && !actividadActual) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={["#667eea", "#764ba2"]}
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={[styles.loadingText, { color: '#fff', marginTop: 16 }]}>
            Cargando detalles...
          </Text>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  if (!actividadActual) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={["#667eea", "#764ba2"]}
          style={{ flex: 1 }}
        >
          <View style={[styles.errorContainer, { flex: 1 }]}>
            <Ionicons name="alert-circle" size={60} color="#fff" />
            <Text style={[styles.errorText, { color: '#fff' }]}>
              Actividad no encontrada
            </Text>
            <TouchableOpacity
              style={[styles.backButton, { backgroundColor: colors.accent.primary }]}
              onPress={() => router.back()}
            >
              <Text style={[styles.backButtonText, { color: colors.background.primary }]}>Volver</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <LinearGradient
        colors={["#1e3c72", "#2a5298", "#4a90e2"]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>
              {actividadActual.titulo || actividadActual.nombre}
            </Text>
            <Text style={styles.headerSubtitle}>
              {actividadActual.estado?.toUpperCase()}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* CONTENIDO */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* ESTADO */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="information-circle" size={20} color={colors.accent.primary} />
            <Text style={styles.cardTitle}>Estado de la Actividad</Text>
          </View>

          <View style={styles.statusBox}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {actividadActual.estado === 'pendiente' && '⏳ Pendiente'}
                {actividadActual.estado === 'iniciada' && '▶️ Iniciada'}
                {actividadActual.estado === 'en_progreso' && '🔄 En Progreso'}
                {actividadActual.estado === 'finalizada' && '✅ Finalizada'}
              </Text>
            </View>
            {actividadActual.descripcion && (
              <Text style={styles.statusDesc}>{actividadActual.descripcion}</Text>
            )}
          </View>
        </View>

        {/* PARTICIPANTES */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="people-outline" size={20} color={colors.accent.primary} />
            <Text style={styles.cardTitle}>Participantes</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{completadosCount}</Text>
              <Text style={styles.statLabel}>Completados</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: '#10B981' }]}>{conectadosCount}</Text>
              <Text style={styles.statLabel}>Conectados</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{totalParticipantes}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
          </View>

          {/* 🌟 BARRA DE PROGRESO DE CONEXIÓN */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${totalParticipantes > 0 ? (conectadosCount / totalParticipantes) * 100 : 0}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {conectadosCount}/{totalParticipantes} conectados
            </Text>
          </View>

          <View style={styles.participantsList}>
            {participantes.length === 0 ? (
              <View style={styles.emptyParticipants}>
                <Ionicons name="people-outline" size={48} color="#9CA3AF" />
                <Text style={styles.emptyText}>No hay participantes</Text>
                <Text style={styles.emptyHint}>
                  {esFacilitador 
                    ? "Usa 'Gestionar Participantes' para agregar personas"
                    : "El facilitador aún no ha agregado participantes"}
                </Text>
              </View>
            ) : (
              participantes.map((p) => (
              <View key={p.id_participacion} style={styles.participantItem}>
                <Ionicons
                  name={
                    p.estado === 'completado'
                      ? "checkmark-circle"
                      : p.estado === 'conectado'
                      ? "radio-button-on"
                      : "radio-button-off"
                  }
                  size={20}
                  color={
                    p.estado === 'completado'
                      ? "#10B981"
                      : p.estado === 'conectado'
                      ? "#3B82F6"
                      : "#9CA3AF"
                  }
                />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.participantName}>
                    {p.nombre}
                    {p.id_usuario === user?.id_usuario && " (Tú)"}
                  </Text>
                  <Text style={styles.participantStatus}>
                    {p.estado === 'completado' && "✅ Completado"}
                    {p.estado === 'conectado' && "🟢 Conectado"}
                    {p.estado === 'pendiente' && "⏳ Esperando..."}
                  </Text>
                </View>
                {p.estado === 'conectado' && (
                  <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                    <View style={styles.onlineIndicator} />
                  </Animated.View>
                )}
              </View>
            ))
            )}
          </View>
        </View>

        {/* 🌟 ZONA DE ESPERA ANIMADA (cuando no todos están conectados) */}
        {actividadActual.estado === 'iniciada' && !todosConectadosCheck && participantes.length > 0 && (
          <View style={styles.waitingCard}>
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.waitingGradient}
            >
              <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <Ionicons name="sync" size={40} color="#fff" />
              </Animated.View>
              
              <Text style={styles.waitingTitle}>
                Esperando participantes...
              </Text>
              
              <Text style={styles.waitingStats}>
                {conectadosCount} de {totalParticipantes} conectados
              </Text>

              <Animated.Text style={[styles.waitingFrase, { opacity: fadeAnim }]}>
                {FRASES_MOTIVACIONALES[fraseActual]}
              </Animated.Text>

              <View style={styles.waitingDots}>
                {[0, 1, 2].map((i) => (
                  <Animated.View
                    key={i}
                    style={[
                      styles.waitingDot,
                      { 
                        opacity: pulseAnim,
                        transform: [{ scale: pulseAnim }]
                      }
                    ]}
                  />
                ))}
              </View>
            </LinearGradient>
          </View>
        )}

        {/* 🎉 TODOS CONECTADOS - LISTO PARA GRABAR */}
        {actividadActual.estado === 'iniciada' && todosConectadosCheck && participantes.length > 0 && !grabando && (
          <View style={styles.readyCard}>
            <LinearGradient
              colors={['#10B981', '#059669']}
              style={styles.readyGradient}
            >
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <Ionicons name="checkmark-circle" size={50} color="#fff" />
              </Animated.View>
              
              <Text style={styles.readyTitle}>
                🎉 ¡Todos Conectados!
              </Text>
              
              <Text style={styles.readySubtitle}>
                El grupo está listo para comenzar
              </Text>

              <TouchableOpacity
                style={styles.recordButton}
                onPress={iniciarGrabacion}
              >
                <Ionicons name="mic" size={24} color={colors.emotions.calm} />
                <Text style={styles.recordButtonText}>Comenzar a Grabar</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        )}

        {/* RESULTADO GRUPAL */}
        {actividadActual.estado === 'finalizada' && resultado && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="bar-chart" size={20} color="#4a90e2" />
              <Text style={styles.cardTitle}>Resultado Grupal</Text>
            </View>

            <View style={styles.resultBox}>
              <Text style={styles.resultLabel}>Emoción Dominante</Text>
              <Text style={styles.resultValue}>{resultado.emocion_dominante}</Text>
            </View>

            <View style={styles.promediosGrid}>
              <View style={styles.promedioItem}>
                <Text style={styles.promedioLabel}>Estrés</Text>
                <Text style={styles.promedioValue}>
                  {resultado.nivel_estres_promedio?.toFixed(1)}%
                </Text>
              </View>
              <View style={styles.promedioItem}>
                <Text style={styles.promedioLabel}>Ansiedad</Text>
                <Text style={styles.promedioValue}>
                  {resultado.nivel_ansiedad_promedio?.toFixed(1)}%
                </Text>
              </View>
              <View style={styles.promedioItem}>
                <Text style={styles.promedioLabel}>Confianza</Text>
                <Text style={styles.promedioValue}>
                  {resultado.confianza_promedio?.toFixed(1)}%
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* BOTONES FACILITADOR - Siempre visibles para el facilitador */}
        {esFacilitador && actividadActual.estado !== 'finalizada' && (
          <View style={styles.facilitatorButtons}>
            {/* Botón: Gestionar Participantes */}
            <TouchableOpacity
              style={[styles.secondaryButton, { marginBottom: 12 }]}
              onPress={() => router.push(`/PaginaUsuario/GestionarParticipantes?id=${actividadActual.id_actividad}`)}
            >
              <Ionicons name="people" size={20} color="#4a90e2" />
              <Text style={[styles.buttonText, { color: "#4a90e2" }]}>
                Gestionar Participantes ({totalParticipantes})
              </Text>
            </TouchableOpacity>

            {/* Botón: Enviar/Reenviar Notificaciones */}
            <TouchableOpacity
              style={[
                styles.primaryButton,
                { backgroundColor: enviandoNotificaciones ? "#9CA3AF" : "#3B82F6" }
              ]}
              onPress={handleEnviarNotificaciones}
              disabled={enviandoNotificaciones || (notificacionesEnviadas && !puedeReenviar)}
            >
              {enviandoNotificaciones ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons 
                    name={notificacionesEnviadas ? "refresh" : "notifications"} 
                    size={20} 
                    color="#fff" 
                  />
                  <Text style={styles.buttonText}>
                    {notificacionesEnviadas 
                      ? (puedeReenviar ? "Reenviar Notificaciones" : "Espera 30s...") 
                      : "Enviar Notificaciones"}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* Botón 2: Iniciar Actividad (solo si notificaciones enviadas) */}
            {notificacionesEnviadas && (
              <View style={styles.iniciarContainer}>
                <View style={styles.statusInfo}>
                  <Ionicons 
                    name="information-circle" 
                    size={16} 
                    color={todosConectados() ? "#10B981" : "#F59E0B"} 
                  />
                  <Text style={styles.statusInfoText}>
                    {todosConectados()
                      ? "✅ Todos conectados - Puedes iniciar"
                      : `⏳ Esperando a ${participantes.length - participantes.filter(p => p.estado === 'conectado').length} participante(s)`
                    }
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    { backgroundColor: todosConectados() ? "#10B981" : "#9CA3AF" }
                  ]}
                  onPress={handleIniciarActividad}
                  disabled={!todosConectados() || iniciando}
                >
                  {iniciando ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="play" size={20} color="#fff" />
                      <Text style={styles.buttonText}>Iniciar Actividad</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* Botón para que el FACILITADOR también se conecte si participa */}
            {actividadActual.estado === 'iniciada' && (
              <>
                {!participantes.find(p => p.id_usuario === user?.id_usuario && (p.estado === 'conectado' || p.estado === 'completado')) ? (
                  <TouchableOpacity
                    style={[styles.primaryButton, { backgroundColor: "#10B981", marginTop: 12 }]}
                    onPress={handleConectarme}
                  >
                    <Ionicons name="wifi" size={20} color="#fff" />
                    <Text style={styles.buttonText}>Conectarme a la Actividad</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={[styles.connectedInfo, { marginTop: 12 }]}>
                    <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                    <Text style={styles.connectedText}>✅ Estás conectado</Text>
                  </View>
                )}
              </>
            )}
          </View>
        )}

        {/* BOTONES PARTICIPANTE (NO FACILITADOR) */}
        {!esFacilitador && actividadActual.estado === 'iniciada' && (
          <View style={styles.participantButtons}>
            {/* Verificar si el usuario ya está conectado */}
            {!participantes.find(p => p.id_usuario === user?.id_usuario && (p.estado === 'conectado' || p.estado === 'completado')) ? (
              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: "#10B981" }]}
                onPress={handleConectarme}
              >
                <Ionicons name="wifi" size={20} color="#fff" />
                <Text style={styles.buttonText}>Conectarme a la Actividad</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.connectedInfo}>
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                <Text style={styles.connectedText}>✅ Conectado - Esperando a los demás...</Text>
              </View>
            )}
          </View>
        )}

        {/* 📊 RESULTADO GRUPAL (TARJETA CLICKEABLE) */}
        {resultado && ((completadosCount === totalParticipantes && totalParticipantes > 0) || actividadActual?.completada === 1) && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="people" size={20} color="#667eea" />
              <Text style={styles.cardTitle}>Resultado Grupal</Text>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            </View>

            <TouchableOpacity 
              style={styles.resultadoGrupalCard}
              onPress={() => {
                console.log('🔵 Click en Ver todas las emociones');
                console.log('📊 Estado mostrarResultados antes:', mostrarResultados);
                console.log('📊 Datos de resultado:', resultado);
                setMostrarResultados(true);
                console.log('📊 setMostrarResultados(true) llamado');
              }}
            >
              <View style={styles.resultadoGrupalHeader}>
                <View style={styles.emocionGrupalContainer}>
                  <Text style={styles.emocionGrupalLabel}>Emoción Dominante del Grupo</Text>
                  <Text style={styles.emocionGrupalValor}>{resultado.emocion_dominante}</Text>
                </View>
              </View>

              <View style={styles.nivelesGrupalesGrid}>
                <View style={styles.nivelGrupalItem}>
                  <Ionicons name="alert-circle" size={20} color="#FF6B6B" />
                  <Text style={styles.nivelGrupalLabel}>Estrés Promedio</Text>
                  <Text style={styles.nivelGrupalValor}>{resultado.nivel_estres_promedio?.toFixed(1)}%</Text>
                </View>

                <View style={styles.nivelGrupalSeparator} />

                <View style={styles.nivelGrupalItem}>
                  <Ionicons name="pulse" size={20} color="#4ECDC4" />
                  <Text style={styles.nivelGrupalLabel}>Ansiedad Promedio</Text>
                  <Text style={styles.nivelGrupalValor}>{resultado.nivel_ansiedad_promedio?.toFixed(1)}%</Text>
                </View>
              </View>

              <View style={styles.verDetallesContainer}>
                <Text style={styles.verDetallesText}>Ver todas las emociones</Text>
                <Ionicons name="chevron-forward" size={20} color="#667eea" />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* 🎤 INTERFAZ DE GRABACIÓN MEJORADA */}
        {grabando && (
          <View style={styles.recordingContainer}>
            <LinearGradient
              colors={['#FF6B6B', '#FFE66D']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.recordingGradient}
            >
              {/* Ondas de audio animadas */}
              <View style={styles.waveContainer}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Animated.View
                    key={i}
                    style={[
                      styles.wave,
                      {
                        opacity: waveAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.3, 0.8],
                        }),
                        transform: [
                          {
                            scaleY: waveAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0.5 + i * 0.1, 1.5 + i * 0.2],
                            }),
                          },
                        ],
                      },
                    ]}
                  />
                ))}
              </View>

              <View style={styles.recordingContent}>
                <View style={styles.recordingIconContainer}>
                  <Animated.View
                    style={[
                      styles.recordingPulse,
                      {
                        transform: [{ scale: pulseAnim }],
                      },
                    ]}
                  />
                  <Ionicons name="mic" size={40} color="#fff" />
                </View>

                <Text style={styles.recordingTimeText}>
                  {formatearTiempo(tiempoGrabacion)}
                </Text>

                <Text style={styles.recordingLabel}>GRABANDO</Text>

                <Text style={styles.recordingHintNew}>
                  Expresa tus emociones libremente 💭
                </Text>

                <TouchableOpacity
                  style={styles.stopButton}
                  onPress={detenerGrabacion}
                >
                  <Ionicons name="stop" size={24} color="#fff" />
                  <Text style={styles.stopButtonText}>Detener y Analizar</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* 🔄 PANTALLA DE ANÁLISIS EN PROGRESO */}
        {analizando && (
          <View style={styles.analyzingContainer}>
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.analyzingGradient}
            >
              <Animated.View
                style={[
                  styles.analyzingIconContainer,
                  {
                    transform: [
                      {
                        rotate: rotateAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0deg', '360deg'],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Ionicons name="analytics" size={50} color="#fff" />
              </Animated.View>

              <Text style={styles.analyzingTitle}>Analizando tu voz...</Text>
              <Text style={styles.analyzingSubtitle}>
                Procesando emociones y niveles de bienestar
              </Text>

              {/* Barra de progreso */}
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <Animated.View
                    style={[
                      styles.progressFill,
                      {
                        width: `${progresoAnalisis}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>{progresoAnalisis}%</Text>
              </View>

              {/* Indicadores de proceso */}
              <View style={styles.processSteps}>
                <View style={styles.processStep}>
                  <Ionicons
                    name={progresoAnalisis >= 30 ? "checkmark-circle" : "radio-button-off"}
                    size={20}
                    color={progresoAnalisis >= 30 ? "#10B981" : "#fff"}
                  />
                  <Text style={styles.processStepText}>Procesando audio</Text>
                </View>
                <View style={styles.processStep}>
                  <Ionicons
                    name={progresoAnalisis >= 60 ? "checkmark-circle" : "radio-button-off"}
                    size={20}
                    color={progresoAnalisis >= 60 ? "#10B981" : "#fff"}
                  />
                  <Text style={styles.processStepText}>Analizando emociones</Text>
                </View>
                <View style={styles.processStep}>
                  <Ionicons
                    name={progresoAnalisis >= 90 ? "checkmark-circle" : "radio-button-off"}
                    size={20}
                    color={progresoAnalisis >= 90 ? "#10B981" : "#fff"}
                  />
                  <Text style={styles.processStepText}>Calculando resultados</Text>
                </View>
              </View>
            </LinearGradient>
          </View>
        )}

        <View style={{ height: 50 }} />
      </ScrollView>

      {/* � PANTALLA DE RESULTADO INDIVIDUAL */}
      <Modal
        visible={mostrarResultadoIndividual}
        animationType="fade"
        transparent={false}
        onRequestClose={() => {}}
      >
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.fullScreenGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <SafeAreaView style={styles.resultadoIndividualContainer}>
            <ScrollView contentContainerStyle={styles.resultadoIndividualContent}>
              {/* Título */}
              <View style={styles.resultadoTituloContainer}>
                <Ionicons name="checkmark-circle" size={60} color="#fff" />
                <Text style={styles.resultadoTitulo}>¡Análisis Completado!</Text>
                <Text style={styles.resultadoSubtitulo}>TU RESULTADO INDIVIDUAL</Text>
              </View>

              {/* Resultado */}
              {resultadoIndividual && (
                <View style={styles.resultadoIndividualCard}>
                  <View style={styles.emocionPrincipalContainer}>
                    <Text style={styles.emocionLabel}>Emoción Predominante</Text>
                    <Text style={styles.emocionValor}>{resultadoIndividual.emocion}</Text>
                  </View>

                  <View style={styles.nivelesContainer}>
                    <View style={styles.nivelItem}>
                      <Ionicons name="alert-circle" size={24} color="#FF6B6B" />
                      <Text style={styles.nivelLabel}>Nivel de Estrés</Text>
                      <Text style={styles.nivelValor}>{resultadoIndividual.nivel_estres?.toFixed(1)}%</Text>
                    </View>

                    <View style={styles.nivelSeparator} />

                    <View style={styles.nivelItem}>
                      <Ionicons name="pulse" size={24} color="#4ECDC4" />
                      <Text style={styles.nivelLabel}>Nivel de Ansiedad</Text>
                      <Text style={styles.nivelValor}>{resultadoIndividual.nivel_ansiedad?.toFixed(1)}%</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Mensaje cuando todos completaron */}
              {!esperandoResultados && resultado && (
                <View style={styles.esperandoContainer}>
                  <Ionicons name="checkmark-done-circle" size={40} color="#10B981" />
                  <Text style={styles.esperandoTexto}>¡Todos completaron!</Text>
                  <Text style={styles.esperandoSubtexto}>
                    El resultado grupal está disponible abajo
                  </Text>
                </View>
              )}

              {/* Mensaje de espera si no todos completaron */}
              {esperandoResultados && (
                <View style={styles.esperandoContainer}>
                  <ActivityIndicator size="large" color="#fff" />
                  <Text style={styles.esperandoTexto}>Esperando a que todos completen...</Text>
                  <Text style={styles.esperandoSubtexto}>
                    {participantes.filter(p => p.estado === 'completado').length} de {participantes.length} participantes han terminado
                  </Text>
                </View>
              )}

              {/* Botón cerrar */}
              <TouchableOpacity
                style={styles.cerrarResultadoBtn}
                onPress={() => {
                  setMostrarResultadoIndividual(false);
                  setEsperandoResultados(false);
                }}
              >
                <Text style={styles.cerrarResultadoText}>Cerrar</Text>
              </TouchableOpacity>
            </ScrollView>
          </SafeAreaView>
        </LinearGradient>
      </Modal>

      {/* MODAL DE RESULTADOS GRUPALES */}
      <Modal
        visible={mostrarResultados}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setMostrarResultados(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.resultHeader}
            >
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setMostrarResultados(false)}
                >
                  <Ionicons name="close" size={28} color="#fff" />
                </TouchableOpacity>

                <Ionicons name="trophy" size={60} color="#FFD700" />
                <Text style={styles.resultHeaderTitle}>
                  ¡Análisis Grupal Completado!
                </Text>
                <Text style={styles.resultHeaderSubtitle}>
                  Resultados de la actividad grupal
                </Text>
              </LinearGradient>

              {resultado && (
                <View style={styles.resultContent}>
                  {/* Emoción Dominante */}
                  <View style={styles.emotionCard}>
                    <View style={styles.emotionIconContainer}>
                      <Text style={styles.emotionIcon}>{getEmotionEmoji(resultado.emocion_dominante)}</Text>
                    </View>
                    <Text style={styles.emotionLabel}>Emoción Dominante del Grupo</Text>
                    <Text style={styles.emotionValue}>{resultado.emocion_dominante}</Text>
                  </View>

                  {/* Métricas en Grid */}
                  <View style={styles.metricsGrid}>
                    <View style={styles.metricCard}>
                      <View style={[styles.metricIconBg, { backgroundColor: '#FEE2E2' }]}>
                        <Ionicons name="pulse" size={24} color="#DC2626" />
                      </View>
                      <Text style={styles.metricLabel}>Nivel de Estrés</Text>
                      <Text style={[styles.metricValue, { color: '#DC2626' }]}>
                        {resultado.nivel_estres_promedio?.toFixed(1)}%
                      </Text>
                      <View style={styles.metricBar}>
                        <View style={[styles.metricBarFill, { width: `${resultado.nivel_estres_promedio}%`, backgroundColor: '#DC2626' }]} />
                      </View>
                    </View>

                    <View style={styles.metricCard}>
                      <View style={[styles.metricIconBg, { backgroundColor: '#DBEAFE' }]}>
                        <Ionicons name="alert-circle" size={24} color="#2563EB" />
                      </View>
                      <Text style={styles.metricLabel}>Nivel de Ansiedad</Text>
                      <Text style={[styles.metricValue, { color: '#2563EB' }]}>
                        {resultado.nivel_ansiedad_promedio?.toFixed(1)}%
                      </Text>
                      <View style={styles.metricBar}>
                        <View style={[styles.metricBarFill, { width: `${resultado.nivel_ansiedad_promedio}%`, backgroundColor: '#2563EB' }]} />
                      </View>
                    </View>

                    <View style={styles.metricCard}>
                      <View style={[styles.metricIconBg, { backgroundColor: '#D1FAE5' }]}>
                        <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                      </View>
                      <Text style={styles.metricLabel}>Confianza Promedio</Text>
                      <Text style={[styles.metricValue, { color: '#10B981' }]}>
                        {resultado.confianza_promedio?.toFixed(1)}%
                      </Text>
                      <View style={styles.metricBar}>
                        <View style={[styles.metricBarFill, { width: `${resultado.confianza_promedio}%`, backgroundColor: '#10B981' }]} />
                      </View>
                    </View>
                  </View>

                  {/* Participantes */}
                  <View style={styles.participantesResultCard}>
                    <Text style={styles.participantesResultTitle}>
                      👥 Participantes ({completadosCount}/{totalParticipantes})
                    </Text>
                    {participantes.filter(p => p.estado === 'completado').map((participante) => (
                      <View key={participante.id_participacion} style={styles.participanteResultItem}>
                        <View style={styles.participanteResultInfo}>
                          <Ionicons name="person-circle" size={32} color="#667eea" />
                          <Text style={styles.participanteResultName}>{participante.nombre}</Text>
                        </View>
                        <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                      </View>
                    ))}
                  </View>

                  {/* 🌟 Desglose Completo de Emociones */}
                  {resultado.emociones_promedio && Object.keys(resultado.emociones_promedio).length > 0 && (
                    <View style={styles.emocionesDetalleSection}>
                      <View style={styles.emocionesDetalleHeader}>
                        <Ionicons name="bar-chart" size={22} color="#667eea" />
                        <Text style={styles.emocionesDetalleTitle}>Todas las Emociones del Grupo</Text>
                      </View>
                      <View style={styles.emocionesGrid}>
                        {Object.entries(resultado.emociones_promedio).map(([nombre, valor]: [string, any]) => {
                          const porcentaje = typeof valor === 'number' ? valor : 0;
                          const emoData = getEmotionData(nombre);
                          return (
                            <View key={nombre} style={[styles.emocionCard, { borderColor: emoData.color }]}>
                              <View style={[styles.emocionIconBg, { backgroundColor: `${emoData.color}20` }]}>
                                <Ionicons name={emoData.icon} size={24} color={emoData.color} />
                              </View>
                              <Text style={[styles.emocionNombre, { color: emoData.color }]}>
                                {nombre.charAt(0).toUpperCase() + nombre.slice(1)}
                              </Text>
                              <Text style={styles.emocionPorcentaje}>{porcentaje.toFixed(1)}%</Text>
                              <View style={styles.emocionBarContainer}>
                                <View 
                                  style={[
                                    styles.emocionBarFill, 
                                    { width: `${Math.min(100, porcentaje)}%`, backgroundColor: emoData.color }
                                  ]} 
                                />
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  )}

                  {/* Botón de cerrar */}
                  <TouchableOpacity
                    style={styles.closeModalButton}
                    onPress={() => setMostrarResultados(false)}
                  >
                    <Text style={styles.closeModalButtonText}>Cerrar</Text>
                  </TouchableOpacity>
                </View>
              )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// Función helper para emojis de emociones
function getEmotionEmoji(emotion: string): string {
  const emojis: { [key: string]: string } = {
    'feliz': '😊',
    'triste': '😢',
    'enojado': '😠',
    'ansioso': '😰',
    'neutral': '😐',
    'estresado': '😫',
    'calmado': '😌',
    'sorprendido': '😲',
  };
  return emojis[emotion.toLowerCase()] || '😊';
}

function getEmotionData(emotion: string): { icon: any, color: string } {
  const normalizedEmotion = emotion.toLowerCase();
  const emotionMap: { [key: string]: { icon: any, color: string } } = {
    'feliz': { icon: 'happy-outline', color: '#10B981' },
    'felicidad': { icon: 'happy-outline', color: '#10B981' },
    'triste': { icon: 'sad-outline', color: '#3B82F6' },
    'tristeza': { icon: 'sad-outline', color: '#3B82F6' },
    'enojado': { icon: 'flame-outline', color: '#EF4444' },
    'enojo': { icon: 'flame-outline', color: '#EF4444' },
    'ansioso': { icon: 'alert-circle-outline', color: '#F59E0B' },
    'ansiedad': { icon: 'alert-circle-outline', color: '#F59E0B' },
    'neutral': { icon: 'remove-circle-outline', color: '#6B7280' },
    'estresado': { icon: 'pulse-outline', color: '#DC2626' },
    'estres': { icon: 'pulse-outline', color: '#DC2626' },
    'calmado': { icon: 'leaf-outline', color: '#059669' },
    'calma': { icon: 'leaf-outline', color: '#059669' },
    'sorprendido': { icon: 'flash-outline', color: '#8B5CF6' },
    'sorpresa': { icon: 'flash-outline', color: '#8B5CF6' },
    'miedo': { icon: 'warning-outline', color: '#EF4444' },
    'asustado': { icon: 'warning-outline', color: '#EF4444' },
  };
  return emotionMap[normalizedEmotion] || { icon: 'ellipse-outline', color: '#6B7280' };
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  header: { paddingHorizontal: 16, paddingVertical: 12 },
  headerContent: { flexDirection: "row", alignItems: "center" },
  backBtn: { marginRight: 12 },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#fff", marginBottom: 4 },
  headerSubtitle: { fontSize: 12, color: "#e0e7ff" },
  scrollView: { flex: 1, padding: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: "600", color: "#1f2937", marginLeft: 8 },
  statusBox: { paddingVertical: 8 },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginBottom: 8,
  },
  statusText: { fontSize: 14, fontWeight: '600', color: '#4a90e2' },
  statusDesc: { fontSize: 13, color: "#6B7280", marginTop: 4 },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  statItem: { alignItems: "center" },
  statNumber: { fontSize: 20, fontWeight: "bold", color: "#4a90e2" },
  statLabel: { fontSize: 12, color: "#6B7280", marginTop: 4 },
  participantsList: { gap: 12 },
  participantItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#f9fafb",
    borderRadius: 8,
  },
  participantName: { fontSize: 14, fontWeight: "500", color: "#1f2937" },
  participantStatus: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  resultBox: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  resultLabel: { fontSize: 12, color: '#92400E', marginBottom: 4 },
  resultValue: { fontSize: 20, fontWeight: 'bold', color: '#92400E' },
  promediosGrid: { flexDirection: 'row', gap: 12 },
  promedioItem: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  promedioLabel: { fontSize: 11, color: '#6B7280', marginBottom: 4 },
  promedioValue: { fontSize: 16, fontWeight: 'bold', color: '#1f2937' },
  primaryButton: {
    backgroundColor: "#4a90e2",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
  },
  secondaryButton: {
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#4a90e2",
  },
  facilitatorButtons: {
    gap: 16,
  },
  participantButtons: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  connectedInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "#D1FAE5",
    borderRadius: 8,
    gap: 8,
  },
  connectedText: {
    fontSize: 16,
    color: "#065F46",
    fontWeight: "600",
  },
  iniciarContainer: {
    gap: 12,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  statusInfoText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
    flex: 1,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  recordingContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: "#FEF2F2",
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#EF4444",
  },
  recordingInfo: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#EF4444",
    marginRight: 8,
  },
  recordingText: { fontSize: 16, fontWeight: "600", color: "#EF4444" },
  recordingHint: { fontSize: 13, color: '#6B7280', marginBottom: 12 },
  loadingText: { marginTop: 12, fontSize: 14, color: "#6B7280" },
  errorContainer: { justifyContent: "center", alignItems: "center", flex: 1 },
  errorText: { fontSize: 16, color: "#EF4444", marginTop: 12, marginBottom: 24 },
  backButton: {
    backgroundColor: "#4a90e2",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: { color: "#fff", fontWeight: "600" },
  
  // 🌟 Estilos para la barra de progreso
  progressContainer: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  
  // 🌟 Indicador online animado
  onlineIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
  },
  
  // 🌟 Participantes vacíos
  emptyParticipants: {
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 12,
    fontWeight: '500',
  },
  emptyHint: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 4,
    textAlign: 'center',
  },
  
  // 🌟 Tarjeta de espera animada
  waitingCard: {
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  waitingGradient: {
    padding: 24,
    alignItems: 'center',
  },
  waitingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  waitingStats: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 8,
  },
  waitingFrase: {
    fontSize: 16,
    color: '#fff',
    marginTop: 20,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  waitingDots: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 8,
  },
  waitingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  
  // 🎉 Tarjeta de listo para grabar
  readyCard: {
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  readyGradient: {
    padding: 24,
    alignItems: 'center',
  },
  readyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
  },
  readySubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  recordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 30,
    marginTop: 20,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  recordButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
  
  // 🎤 ESTILOS PARA INTERFAZ DE GRABACIÓN MEJORADA
  recordingGradient: {
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  waveContainer: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  wave: {
    width: 4,
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
  },
  recordingContent: {
    alignItems: 'center',
    zIndex: 1,
  },
  recordingIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  recordingPulse: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  recordingTimeText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    fontVariant: ['tabular-nums'],
  },
  recordingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: 2,
    marginBottom: 12,
  },
  recordingHintNew: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 24,
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC2626',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 30,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  stopButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  
  // 🔄 ESTILOS PARA PANTALLA DE ANÁLISIS
  analyzingContainer: {
    marginTop: 16,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  analyzingGradient: {
    padding: 30,
    alignItems: 'center',
  },
  analyzingIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  analyzingTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  analyzingSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 24,
  },
  progressBarContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  processSteps: {
    width: '100%',
    gap: 12,
  },
  processStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  processStepText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  
  // 🎉 ESTILOS PARA MODAL DE RESULTADOS GRUPALES
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },
  modalScrollView: {
    flex: 1,
  },
  resultHeader: {
    padding: 30,
    alignItems: 'center',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 1,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultHeaderTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
    textAlign: 'center',
  },
  resultHeaderSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
  },
  resultContent: {
    padding: 20,
  },
  emotionCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  emotionIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emotionIcon: {
    fontSize: 60,
  },
  emotionLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  emotionValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    textTransform: 'capitalize',
  },
  metricsGrid: {
    gap: 16,
    marginBottom: 20,
  },
  metricCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
    fontWeight: '500',
  },
  metricValue: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  metricBar: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  metricBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  participantesResultCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  participantesResultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  participanteResultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  participanteResultInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  participanteResultName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
  },
  closeModalButton: {
    backgroundColor: '#667eea',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  closeModalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  
  // 🎊 ESTILOS PARA RESULTADO INDIVIDUAL
  fullScreenGradient: {
    flex: 1,
  },
  resultadoIndividualContainer: {
    flex: 1,
  },
  resultadoIndividualContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: '5%',
  },
  resultadoTituloContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  resultadoTitulo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    textAlign: 'center',
  },
  resultadoSubtitulo: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
    letterSpacing: 2,
  },
  resultadoIndividualCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 24,
    padding: 30,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  emocionPrincipalContainer: {
    alignItems: 'center',
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  emocionLabel: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  emocionValor: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#667eea',
  },
  nivelesContainer: {
    flexDirection: 'row',
    marginTop: 24,
  },
  nivelItem: {
    flex: 1,
    alignItems: 'center',
  },
  nivelSeparator: {
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginHorizontal: 16,
  },
  nivelLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 8,
    marginBottom: 4,
    textAlign: 'center',
  },
  nivelValor: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  esperandoContainer: {
    marginTop: 40,
    alignItems: 'center',
  },
  esperandoTexto: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  esperandoSubtexto: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
    textAlign: 'center',
  },
  cerrarResultadoBtn: {
    marginTop: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#fff',
  },
  cerrarResultadoText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  
  // 📊 ESTILOS PARA TARJETA DE RESULTADO GRUPAL
  resultadoGrupalCard: {
    backgroundColor: '#f8f9ff',
    borderRadius: 16,
    padding: 20,
    marginTop: 12,
    borderWidth: 2,
    borderColor: '#667eea',
  },
  resultadoGrupalHeader: {
    marginBottom: 20,
  },
  emocionGrupalContainer: {
    alignItems: 'center',
  },
  emocionGrupalLabel: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  emocionGrupalValor: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#667eea',
  },
  nivelesGrupalesGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  nivelGrupalItem: {
    flex: 1,
    alignItems: 'center',
  },
  nivelGrupalSeparator: {
    width: 1,
    height: 60,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginHorizontal: 12,
  },
  nivelGrupalLabel: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 6,
    marginBottom: 4,
    textAlign: 'center',
  },
  nivelGrupalValor: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  verDetallesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  verDetallesText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
    marginRight: 4,
  },
  
  // 🌟 ESTILOS PARA DESGLOSE DE EMOCIONES EN MODAL
  emocionesDetalleSection: {
    marginTop: 24,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  emocionesDetalleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  emocionesDetalleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginLeft: 8,
  },
  emocionesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emocionCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  emocionIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  emocionNombre: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  emocionPorcentaje: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  emocionBarContainer: {
    width: '100%',
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  emocionBarFill: {
    height: '100%',
    borderRadius: 3,
  },
});
