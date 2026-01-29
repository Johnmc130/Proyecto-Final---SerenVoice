// components/ActividadesGrupales/ActividadesGrupalesContainer.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  FlatList,
  StyleSheet,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useActividadGrupal, ActividadGrupal, Participante } from '../hooks/useActividadGrupal';
import { useAuth } from '../hooks/useAuth';
import { Audio } from 'expo-av';
import { useAudio } from '../hooks/useAudio';

interface ActividadesGrupalesContainerProps {
  grupoId: number;
  nombreGrupo: string;
  esCreador: boolean;
}

/**
 * 🎯 COMPONENTE CONTENEDOR DE ACTIVIDADES
 * Reutilizable en cualquier pantalla que muestre un grupo
 */
export default function ActividadesGrupalesContainer({
  grupoId,
  nombreGrupo,
  esCreador,
}: ActividadesGrupalesContainerProps) {
  const { user } = useAuth();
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

  const [actividadSeleccionada, setActividadSeleccionada] = useState<ActividadGrupal | null>(null);
  const [mostrarCrearActividad, setMostrarCrearActividad] = useState(false);
  const [nombreActividad, setNombreActividad] = useState('');
  const [duracionActividad, setDuracionActividad] = useState('5');
  const [descripcionActividad, setDescripcionActividad] = useState('');
  const [cargandoAccion, setCargandoAccion] = useState(false);

  const [grabando, setGrabando] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [tiempoGrabacion, setTiempoGrabacion] = useState(0);
  const [miAnalisis, setMiAnalisis] = useState<any | null>(null);

  useEffect(() => {
    obtenerActividades(grupoId);
  }, [grupoId]);

  useEffect(() => {
    if (!grabando) return;
    const interval = setInterval(() => {
      setTiempoGrabacion((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [grabando]);

  const handleCrearActividad = async () => {
    if (!nombreActividad.trim()) {
      Alert.alert('Error', 'El nombre es requerido');
      return;
    }

    try {
      setCargandoAccion(true);
      await crearActividad(
        grupoId,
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
      if (uri && actividadSeleccionada) {
        const blob = await (await fetch(uri)).blob();
        const resultadoAnalisis = await analizarAudio(uri, tiempoGrabacion, user?.id_usuario || null, null);

        if (resultadoAnalisis?.success) {
          setMiAnalisis(resultadoAnalisis.data);
          await enviarAnalisis(actividadSeleccionada.id_actividad, blob, tiempoGrabacion);
          Alert.alert('Éxito', 'Análisis registrado');
          await obtenerParticipantes(actividadSeleccionada.id_actividad, grupoId);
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

  // Si está grabando
  if (grabando && actividadSeleccionada) {
    return (
      <View style={styles.container}>
        <View style={styles.grabandoContainer}>
          <MaterialCommunityIcons
            name="record-circle"
            size={80}
            color="#EF4444"
            style={{ marginBottom: 20 }}
          />
          <Text style={styles.tiempoTexto}>{formatearTiempo(tiempoGrabacion)}</Text>
          <Text style={styles.instruccion}>
            Habla sobre tus emociones y sentimientos
          </Text>

          <TouchableOpacity style={styles.botonDetener} onPress={detenerGrabacion} disabled={cargandoAccion}>
            <Ionicons name="stop" size={24} color="white" />
            <Text style={styles.botonTexto}>Detener y Analizar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Si está viendo actividad específica
  if (actividadSeleccionada) {
    const miParticipacion = participantes.find((p: Participante) => p.id_usuario === user?.id_usuario);

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              setActividadSeleccionada(null);
              setMiAnalisis(null);
            }}
          >
            <Ionicons name="chevron-back" size={24} color="#8B5CF6" />
          </TouchableOpacity>
          <Text style={styles.titulo}>{actividadSeleccionada.nombre}</Text>
        </View>

        <ScrollView style={styles.scrollView}>
          <View style={styles.estadoCard}>
            <View style={[styles.badge, { backgroundColor: '#DBEAFE' }]}>
              <Text style={styles.badgeTexto}>ACTIVIDAD</Text>
            </View>
          </View>

          <View style={styles.seccionCard}>
            <Text style={styles.cardTitulo}>Participantes</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumero}>
                  {participantes.filter((p: Participante) => p.estado === 'conectado' || p.estado === 'completado').length}
                </Text>
                <Text style={styles.statLabel}>Conectados</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumero}>
                  {participantes.filter((p: Participante) => p.estado === 'completado').length}
                </Text>
                <Text style={styles.statLabel}>Completados</Text>
              </View>
            </View>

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
                    <Text style={styles.nombre}>{item.nombre}</Text>
                  </View>
                  <Text style={styles.estado}>{item.estado}</Text>
                </View>
              )}
            />
          </View>

          {miParticipacion?.estado !== 'completado' && (
            <View style={styles.seccionCard}>
              {miAnalisis ? (
                <View>
                  <Text style={styles.cardTitulo}>✅ Análisis Completado</Text>
                  <View style={styles.emocionesList}>
                    {Object.entries(miAnalisis.emotions || {}).map(([emocion, valor]) => (
                      <View key={emocion} style={styles.emocionRow}>
                        <Text style={styles.emocionNombre}>{emocion}</Text>
                        <View style={styles.barraContainer}>
                          <View style={[styles.barra, { width: `${(valor as number) * 100}%` }]} />
                        </View>
                        <Text style={styles.porcentaje}>
                          {((valor as number) * 100).toFixed(0)}%
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : (
                <TouchableOpacity style={styles.botonGrabar} onPress={iniciarGrabacion}>
                  <Ionicons name="mic" size={32} color="white" />
                  <Text style={styles.botonTexto}>Iniciar Grabación</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {resultado && (
            <View style={styles.seccionCard}>
              <Text style={styles.cardTitulo}>📊 Resultado del Grupo</Text>

              <View style={styles.emocionDominante}>
                <Ionicons name="star" size={24} color="#FCD34D" />
                <View style={styles.emocionTextos}>
                  <Text style={styles.emocionLabel}>Emoción Dominante</Text>
                  <Text style={styles.emocionValor}>{resultado.emocion_dominante}</Text>
                </View>
              </View>

              <View style={styles.promedios}>
                <View style={styles.promedioItem}>
                  <Text style={styles.promedioLabel}>Estrés</Text>
                  <Text style={styles.promedioValor}>
                    {resultado.nivel_estres_promedio?.toFixed(1)}
                  </Text>
                </View>
                <View style={styles.promedioItem}>
                  <Text style={styles.promedioLabel}>Ansiedad</Text>
                  <Text style={styles.promedioValor}>
                    {resultado.nivel_ansiedad_promedio?.toFixed(1)}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  // Listado de actividades
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>{nombreGrupo}</Text>
      </View>

      {esCreador && (
        <TouchableOpacity
          style={styles.botonCrear}
          onPress={() => setMostrarCrearActividad(true)}
        >
          <Ionicons name="add-circle" size={20} color="white" />
          <Text style={styles.botonCrearTexto}>Nueva Actividad</Text>
        </TouchableOpacity>
      )}

      <ScrollView style={styles.scrollView}>
        {actividades.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="folder-open" size={48} color="#D1D5DB" />
            <Text style={styles.emptyTexto}>No hay actividades</Text>
          </View>
        ) : (
          actividades.map((actividad: ActividadGrupal) => (
            <TouchableOpacity
              key={actividad.id_actividad}
              style={styles.actividadCard}
              onPress={() => {
                setActividadSeleccionada(actividad);
                obtenerParticipantes(actividad.id_actividad, grupoId);
                if (actividad.completada === 1) {
                  obtenerResultado(actividad.id_actividad);
                }
              }}
            >
              <View style={styles.actividadHeader}>
                <Text style={styles.actividadNombre}>{actividad.nombre}</Text>
                <View style={[styles.badge, { backgroundColor: actividad.completada ? '#F3E8FF' : '#DBEAFE' }]}>
                  <Text style={styles.badgeTexto}>
                    {actividad.completada ? 'FINALIZADA' : 'ACTIVA'}
                  </Text>
                </View>
              </View>

              <View style={styles.actividadInfo}>
                <View style={styles.infoItem}>
                  <MaterialCommunityIcons name="clock-outline" size={14} color="#6B7280" />
                  <Text style={styles.infoTexto}>{actividad.duracion_minutos} min</Text>
                </View>
                <View style={styles.infoItem}>
                  <MaterialCommunityIcons name="account-group-outline" size={14} color="#6B7280" />
                  <Text style={styles.infoTexto}>
                    {actividad.participantes_completados || 0}/{actividad.total_participantes || 0}
                  </Text>
                </View>
              </View>

              {esCreador && !actividad.completada && (
                <TouchableOpacity
                  style={styles.botonIniciar}
                  onPress={async () => {
                    await iniciarActividad(actividad.id_actividad);
                    await obtenerActividades(grupoId);
                  }}
                >
                  <Ionicons name="play" size={16} color="white" />
                  <Text style={styles.botonTexto}>Iniciar</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <Modal visible={mostrarCrearActividad} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Nueva Actividad</Text>
              <TouchableOpacity onPress={() => setMostrarCrearActividad(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.label}>Nombre *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: Análisis grupal"
                value={nombreActividad}
                onChangeText={setNombreActividad}
                placeholderTextColor="#D1D5DB"
              />

              <Text style={styles.label}>Duración (minutos) *</Text>
              <TextInput
                style={styles.input}
                placeholder="5"
                value={duracionActividad}
                onChangeText={setDuracionActividad}
                keyboardType="number-pad"
                placeholderTextColor="#D1D5DB"
              />

              <Text style={styles.label}>Descripción</Text>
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
                <Text style={styles.botonCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botonConfirmar}
                onPress={handleCrearActividad}
                disabled={cargandoAccion}
              >
                {cargandoAccion ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.botonConfirmarTexto}>Crear</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  titulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  botonCrear: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B5CF6',
    margin: 16,
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  botonCrearTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTexto: {
    marginTop: 12,
    color: '#9CA3AF',
    fontSize: 16,
  },
  actividadCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actividadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  actividadNombre: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeTexto: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
  },
  actividadInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoTexto: {
    fontSize: 13,
    color: '#6B7280',
  },
  botonIniciar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    padding: 10,
    borderRadius: 8,
    gap: 6,
    marginTop: 8,
  },
  botonTexto: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  estadoCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  seccionCard: {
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
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumero: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B5CF6',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  participanteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  participanteName: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  nombre: {
    fontSize: 14,
    color: '#374151',
  },
  estado: {
    fontSize: 12,
    color: '#6B7280',
    textTransform: 'capitalize',
  },
  botonGrabar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    padding: 16,
    borderRadius: 12,
    gap: 10,
  },
  emocionesList: {
    gap: 12,
  },
  emocionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  emocionNombre: {
    fontSize: 13,
    color: '#374151',
    width: 80,
  },
  barraContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barra: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 4,
  },
  porcentaje: {
    fontSize: 12,
    color: '#6B7280',
    width: 40,
    textAlign: 'right',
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
  emocionTextos: {
    flex: 1,
  },
  emocionLabel: {
    fontSize: 12,
    color: '#92400E',
  },
  emocionValor: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#92400E',
  },
  promedios: {
    flexDirection: 'row',
    gap: 12,
  },
  promedioItem: {
    flex: 1,
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    alignItems: 'center',
  },
  promedioLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  promedioValor: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 4,
  },
  grabandoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  tiempoTexto: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  instruccion: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  botonDetener: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  modalBody: {
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#1F2937',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  botonCancelar: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
  },
  botonCancelarTexto: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  botonConfirmar: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
  },
  botonConfirmarTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});