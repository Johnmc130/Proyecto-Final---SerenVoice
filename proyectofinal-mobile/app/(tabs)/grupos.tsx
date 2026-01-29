// app/(tabs)/grupos.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  FlatList,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { useGroups } from '../../hooks/useGroups';
import { useActividadGrupal } from '../../hooks/useActividadGrupal';
import { useAuth } from '../../hooks/useAuth';
import { Audio } from 'expo-av';
import { useAudio } from '../../hooks/useAudio';
import styles from './grupos.styles';

/**
 * 🎯 PANTALLA DE GRUPOS CON ACTIVIDADES INTEGRADAS
 * 
 * Flujo:
 * 1. Ver lista de grupos
 * 2. Click en grupo → Ver detalles + actividades
 * 3. Crear actividad (solo creador)
 * 4. Iniciar actividad (envía notificaciones)
 * 5. Participar en actividad (grabar voz)
 * 6. Ver resultados finales
 */

export default function GruposScreen() {
  const { user } = useAuth();
  const { grupos, loading: gruposLoading, listarGrupos } = useGroups();
  const {
    actividades,
    loading,
    obtenerActividades,
    crearActividad,
    iniciarActividad,
    marcarConectado,
    enviarAnalisis,
    obtenerParticipantes,
    obtenerResultado,
    participantes,
    resultado,
  } = useActividadGrupal();

  const { analizar: analizarAudio } = useAudio();

  // Estado de pantallas
  const [grupoSeleccionado, setGrupoSeleccionado] = useState<any | null>(null);
  const [actividadSeleccionada, setActividadSeleccionada] = useState<any | null>(null);
  const [mostrarCrearActividad, setMostrarCrearActividad] = useState(false);

  // Formulario crear actividad
  const [nombreActividad, setNombreActividad] = useState('');
  const [duracionActividad, setDuracionActividad] = useState('5');
  const [descripcionActividad, setDescripcionActividad] = useState('');
  const [cargandoAccion, setCargandoAccion] = useState(false);

  // Grabación
  const [grabando, setGrabando] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [tiempoGrabacion, setTiempoGrabacion] = useState(0);
  const [miAnalisis, setMiAnalisis] = useState<any | null>(null);

  // Cargar grupos al montar
  useEffect(() => {
    listarGrupos();
  }, []);

  // Cargar actividades cuando selecciona grupo
  useEffect(() => {
    if (grupoSeleccionado) {
      obtenerActividades(grupoSeleccionado.id_grupo);
    }
  }, [grupoSeleccionado]);

  // Controlar tiempo de grabación
  useEffect(() => {
    if (!grabando) return;
    const interval = setInterval(() => {
      setTiempoGrabacion((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [grabando]);

  // ========================
  // ACCIONES
  // ========================

  const handleCrearActividad = async () => {
    if (!nombreActividad.trim() || !grupoSeleccionado) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }

    try {
      setCargandoAccion(true);
      await crearActividad(
        grupoSeleccionado.id_grupo,
        nombreActividad.trim(),
        parseInt(duracionActividad) || 5,
        descripcionActividad.trim()
      );

      Alert.alert('Éxito', 'Actividad creada');
      setNombreActividad('');
      setDuracionActividad('5');
      setDescripcionActividad('');
      setMostrarCrearActividad(false);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setCargandoAccion(false);
    }
  };

  const handleIniciarActividad = async (actividadId: number) => {
    Alert.alert(
      'Confirmar',
      '¿Iniciar actividad? Se enviarán notificaciones a todos.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Iniciar',
          style: 'default',
          onPress: async () => {
            try {
              setCargandoAccion(true);
              await iniciarActividad(actividadId);
              Alert.alert('Éxito', 'Actividad iniciada');
              await obtenerActividades(grupoSeleccionado.id_grupo);
            } finally {
              setCargandoAccion(false);
            }
          },
        },
      ]
    );
  };

  const iniciarGrabacion = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Error', 'Se requiere permiso de micrófono');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await rec.startAsync();

      setRecording(rec);
      setGrabando(true);
      setTiempoGrabacion(0);

      // Marcar como conectado
      if (actividadSeleccionada) {
        await marcarConectado(actividadSeleccionada.id_actividad);
      }
    } catch (err) {
      Alert.alert('Error', 'No se pudo iniciar grabación');
    }
  };

  const detenerGrabacion = async () => {
    if (!recording) return;

    try {
      setGrabando(false);
      await recording.stopAndUnloadAsync();

      const uri = recording.getURI();
      if (uri && actividadSeleccionada && grupoSeleccionado) {
        const blob = await (await fetch(uri)).blob();

        // Analizar
        const resultadoAnalisis = await analizarAudio(uri, tiempoGrabacion, user?.id_usuario || null, null);
        if (resultadoAnalisis?.success) {
          setMiAnalisis(resultadoAnalisis.data);

          // Enviar al servidor
          await enviarAnalisis(actividadSeleccionada.id_actividad, blob, tiempoGrabacion);
          Alert.alert('Éxito', 'Análisis registrado');

          // Actualizar participantes
          await obtenerParticipantes(actividadSeleccionada.id_actividad, grupoSeleccionado.id_grupo);
        }
      }

      setRecording(null);
    } catch (err) {
      Alert.alert('Error', 'No se pudo completar grabación');
    }
  };

  const formatearTiempo = (segundos: number) => {
    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    return `${min.toString().padStart(2, '0')}:${seg.toString().padStart(2, '0')}`;
  };

  // ========================
  // RENDER HELPERS
  // ========================

  const esCreador = grupoSeleccionado?.id_facilitador === user?.id_usuario;

  // 1. Si está grabando → Mostrar grabadora
  if (grabando && actividadSeleccionada) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.grabandoHeader}>
          <TouchableOpacity onPress={() => setGrabando(false)}>
            <Ionicons name="chevron-back" size={24} color="#8B5CF6" />
          </TouchableOpacity>
          <ThemedText style={styles.titulo}>Grabando...</ThemedText>
        </View>

        <View style={styles.grabandoContainer}>
          <MaterialCommunityIcons
            name="record-circle"
            size={80}
            color="#EF4444"
            style={{ marginBottom: 20 }}
          />
          <ThemedText style={styles.tiempoTexto}>{formatearTiempo(tiempoGrabacion)}</ThemedText>
          <ThemedText style={styles.instruccion}>
            Habla sobre tus emociones y sentimientos
          </ThemedText>

          <TouchableOpacity
            style={styles.botonDetener}
            onPress={detenerGrabacion}
            disabled={cargandoAccion}
          >
            <Ionicons name="stop" size={24} color="white" />
            <ThemedText style={styles.botonTexto}>Detener y Analizar</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  // 2. Si está viendo detalle de actividad → Mostrar pantalla de participación
  if (actividadSeleccionada && grupoSeleccionado) {
    const miParticipacion = participantes.find((p) => p.id_usuario === user?.id_usuario);

    return (
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              setActividadSeleccionada(null);
              setMiAnalisis(null);
            }}
          >
            <Ionicons name="chevron-back" size={24} color="#8B5CF6" />
          </TouchableOpacity>
          <ThemedText style={styles.titulo}>{actividadSeleccionada.nombre}</ThemedText>
        </View>

        <ScrollView style={styles.scrollView}>
          {/* Estado */}
          <View style={styles.estadoCard}>
            <View style={[styles.badge, { backgroundColor: '#DBEAFE' }]}>
              <ThemedText style={styles.badgeTexto}>ACTIVIDAD</ThemedText>
            </View>
          </View>

          {/* Participantes */}
          <View style={styles.seccionCard}>
            <ThemedText style={styles.cardTitulo}>Participantes</ThemedText>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <ThemedText style={styles.statNumero}>
                  {participantes.filter((p) => p.estado === 'conectado' || p.estado === 'completado').length}
                </ThemedText>
                <ThemedText style={styles.statLabel}>Conectados</ThemedText>
              </View>
              <View style={styles.statItem}>
                <ThemedText style={styles.statNumero}>
                  {participantes.filter((p) => p.estado === 'completado').length}
                </ThemedText>
                <ThemedText style={styles.statLabel}>Completados</ThemedText>
              </View>
              <View style={styles.statItem}>
                <ThemedText style={styles.statNumero}>{participantes.length}</ThemedText>
                <ThemedText style={styles.statLabel}>Total</ThemedText>
              </View>
            </View>

            {/* Lista de participantes */}
            <FlatList
              data={participantes}
              keyExtractor={(item) => item.id_participacion.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View style={styles.participanteRow}>
                  <View style={styles.participanteName}>
                    <Ionicons
                      name={item.estado === 'completado' ? 'checkmark-circle' : 'radio-button-on'}
                      size={16}
                      color={item.estado === 'completado' ? '#10B981' : '#3B82F6'}
                    />
                    <ThemedText style={styles.nombre}>{item.nombre}</ThemedText>
                  </View>
                  <ThemedText style={styles.estado}>{item.estado}</ThemedText>
                </View>
              )}
            />
          </View>

          {/* Grabación (si no completó) */}
          {miParticipacion?.estado !== 'completado' && (
            <View style={styles.seccionCard}>
              {miAnalisis ? (
                <View>
                  <ThemedText style={styles.cardTitulo}>✅ Análisis Completado</ThemedText>
                  <View style={styles.emocionesList}>
                    {Object.entries(miAnalisis.emotions || {}).map(([emocion, valor]) => (
                      <View key={emocion} style={styles.emocionRow}>
                        <ThemedText style={styles.emocionNombre}>{emocion}</ThemedText>
                        <View style={styles.barraContainer}>
                          <View style={[styles.barra, { width: `${(valor as number) * 100}%` }]} />
                        </View>
                        <ThemedText style={styles.porcentaje}>
                          {((valor as number) * 100).toFixed(0)}%
                        </ThemedText>
                      </View>
                    ))}
                  </View>
                </View>
              ) : (
                <TouchableOpacity style={styles.botonGrabar} onPress={iniciarGrabacion}>
                  <Ionicons name="mic" size={32} color="white" />
                  <ThemedText style={styles.botonTexto}>Iniciar Grabación</ThemedText>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Resultados finales */}
          {resultado && (
            <View style={styles.seccionCard}>
              <ThemedText style={styles.cardTitulo}>📊 Resultado del Grupo</ThemedText>

              <View style={styles.emocionDominante}>
                <Ionicons name="star" size={24} color="#FCD34D" />
                <View style={styles.emocionTextos}>
                  <ThemedText style={styles.emocionLabel}>Emoción Dominante</ThemedText>
                  <ThemedText style={styles.emocionValor}>{resultado.emocion_dominante}</ThemedText>
                </View>
              </View>

              <View style={styles.promedios}>
                <View style={styles.promedioItem}>
                  <ThemedText style={styles.promedioLabel}>Estrés</ThemedText>
                  <ThemedText style={styles.promedioValor}>
                    {resultado.nivel_estres_promedio?.toFixed(1)}
                  </ThemedText>
                </View>
                <View style={styles.promedioItem}>
                  <ThemedText style={styles.promedioLabel}>Ansiedad</ThemedText>
                  <ThemedText style={styles.promedioValor}>
                    {resultado.nivel_ansiedad_promedio?.toFixed(1)}
                  </ThemedText>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </ThemedView>
    );
  }

  // 3. Si está viendo grupo (listado de actividades)
  if (grupoSeleccionado) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setGrupoSeleccionado(null)}>
            <Ionicons name="chevron-back" size={24} color="#8B5CF6" />
          </TouchableOpacity>
          <ThemedText style={styles.titulo}>{grupoSeleccionado.nombre_grupo}</ThemedText>
        </View>

        {/* Botón crear actividad */}
        {esCreador && (
          <TouchableOpacity
            style={styles.botonCrear}
            onPress={() => setMostrarCrearActividad(true)}
          >
            <Ionicons name="add-circle" size={20} color="white" />
            <ThemedText style={styles.botonCrearTexto}>Nueva Actividad</ThemedText>
          </TouchableOpacity>
        )}

        {/* Lista de actividades */}
        <ScrollView style={styles.scrollView}>
          {actividades.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="folder-open" size={48} color="#D1D5DB" />
              <ThemedText style={styles.emptyTexto}>No hay actividades</ThemedText>
            </View>
          ) : (
            actividades.map((actividad) => (
              <TouchableOpacity
                key={actividad.id_actividad}
                style={styles.actividadCard}
                onPress={() => {
                  console.log('🎯 Click en actividad:', actividad.nombre);
                  setActividadSeleccionada(actividad);
                  obtenerParticipantes(actividad.id_actividad, grupoSeleccionado.id_grupo);
                  
                  if (actividad.completada === 1) {
                    obtenerResultado(actividad.id_actividad);
                  }
                }}
              >
                <View style={styles.actividadHeader}>
                  <ThemedText style={styles.actividadNombre}>{actividad.nombre}</ThemedText>
                  <View style={[styles.badge, { backgroundColor: actividad.completada ? '#F3E8FF' : '#DBEAFE' }]}>
                    <ThemedText style={styles.badgeTexto}>
                      {actividad.completada ? 'FINALIZADA' : 'ACTIVA'}
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.actividadInfo}>
                  <View style={styles.infoItem}>
                    <MaterialCommunityIcons name="clock-outline" size={14} color="#6B7280" />
                    <ThemedText style={styles.infoTexto}>{actividad.duracion_minutos} min</ThemedText>
                  </View>
                  <View style={styles.infoItem}>
                    <MaterialCommunityIcons name="account-group-outline" size={14} color="#6B7280" />
                    <ThemedText style={styles.infoTexto}>
                      {actividad.participantes_completados || 0}/{actividad.total_participantes || 0}
                    </ThemedText>
                  </View>
                </View>

                {/* Botones de acción */}
                {esCreador && !actividad.completada && (
                  <TouchableOpacity
                    style={styles.botonIniciar}
                    onPress={() => handleIniciarActividad(actividad.id_actividad)}
                    disabled={cargandoAccion}
                  >
                    <Ionicons name="play" size={16} color="white" />
                    <ThemedText style={styles.botonTexto}>Iniciar</ThemedText>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            ))
          )}
        </ScrollView>

        {/* Modal crear actividad */}
        <Modal visible={mostrarCrearActividad} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <ThemedText style={styles.modalTitulo}>Nueva Actividad</ThemedText>
                <TouchableOpacity onPress={() => setMostrarCrearActividad(false)}>
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalBody}>
                <ThemedText style={styles.label}>Nombre *</ThemedText>
                <TextInput
                  style={styles.input}
                  placeholder="Ej: Análisis grupal"
                  value={nombreActividad}
                  onChangeText={setNombreActividad}
                  placeholderTextColor="#D1D5DB"
                />

                <ThemedText style={styles.label}>Duración (minutos) *</ThemedText>
                <TextInput
                  style={styles.input}
                  placeholder="5"
                  value={duracionActividad}
                  onChangeText={setDuracionActividad}
                  keyboardType="number-pad"
                  placeholderTextColor="#D1D5DB"
                />

                <ThemedText style={styles.label}>Descripción</ThemedText>
                <TextInput
                  style={[styles.input, { minHeight: 80 }]}
                  placeholder="Opcional"
                  value={descripcionActividad}
                  onChangeText={setDescripcionActividad}
                  multiline={true}
                  placeholderTextColor="#D1D5DB"
                />
              </ScrollView>

              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.botonCancelar}
                  onPress={() => setMostrarCrearActividad(false)}
                >
                  <ThemedText style={styles.botonCancelarTexto}>Cancelar</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.botonConfirmar}
                  onPress={handleCrearActividad}
                  disabled={cargandoAccion}
                >
                  {cargandoAccion ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <ThemedText style={styles.botonConfirmarTexto}>Crear</ThemedText>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ThemedView>
    );
  }

  // Vista principal: listado de grupos
  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.titulo}>Tus Grupos</ThemedText>

      {gruposLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
        </View>
      ) : grupos.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="account-group" size={48} color="#D1D5DB" />
          <ThemedText style={styles.emptyTexto}>No tienes grupos aún</ThemedText>
        </View>
      ) : (
        <ScrollView style={styles.scrollView}>
          {grupos.map((grupo) => (
            <TouchableOpacity
              key={grupo.id_grupo}
              style={styles.grupoCard}
              onPress={() => {
                console.log('📡 Cargando grupo:', grupo.id_grupo);
                setGrupoSeleccionado(grupo);
              }}
            >
              <View style={styles.grupoIcon}>
                <MaterialCommunityIcons name="account-group" size={24} color="#8B5CF6" />
              </View>
              <View style={styles.grupoInfo}>
                <ThemedText style={styles.grupoNombre}>{grupo.nombre_grupo}</ThemedText>
                <ThemedText style={styles.grupoSubtitulo}>
                  {grupo.tipo_grupo}
                </ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </ThemedView>
  );
}