import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useNotificaciones, Notificacion } from '../../../../../Downloads/hooks/useNotificaciones';

export default function NotificacionesWidget() {
  const router = useRouter();
  const { 
    notificaciones, 
    noLeidas, 
    marcarComoLeida, 
    marcarTodasComoLeidas,
    cargarNotificaciones,
    loading 
  } = useNotificaciones();
  
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Polling de notificaciones cada 5 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      cargarNotificaciones();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await cargarNotificaciones();
    setRefreshing(false);
  };

  const handleNotificacionPress = async (notif: Notificacion) => {
    // Marcar como leída
    const notifId = notif.id_notificacion || notif.id;
    if (notifId) {
      await marcarComoLeida(notifId);
    }

    // Cerrar modal
    setModalVisible(false);

    // Navegar según el tipo
    const tipo = notif.tipo_notificacion || notif.tipo;
    
    if (tipo === 'actividad_grupo') {
      // Navegar a la actividad
      if (notif.id_referencia) {
        router.push(`/(auth)/PaginaUsuario/ActividadDetalle?id=${notif.id_referencia}` as any);
      }
    } else if (tipo === 'grupo') {
      // Navegar al grupo
      if (notif.id_referencia) {
        router.push(`/(auth)/PaginaUsuario/GrupoDetalle?id=${notif.id_referencia}` as any);
      }
    } else if (notif.url_accion) {
      // Usar URL de acción personalizada
      router.push(notif.url_accion as any);
    }
  };

  const getNotificacionIcon = (tipo: string | undefined) => {
    switch (tipo?.toLowerCase()) {
      case 'actividad_grupo':
        return 'mic-outline';
      case 'grupo':
        return 'people-outline';
      case 'alerta':
      case 'critica':
        return 'alert-circle-outline';
      case 'logro':
        return 'trophy-outline';
      case 'recomendacion':
        return 'bulb-outline';
      default:
        return 'notifications-outline';
    }
  };

  const getNotificacionColor = (prioridad: string | undefined) => {
    switch (prioridad?.toLowerCase()) {
      case 'critica':
        return '#EF4444';
      case 'alta':
        return '#F59E0B';
      case 'media':
        return '#3B82F6';
      default:
        return '#8B5CF6';
    }
  };

  const formatearFecha = (fecha: string | undefined) => {
    if (!fecha) return 'Hace poco';
    
    const ahora = new Date();
    const fechaNotif = new Date(fecha);
    const diff = Math.floor((ahora.getTime() - fechaNotif.getTime()) / 1000);

    if (diff < 60) return 'Ahora';
    if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `Hace ${Math.floor(diff / 3600)} h`;
    return `Hace ${Math.floor(diff / 86400)} días`;
  };

  return (
    <>
      {/* Badge de notificaciones */}
      <TouchableOpacity 
        style={styles.badge}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="notifications-outline" size={24} color="#fff" />
        {noLeidas > 0 && (
          <View style={styles.badgeNumber}>
            <Text style={styles.badgeText}>
              {noLeidas > 99 ? '99+' : noLeidas}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Modal de notificaciones */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Notificaciones</Text>
            <View style={styles.headerActions}>
              {noLeidas > 0 && (
                <TouchableOpacity 
                  onPress={async () => {
                    await marcarTodasComoLeidas();
                    Alert.alert('✓', 'Todas marcadas como leídas');
                  }}
                  style={styles.headerButton}
                >
                  <Ionicons name="checkmark-done" size={20} color="#fff" />
                </TouchableOpacity>
              )}
              <TouchableOpacity 
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Lista de notificaciones */}
          <ScrollView 
            style={styles.notificationsList}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            {notificaciones.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="notifications-off-outline" size={64} color="#D1D5DB" />
                <Text style={styles.emptyText}>No hay notificaciones</Text>
                <Text style={styles.emptySubtext}>
                  Las notificaciones de actividades aparecerán aquí
                </Text>
              </View>
            ) : (
              notificaciones.map((notif) => {
                const id = notif.id_notificacion || notif.id;
                const esLeida = notif.leida || notif.visto;
                const tipo = notif.tipo_notificacion || notif.tipo;
                
                return (
                  <TouchableOpacity
                    key={id}
                    style={[
                      styles.notificationItem,
                      !esLeida && styles.notificationItemUnread
                    ]}
                    onPress={() => handleNotificacionPress(notif)}
                  >
                    {/* Icono */}
                    <View 
                      style={[
                        styles.notificationIcon,
                        { backgroundColor: getNotificacionColor(notif.prioridad) }
                      ]}
                    >
                      <Ionicons 
                        name={getNotificacionIcon(tipo) as any}
                        size={20} 
                        color="#fff" 
                      />
                    </View>

                    {/* Contenido */}
                    <View style={styles.notificationContent}>
                      <Text style={styles.notificationTitle} numberOfLines={2}>
                        {notif.titulo || 'Notificación'}
                      </Text>
                      <Text style={styles.notificationMessage} numberOfLines={3}>
                        {notif.mensaje || 'Sin mensaje'}
                      </Text>
                      <Text style={styles.notificationDate}>
                        {formatearFecha(notif.fecha_creacion || notif.fecha_notificacion)}
                      </Text>
                    </View>

                    {/* Indicador de no leída */}
                    {!esLeida && <View style={styles.unreadDot} />}
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'relative',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  badgeNumber: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  modalHeader: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerButton: {
    padding: 4,
  },
  closeButton: {
    padding: 4,
  },

  // Lista
  notificationsList: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyText: {
    marginTop: 16,
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    marginTop: 8,
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
  },

  // Item de notificación
  notificationItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    alignItems: 'flex-start',
    gap: 12,
  },
  notificationItemUnread: {
    backgroundColor: '#F3F0FF',
  },
  notificationIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    lineHeight: 20,
  },
  notificationMessage: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 6,
    lineHeight: 18,
  },
  notificationDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#8B5CF6',
    marginTop: 6,
  },
});