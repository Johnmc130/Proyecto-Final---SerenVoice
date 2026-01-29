import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../constants';

export interface Notificacion {
  id_notificacion?: number;
  id?: number;
  titulo?: string;
  mensaje?: string;
  tipo?: string;
  tipo_notificacion?: string;
  leida?: boolean;
  visto?: boolean;
  fecha_creacion?: string;
  fecha_notificacion?: string;
  id_referencia?: number;
  tipo_referencia?: string;
  url_accion?: string;
  prioridad?: string;
}

export function useNotificaciones() {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [loading, setLoading] = useState(false);
  const [noLeidas, setNoLeidas] = useState(0);

  const cargarNotificaciones = useCallback(async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/api/notificaciones`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const notifs = Array.isArray(data) ? data : data?.data || data?.notificaciones || [];
        setNotificaciones(notifs);
        
        // Contar no leídas
        const count = notifs.filter((n: Notificacion) => !n.leida && !n.visto).length;
        setNoLeidas(count);
      }
    } catch (error) {
      console.log('Error cargando notificaciones:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const marcarComoLeida = useCallback(async (idNotificacion: number) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      await fetch(`${API_URL}/api/notificaciones/${idNotificacion}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      // Actualizar estado local
      setNotificaciones(prev => 
        prev.map(n => 
          n.id_notificacion === idNotificacion || n.id === idNotificacion
            ? { ...n, leida: true, visto: true }
            : n
        )
      );
      setNoLeidas(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.log('Error marcando notificación como leída:', error);
    }
  }, []);

  const marcarTodasComoLeidas = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      await fetch(`${API_URL}/api/notificaciones/read-all`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      // Actualizar estado local
      setNotificaciones(prev => 
        prev.map(n => ({ ...n, leida: true, visto: true }))
      );
      setNoLeidas(0);
    } catch (error) {
      console.log('Error marcando todas como leídas:', error);
    }
  }, []);

  useEffect(() => {
    cargarNotificaciones();
    // Recargar cada 30 segundos
    const interval = setInterval(cargarNotificaciones, 30000);
    return () => clearInterval(interval);
  }, [cargarNotificaciones]);

  return {
    notificaciones,
    noLeidas,
    loading,
    cargarNotificaciones,
    marcarComoLeida,
    marcarTodasComoLeidas,
  };
}
