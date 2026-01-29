// components/ActividadesGrupales/ParticipacionActividadScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { useActividadGrupal } from '../../hooks/useActividadGrupal';
import { useAudio } from '../../hooks/useAudio';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  actividad: any;
  onVolver: () => void;
}

export function ParticipacionActividadScreen({ actividad, onVolver }: Props) {
  const { user } = useAuth();
  const {
    participantes,
    resultado,
    loading,
    marcarConectado,
    enviarAnalisis,
    obtenerParticipantes,
    obtenerResultado,
  } = useActividadGrupal();

  const { analizar: analizarAudio, loading: analizandoAudio } = useAudio();

  const [grabando, setGrabando] = useState(false);
  const [tiempoGrabacion, setTiempoGrabacion] = useState(0);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [miAnalisis, setMiAnalisis] = useState<any>(null);
  const [mostrarResultados, setMostrarResultados] = useState(false);

  useEffect(() => {
    cargarDatos();
    const interval = setInterval(cargarDatos, 3000);
    return () => clearInterval(interval);
  }, [actividad.id_actividad]);

  useEffect(() => {
    if (!grabando) return;
    const interval = setInterval(() => {
      setTiempoGrabacion((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [grabando]);

  const cargarDatos = async () => {
    obtenerParticipantes(actividad.id_actividad, actividad.id_grupo);
    if (actividad.completada === 1) {
      const res = await obtenerResultado(actividad.id_actividad);
      if (res) {
        setMostrarResultados(true);
      }
    }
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

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();

      setRecording(recording);
      setGrabando(true);
      setTiempoGrabacion(0);
      await marcarConectado(actividad.id_actividad);
    } catch (err) {
      console.error('Error al iniciar grabación:', err);
      Alert.alert('Error', 'No se pudo iniciar la grabación');
    }
  };

  const detenerGrabacion = async () => {
    if (!recording) return;

    try {
      setGrabando(false);
      await recording.stopAndUnloadAsync();

      const uri = recording.getURI();
      if (uri) {
        const blob = await uriToBlob(uri);
        const resultadoAnalisis = await analizarAudio(
          uri,
          tiempoGrabacion,
          user?.id_usuario || null,
          actividad.id_actividad
        );

        if (resultadoAnalisis?.success) {
          setMiAnalisis(resultadoAnalisis.data);
          await enviarAnalisis(actividad.id_actividad, blob, tiempoGrabacion);
          Alert.alert('Éxito', 'Tu análisis ha sido registrado');
          await cargarDatos();
        }
      }

      setRecording(null);
    } catch (err) {
      console.error('Error al detener grabación:', err);
      Alert.alert('Error', 'No se pudo completar la grabación');
    }
  };

  const uriToBlob = async (uri: string): Promise<Blob> => {
    const response = await fetch(uri);
    return response.blob();
  };

  const miParticipacion = participantes.find((p) => p.id_usuario === user?.id_usuario);
  const participantesConectados = participantes.filter(
    (p) => p.estado === 'conectado' || p.estado === 'completado'
  ).length;
  const participantesCompletados = participantes.filter((p) => p.estado === 'completado').length;

  const formatearTiempo = (segundos: number) => {
    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    return `${min.toString().padStart(2, '0')}:${seg.toString().padStart(2, '0')}`;
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.participacionHeader}>
        <TouchableOpacity onPress={onVolver}>
          <Ionicons name="chevron-back" size={24} color="#8B5CF6" />
        </TouchableOpacity>
        <ThemedText style={styles.actividadNombre}>
          {actividad.nombre || actividad.titulo}
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Estado de la actividad */}
        <View style={styles.estadoCard}>
          <View
            style={[
              styles.estadoIndicador,
              !actividad.completada && styles.indicadorActivo,
            ]}
          />
          <View style={styles.estadoTextos}>
            <ThemedText style={styles.estadoLabel}>Estado de la actividad</ThemedText>
            <ThemedText style={styles.estadoValor}>
              {actividad.completada === 1 ? 'Finalizada' : 'En Progreso'}
            </ThemedText>
          </View>

          {!actividad.completada && (
            <View style={styles.indicadorGrabar}>
              <MaterialCommunityIcons name="record-circle" size={16} color="#EF4444" />
            </View>
          )}
        </View>

        {/* Participantes */}
        <View style={styles.participacionCard}>
          <ThemedText style={styles.cardTitulo}>Participantes</ThemedText>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="wifi" size={20} color="#10B981" />
              <ThemedText style={styles.statNumero}>{participantesConectados}</ThemedText>
              <ThemedText style={styles.statLabel}>Conectados</ThemedText>
            </View>

            <View style={styles.statItem}>
              <MaterialCommunityIcons name="check-circle" size={20} color="#8B5CF6" />
              <ThemedText style={styles.statNumero}>{participantesCompletados}</ThemedText>
              <ThemedText style={styles.statLabel}>Completados</ThemedText>
            </View>

            <View style={styles.statItem}>
              <MaterialCommunityIcons name="account-multiple" size={20} color="#3B82F6" />
              <ThemedText style={styles.statNumero}>{participantes.length}</ThemedText>
              <ThemedText style={styles.statLabel}>Total</ThemedText>
            </View>
          </View>

          {/* Lista de participantes */}
          <View style={styles.participantesList}>
            {participantes.map((p) => (
              <View key={p.id_participacion} style={styles.participanteItem}>
                <View style={styles.participanteInfo}>
                  <Ionicons
                    name={
                      p.estado === 'completado'
                        ? 'checkmark-circle'
                        : p.estado === 'conectado'
                        ? 'radio-button-on'
                        : 'ellipse-outline'
                    }
                    size={16}
                    color={
                      p.estado === 'completado'
                        ? '#10B981'
                        : p.estado === 'conectado'
                        ? '#3B82F6'
                        : '#D1D5DB'
                    }
                  />
                  <View style={styles.participanteNombre}>
                    <ThemedText style={styles.participanteNameText}>
                      {p.nombre}
                    </ThemedText>
                    {p.id_usuario === user?.id_usuario && (
                      <ThemedText style={styles.tuTexto}>(Tú)</ThemedText>
                    )}
                  </View>
                </View>

                <View style={styles.participanteEstado}>
                  <ThemedText
                    style={[
                      styles.estadoChip,
                      p.estado === 'completado' && styles.estadoChipCompletado,
                      p.estado === 'conectado' && styles.estadoChipConectado,
                      p.estado === 'invitado' && styles.estadoChipInvitado,
                    ]}
                  >
                    {p.estado.toUpperCase()}
                  </ThemedText>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Sección de grabación */}
        {!actividad.completada && miParticipacion?.estado !== 'completado' && (
          <View style={styles.grabacionCard}>
            <ThemedText style={styles.cardTitulo}>Tu Análisis</ThemedText>

            {miAnalisis ? (
              <View style={styles.resultadoCard}>
                <View style={styles.resultadoHeader}>
                  <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                  <ThemedText style={styles.resultadoTitulo}>Análisis Completado</ThemedText>
                </View>

                <View style={styles.emocionesList}>
                  {Object.entries(miAnalisis.emotions || {}).map(([emocion, valor]) => (
                    <View key={emocion} style={styles.emocionItem}>
                      <ThemedText style={styles.emocionNombre}>{emocion}</ThemedText>
                      <View style={styles.emocionBarraContainer}>
                        <View
                          style={[
                            styles.emocionBarra,
                            { width: `${(valor as number) * 100}%` },
                          ]}
                        />
                      </View>
                      <ThemedText style={styles.emocionValor}>
                        {((valor as number) * 100).toFixed(0)}%
                      </ThemedText>
                    </View>
                  ))}
                </View>

                <View style={styles.nivelesContainer}>
                  <View style={styles.nivelCard}>
                    <ThemedText style={styles.nivelLabel}>Estrés</ThemedText>
                    <ThemedText style={styles.nivelValor}>
                      {miAnalisis.nivel_estres?.toFixed(1) || 'N/A'}
                    </ThemedText>
                  </View>
                  <View style={styles.nivelCard}>
                    <ThemedText style={styles.nivelLabel}>Ansiedad</ThemedText>
                    <ThemedText style={styles.nivelValor}>
                      {miAnalisis.nivel_ansiedad?.toFixed(1) || 'N/A'}
                    </ThemedText>
                  </View>
                  <View style={styles.nivelCard}>
                    <ThemedText style={styles.nivelLabel}>Confianza</ThemedText>
                    <ThemedText style={styles.nivelValor}>
                      {(miAnalisis.confidence * 100).toFixed(0)}%
                    </ThemedText>
                  </View>
                </View>
              </View>
            ) : grabando ? (
              <View style={styles.grabandoCard}>
                <View style={styles.tiempoGrabacion}>
                  <MaterialCommunityIcons name="record-circle" size={48} color="#EF4444" />
                  <ThemedText style={styles.tiempoTexto}>
                    {formatearTiempo(tiempoGrabacion)}
                  </ThemedText>
                </View>

                <ThemedText style={styles.grabandoLabel}>
                  Habla libremente sobre tus emociones y sentimientos...
                </ThemedText>

                <TouchableOpacity
                  style={styles.botonDetenerGrabacion}
                  onPress={detenerGrabacion}
                  disabled={analizandoAudio}
                >
                  {analizandoAudio ? (
                    <ActivityIndicator size="large" color="white" />
                  ) : (
                    <>
                      <Ionicons name="stop" size={24} color="white" />
                      <ThemedText style={styles.botonTexto}>Detener y Analizar</ThemedText>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.botonGrabar}
                onPress={iniciarGrabacion}
                disabled={loading}
              >
                <Ionicons name="mic" size={32} color="white" />
                <ThemedText style={styles.botonTextoGrabar}>Iniciar Grabación</ThemedText>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Resultados finales */}
        {actividad.completada === 1 && resultado && (
          <View style={styles.resultadosFinales}>
            <ThemedText style={styles.cardTitulo}>Resultado del Grupo</ThemedText>

            <View style={styles.emocionDominante}>
              <Ionicons name="star" size={32} color="#FCD34D" />
              <View style={styles.emocionDominanteTexto}>
                <ThemedText style={styles.emocionDominanteLabel}>Emoción Dominante</ThemedText>
                <ThemedText style={styles.emocionDominanteValor}>
                  {resultado.emocion_dominante}
                </ThemedText>
              </View>
            </View>

            <View style={styles.promediosContainer}>
              <View style={styles.promedioItem}>
                <ThemedText style={styles.promedioLabel}>Estrés Promedio</ThemedText>
                <ThemedText style={styles.promedioValor}>
                  {resultado.nivel_estres_promedio?.toFixed(1)}
                </ThemedText>
              </View>
              <View style={styles.promedioItem}>
                <ThemedText style={styles.promedioLabel}>Ansiedad Promedio</ThemedText>
                <ThemedText style={styles.promedioValor}>
                  {resultado.nivel_ansiedad_promedio?.toFixed(1)}
                </ThemedText>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {loading && (
        <Modal visible={loading} transparent={true} animationType="fade">
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#8B5CF6" />
            <ThemedText style={styles.loadingTexto}>Cargando datos...</ThemedText>
          </View>
        </Modal>
      )}
    </ThemedView>
  );
}

// ============================================
// ESTILOS
// ============================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  participacionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  actividadNombre: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  estadoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  estadoIndicador: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#D1D5DB',
  },
  indicadorActivo: {
    backgroundColor: '#10B981',
  },
  estadoTextos: {
    flex: 1,
  },
  estadoLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  estadoValor: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 2,
  },
  indicadorGrabar: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  participacionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  cardTitulo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statNumero: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  participantesList: {
    gap: 8,
  },
  participanteItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  participanteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  participanteNombre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  participanteNameText: {
    fontSize: 14,
    color: '#374151',
  },
  tuTexto: {
    fontSize: 12,
    color: '#8B5CF6',
    fontStyle: 'italic',
  },
  participanteEstado: {
    marginLeft: 8,
  },
  estadoChip: {
    fontSize: 10,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    overflow: 'hidden',
  },
  estadoChipCompletado: {
    backgroundColor: '#D1FAE5',
    color: '#065F46',
  },
  estadoChipConectado: {
    backgroundColor: '#DBEAFE',
    color: '#1E40AF',
  },
  estadoChipInvitado: {
    backgroundColor: '#F3F4F6',
    color: '#6B7280',
  },
  grabacionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  resultadoCard: {
    gap: 16,
  },
  resultadoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resultadoTitulo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
  },
  emocionesList: {
    gap: 12,
  },
  emocionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  emocionNombre: {
    fontSize: 13,
    color: '#374151',
    width: 80,
    textTransform: 'capitalize',
  },
  emocionBarraContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  emocionBarra: {
    height: '100%',
    backgroundColor: '#8B5CF6',
  },
  emocionValor: {
    fontSize: 12,
    color: '#6B7280',
    width: 40,
    textAlign: 'right',
  },
  nivelesContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  nivelCard: {
    flex: 1,
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    alignItems: 'center',
  },
  nivelLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  nivelValor: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 4,
  },
  grabandoCard: {
    alignItems: 'center',
    gap: 20,
  },
  tiempoGrabacion: {
    alignItems: 'center',
    gap: 12,
  },
  tiempoTexto: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  grabandoLabel: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  botonDetenerGrabacion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    width: '100%',
  },
  botonTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  botonGrabar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
  },
  botonTextoGrabar: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultadosFinales: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  emocionDominante: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    marginBottom: 16,
  },
  emocionDominanteTexto: {
    flex: 1,
  },
  emocionDominanteLabel: {
    fontSize: 12,
    color: '#92400E',
  },
  emocionDominanteValor: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#92400E',
    marginTop: 2,
  },
  promediosContainer: {
    gap: 12,
  },
  promedioItem: {
    padding: 14,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  promedioLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  promedioValor: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 4,
  },
  loadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingTexto: {
    color: '#fff',
    fontSize: 16,
  },
});