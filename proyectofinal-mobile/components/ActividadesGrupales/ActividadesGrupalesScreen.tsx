// components/ActividadesGrupales/ActividadesGrupalesScreen.tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { useActividadGrupal } from '../../hooks/useActividadGrupal';
import { useAuth } from '../../hooks/useAuth';
import styles from './styles';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface Props {
  grupoId: number;
  esCreador: boolean;
  onSeleccionarActividad: (actividad: any) => void;
}

export function ActividadesGrupalesScreen({
  grupoId,
  esCreador,
  onSeleccionarActividad,
}: Props) {
  const { user } = useAuth();
  const {
    actividades,
    loading,
    error,
    obtenerActividades,
    crearActividad,
    iniciarActividad,
    notificacionesNoLeidas,
  } = useActividadGrupal();

  const [refreshing, setRefreshing] = useState(false);
  const [mostrarModalCrear, setMostrarModalCrear] = useState(false);
  const [nombre, setNombre] = useState('');
  const [duracion, setDuracion] = useState('5');
  const [descripcion, setDescripcion] = useState('');
  const [cargando, setCargando] = useState(false);

  // Cargar actividades al montar
  useEffect(() => {
    cargarActividades();
  }, [grupoId]);

  const cargarActividades = async () => {
    setRefreshing(true);
    await obtenerActividades(grupoId);
    setRefreshing(false);
  };

  const handleCrearActividad = async () => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre de la actividad es requerido');
      return;
    }

    try {
      setCargando(true);
      const nuevaActividad = await crearActividad(
        grupoId,
        nombre.trim(),
        parseInt(duracion) || 5,
        descripcion.trim()
      );

      if (nuevaActividad) {
        Alert.alert('Éxito', 'Actividad creada correctamente');
        setNombre('');
        setDuracion('5');
        setDescripcion('');
        setMostrarModalCrear(false);
        await cargarActividades();
      }
    } catch (err) {
      Alert.alert('Error', 'No se pudo crear la actividad');
    } finally {
      setCargando(false);
    }
  };

  const handleIniciarActividad = async (actividadId: number) => {
    Alert.alert(
      'Confirmar',
      '¿Deseas iniciar la actividad? Se enviarán notificaciones a todos los miembros del grupo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Iniciar',
          style: 'default',
          onPress: async () => {
            try {
              setCargando(true);
              const resultado = await iniciarActividad(actividadId);
              if (resultado) {
                Alert.alert(
                  'Éxito',
                  `Se enviaron ${resultado.notificaciones_enviadas} notificaciones`
                );
                await cargarActividades();
              }
            } catch (err) {
              Alert.alert('Error', 'No se pudo iniciar la actividad');
            } finally {
              setCargando(false);
            }
          },
        },
      ]
    );
  };

  // Agrupar actividades por estado
  const actividadesPorEstado = useMemo(() => {
    const grouped: Record<string, any[]> = {
      pendiente: [],
      iniciada: [],
      en_progreso: [],
      finalizada: [],
    };

    actividades.forEach((act) => {
      if (grouped[act.estado]) {
        grouped[act.estado].push(act);
      }
    });

    return grouped;
  }, [actividades]);

  const renderActividadCard = (actividad: any) => {
    const puedeIniciar =
      esCreador && actividad.estado === 'pendiente' && actividad.usuario_creador_id === user?.id;
    const puedeParticipar = actividad.estado === 'iniciada' || actividad.estado === 'en_progreso';

    const porcentajeComplecion =
      actividad.total_participantes &&
      actividad.total_participantes > 0
        ? Math.round(
            ((actividad.participantes_completados || 0) / actividad.total_participantes) * 100
          )
        : 0;

    return (
      <TouchableOpacity
        key={actividad.id_actividad}
        style={styles.actividadCard}
        onPress={() => onSeleccionarActividad(actividad)}
      >
        <View style={styles.actividadHeader}>
          <View style={styles.actividadTitulo}>
            <Ionicons name="radio-button-on" size={16} color="#8B5CF6" />
            <ThemedText style={styles.actividadNombre}>{actividad.nombre}</ThemedText>
          </View>

          {/* Badge de estado */}
          <View
            style={[
              styles.estadoBadge,
              actividad.estado === 'pendiente' && styles.estadoPendiente,
              actividad.estado === 'iniciada' && styles.estadoIniciada,
              actividad.estado === 'en_progreso' && styles.estadoEnProgreso,
              actividad.estado === 'finalizada' && styles.estadoFinalizada,
            ]}
          >
            <ThemedText style={styles.estadoTexto}>
              {actividad.estado.toUpperCase()}
            </ThemedText>
          </View>
        </View>

        {/* Descripción */}
        {actividad.descripcion && (
          <ThemedText style={styles.actividadDescripcion}>
            {actividad.descripcion}
          </ThemedText>
        )}

        {/* Duración e info */}
        <View style={styles.actividadInfo}>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons name="clock-outline" size={14} color="#6B7280" />
            <ThemedText style={styles.infoTexto}>
              {actividad.duracion_minutos} min
            </ThemedText>
          </View>

          <View style={styles.infoItem}>
            <MaterialCommunityIcons name="people-outline" size={14} color="#6B7280" />
            <ThemedText style={styles.infoTexto}>
              {actividad.participantes_completados || 0}/{actividad.total_participantes || 0}
            </ThemedText>
          </View>

          {actividad.estado !== 'pendiente' && (
            <View style={styles.infoItem}>
              <MaterialCommunityIcons
                name={actividad.participantes_conectados > 0 ? 'wifi' : 'wifi-off'}
                size={14}
                color={actividad.participantes_conectados > 0 ? '#10B981' : '#EF4444'}
              />
              <ThemedText style={styles.infoTexto}>
                {actividad.participantes_conectados || 0} conectados
              </ThemedText>
            </View>
          )}
        </View>

        {/* Barra de progreso */}
        {(actividad.estado === 'iniciada' || actividad.estado === 'en_progreso') && (
          <View style={styles.progressBarContainer}>
            <View
              style={[styles.progressBar, { width: `${porcentajeComplecion}%` }]}
            />
          </View>
        )}

        {/* Botones de acción */}
        <View style={styles.actividadBotones}>
          {puedeIniciar && (
            <TouchableOpacity
              style={styles.botonIniciar}
              onPress={() => handleIniciarActividad(actividad.id_actividad)}
              disabled={cargando}
            >
              <Ionicons name="play" size={16} color="white" />
              <ThemedText style={styles.botonTexto}>Iniciar</ThemedText>
            </TouchableOpacity>
          )}

          {puedeParticipar && (
            <TouchableOpacity
              style={styles.botonParticipar}
              onPress={() => onSeleccionarActividad(actividad)}
            >
              <Ionicons name="microphone" size={16} color="white" />
              <ThemedText style={styles.botonTexto}>Participar</ThemedText>
            </TouchableOpacity>
          )}

          {actividad.estado === 'finalizada' && (
            <TouchableOpacity
              style={styles.botonResultados}
              onPress={() => onSeleccionarActividad(actividad)}
            >
              <Ionicons name="bar-chart" size={16} color="white" />
              <ThemedText style={styles.botonTexto}>Resultados</ThemedText>
            </TouchableOpacity>
          )}
        </View>

        {/* Fecha */}
        <ThemedText style={styles.actividadFecha}>
          {formatDistanceToNow(new Date(actividad.fecha_creacion), {
            locale: es,
            addSuffix: true,
          })}
        </ThemedText>
      </TouchableOpacity>
    );
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header con notificaciones */}
      <View style={styles.header}>
        <ThemedText style={styles.titulo}>Actividades del Grupo</ThemedText>
        {notificacionesNoLeidas > 0 && (
          <View style={styles.notificationBadge}>
            <ThemedText style={styles.notificationBadgeTexto}>
              {notificacionesNoLeidas}
            </ThemedText>
          </View>
        )}
      </View>

      {/* Botón de crear actividad (solo creadores) */}
      {esCreador && (
        <TouchableOpacity
          style={styles.botonCrearActividad}
          onPress={() => setMostrarModalCrear(true)}
        >
          <Ionicons name="add-circle" size={20} color="white" />
          <ThemedText style={styles.botonCrearTexto}>Nueva Actividad</ThemedText>
        </TouchableOpacity>
      )}

      {/* Contenido */}
      {loading && !refreshing ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle" size={48} color="#EF4444" />
          <ThemedText style={styles.errorTexto}>{error}</ThemedText>
        </View>
      ) : actividades.length === 0 ? (
        <View style={styles.centerContainer}>
          <MaterialCommunityIcons name="folder-open" size={48} color="#D1D5DB" />
          <ThemedText style={styles.emptyTexto}>
            No hay actividades en este grupo
          </ThemedText>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={cargarActividades} />}
        >
          {/* Actividades en progreso */}
          {actividadesPorEstado.iniciada.length > 0 && (
            <>
              <ThemedText style={styles.seccionTitulo}>En Progreso</ThemedText>
              {actividadesPorEstado.iniciada.map(renderActividadCard)}
            </>
          )}

          {actividadesPorEstado.en_progreso.length > 0 && (
            <>
              <ThemedText style={styles.seccionTitulo}>En Curso</ThemedText>
              {actividadesPorEstado.en_progreso.map(renderActividadCard)}
            </>
          )}

          {/* Actividades pendientes */}
          {actividadesPorEstado.pendiente.length > 0 && (
            <>
              <ThemedText style={styles.seccionTitulo}>Pendientes</ThemedText>
              {actividadesPorEstado.pendiente.map(renderActividadCard)}
            </>
          )}

          {/* Actividades finalizadas */}
          {actividadesPorEstado.finalizada.length > 0 && (
            <>
              <ThemedText style={styles.seccionTitulo}>Finalizadas</ThemedText>
              {actividadesPorEstado.finalizada.map(renderActividadCard)}
            </>
          )}
        </ScrollView>
      )}

      {/* Modal para crear actividad */}
      <Modal visible={mostrarModalCrear} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitulo}>Nueva Actividad</ThemedText>
              <TouchableOpacity onPress={() => setMostrarModalCrear(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <ThemedText style={styles.label}>Nombre *</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Ej: Análisis grupal de emociones"
                value={nombre}
                onChangeText={setNombre}
                placeholderTextColor="#D1D5DB"
              />

              <ThemedText style={styles.label}>Duración (minutos) *</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Ej: 5"
                value={duracion}
                onChangeText={setDuracion}
                keyboardType="number-pad"
                placeholderTextColor="#D1D5DB"
              />

              <ThemedText style={styles.label}>Descripción</ThemedText>
              <TextInput
                style={[styles.input, styles.textarea]}
                placeholder="Describe el objetivo de la actividad"
                value={descripcion}
                onChangeText={setDescripcion}
                multiline={true}
                numberOfLines={4}
                placeholderTextColor="#D1D5DB"
              />
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.botonCancelar}
                onPress={() => setMostrarModalCrear(false)}
                disabled={cargando}
              >
                <ThemedText style={styles.botonCancelarTexto}>Cancelar</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.botonGuardar, cargando && styles.botonGuardarDisabled]}
                onPress={handleCrearActividad}
                disabled={cargando}
              >
                {cargando ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <ThemedText style={styles.botonGuardarTexto}>Crear</ThemedText>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ThemedView>
  );
}
