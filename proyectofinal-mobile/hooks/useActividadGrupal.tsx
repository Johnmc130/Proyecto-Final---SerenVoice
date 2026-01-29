// hooks/useActividadGrupal.tsx
import { useState, useCallback, useEffect } from 'react';
import ApiClient from '../constants/ApiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Participante {
  id_participacion: number;
  id_usuario: number;
  nombre: string;  // ← Cambiado de nombre_usuario
  estado: 'invitado' | 'conectado' | 'completado';
  completada: number;  // ← Agregado
  fecha_registro?: string;
  fecha_conexion?: string;
  fecha_completada?: string;
  notas_participante?: string;
  estado_emocional_antes?: string;
  estado_emocional_despues?: string;
}

export interface ActividadGrupal {
  id_actividad: number;
  id_grupo: number;
  titulo: string;
  nombre?: string;
  descripcion?: string;
  duracion_estimada: number;
  duracion_minutos?: number;
  estado?: 'pendiente' | 'iniciada' | 'en_progreso' | 'finalizada';
  id_creador: number;
  fecha_programada?: string;
  completada: number;
  activo: number;
  es_actividad_voz: number;
  total_participantes?: number;
  participantes_conectados?: number;
  participantes_completados?: number;
}

export interface ResultadoGrupal {
  id_resultado: number;
  emocion_dominante: string;
  nivel_estres_promedio: number;
  nivel_ansiedad_promedio: number;
  confianza_promedio: number;
  emociones_promedio?: any;
  fecha_calculo: string;
}

export function useActividadGrupal() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actividades, setActividades] = useState<ActividadGrupal[]>([]);
  const [actividadActual, setActividadActual] = useState<ActividadGrupal | null>(null);
  const [participantes, setParticipantes] = useState<Participante[]>([]);
  const [resultado, setResultado] = useState<ResultadoGrupal | null>(null);

  const getToken = async () => {
    try {
      // Intentar con 'token' primero (usado por useAuth)
      let token = await AsyncStorage.getItem('token');
      if (!token) {
        token = await AsyncStorage.getItem('userToken');
      }
      return token;
    } catch {
      return null;
    }
  };

  // ✅ NUEVA FUNCIÓN: Obtener una actividad específica por ID
  const obtenerActividad = useCallback(async (actividadId: number) => {
    try {
      setLoading(true);
      setError(null);
      const token = await getToken();
      console.log(`📋 Obteniendo actividad ${actividadId}...`);
      const response = await ApiClient.get(`/actividades_grupo/${actividadId}`, token);
      console.log('📥 Respuesta actividad:', JSON.stringify(response, null, 2));
      if (response.success && response.data) {
        const actividad = {
          ...response.data,
          nombre: response.data.titulo || response.data.nombre,
          duracion_minutos: response.data.duracion_estimada || response.data.duracion_minutos || 5,
        };
        setActividadActual(actividad);
        console.log(`✅ Actividad cargada: ${actividad.nombre || actividad.titulo}`);
        return actividad;
      }
      throw new Error(response.error || 'Actividad no encontrada');
    } catch (err: any) {
      const errorMsg = err.message || 'Error al obtener actividad';
      setError(errorMsg);
      console.error('❌ obtenerActividad:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const obtenerActividades = useCallback(async (grupoId: number) => {
    try {
      setLoading(true);
      setError(null);
      const token = await getToken();
      console.log(`📋 Obteniendo actividades del grupo ${grupoId}...`);
      const response = await ApiClient.get(`/actividades_grupo/grupo/${grupoId}`, token);
      console.log('📥 Respuesta:', JSON.stringify(response, null, 2));
      if (response.success && Array.isArray(response.data)) {
        const actividadesNormalizadas = response.data.map((act: any) => ({
          ...act,
          nombre: act.titulo || act.nombre,
          duracion_minutos: act.duracion_estimada || act.duracion_minutos || 5,
        }));
        setActividades(actividadesNormalizadas);
        console.log(`✅ ${actividadesNormalizadas.length} actividades cargadas`);
        return actividadesNormalizadas;
      }
      setActividades([]);
      return [];
    } catch (err: any) {
      const errorMsg = err.message || 'Error al obtener actividades';
      setError(errorMsg);
      console.error('❌ obtenerActividades:', errorMsg);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const crearActividad = useCallback(async (grupoId: number, nombre: string, duracionMinutos: number, descripcion?: string) => {
    try {
      setLoading(true);
      setError(null);
      const token = await getToken();
      console.log(`📝 Creando actividad: ${nombre}`);
      const response = await ApiClient.post(`/actividades_grupo/${grupoId}/crear`, { nombre, duracion_minutos: duracionMinutos, descripcion: descripcion || '' }, token);
      console.log('📥 Respuesta crear:', JSON.stringify(response, null, 2));
      if (response.success && response.data) {
        console.log('✅ Actividad creada:', response.data);
        await obtenerActividades(grupoId);
        return response.data;
      }
      throw new Error(response.error || 'Error al crear actividad');
    } catch (err: any) {
      const errorMsg = err.message || 'Error al crear actividad';
      setError(errorMsg);
      console.error('❌ crearActividad:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [obtenerActividades]);

  const iniciarActividad = useCallback(async (actividadId: number) => {
    try {
      setLoading(true);
      setError(null);
      const token = await getToken();
      console.log(`🚀 Iniciando actividad ${actividadId}...`);
      const response = await ApiClient.post(`/actividades_grupo/${actividadId}/iniciar`, {}, token);
      console.log('📥 Respuesta iniciar:', JSON.stringify(response, null, 2));
      if (response.success) {
        console.log('✅ Actividad iniciada');
        console.log(`   📨 Notificaciones: ${response.data?.notificaciones_enviadas || 0}`);
        setActividades((prev) => prev.map((act) => act.id_actividad === actividadId ? { ...act, estado: 'iniciada' as const } : act));
        return response.data;
      }
      throw new Error(response.error || 'Error al iniciar');
    } catch (err: any) {
      const errorMsg = err.message || 'Error al iniciar actividad';
      setError(errorMsg);
      console.error('❌ iniciarActividad:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const marcarConectado = useCallback(async (actividadId: number) => {
    try {
      const token = await getToken();
      console.log(`🔌 Conectando a actividad ${actividadId}...`);
      const response = await ApiClient.post(`/actividades_grupo/${actividadId}/conectar`, {}, token);
      console.log('📥 Respuesta conectar:', JSON.stringify(response, null, 2));
      if (response.success) {
        console.log('✅ Conectado exitosamente');
        return response.data;
      }
      throw new Error(response.error || 'Error al conectar');
    } catch (err: any) {
      console.error('❌ marcarConectado:', err.message);
      return null;
    }
  }, []);

  // ✅ AGREGADO: grupoId como parámetro
  const obtenerParticipantes = useCallback(async (actividadId: number, grupoId: number) => {
    try {
      const token = await getToken();
      console.log(`👥 Obteniendo participantes de actividad ${actividadId} (grupo ${grupoId})...`);
      
      // ✅ Agregar grupoId en query string
      const response = await ApiClient.get(
        `/actividades_grupo/${actividadId}/participantes?grupoId=${grupoId}`,
        token
      );
      
      if (response.success && Array.isArray(response.data)) {
        setParticipantes(response.data);
        console.log(`✅ ${response.data.length} participantes obtenidos`);
        
        const completados = response.data.filter((p: Participante) => p.estado === 'completado').length;
        const conectados = response.data.filter((p: Participante) => p.estado === 'conectado' || p.estado === 'completado').length;
        
        setActividades((prev) => prev.map((act) => 
          act.id_actividad === actividadId 
            ? { 
                ...act, 
                participantes_completados: completados, 
                participantes_conectados: conectados, 
                total_participantes: response.data.length 
              } 
            : act
        ));
        
        return response.data;
      }
      return [];
    } catch (err: any) {
      console.error('❌ obtenerParticipantes:', err.message);
      return [];
    }
  }, []);

  const enviarAnalisis = useCallback(async (actividadId: number, audioData: Blob | FormData, duracion: number) => {
    try {
      setLoading(true);
      setError(null);
      const token = await getToken();
      console.log(`🎤 Enviando análisis...`);
      
      let formData: FormData;
      
      // Si ya es FormData, usarlo directamente; si es Blob, crear FormData
      if (audioData instanceof FormData) {
        formData = audioData;
      } else {
        formData = new FormData();
        formData.append('audio', audioData as any, 'audio.wav');
        formData.append('duracion', duracion.toString());
      }
      
      const response = await ApiClient.postFormData(`/actividades_grupo/${actividadId}/analizar`, formData, token);
      console.log('📥 Respuesta análisis:', JSON.stringify(response, null, 2));
      if (response.success && response.data) {
        console.log('✅ Análisis enviado');
        console.log(`   🎭 Emoción: ${response.data.emocion}`);
        if (response.data.todos_completados) {
          console.log('🎉 ¡Todos completaron!');
          await obtenerResultado(actividadId);
        }
        // ✅ NOTA: Necesitarás pasar grupoId aquí también
        // await obtenerParticipantes(actividadId, grupoId);
        return response.data;
      }
      throw new Error(response.error || 'Error al enviar análisis');
    } catch (err: any) {
      const errorMsg = err.message || 'Error al enviar análisis';
      setError(errorMsg);
      console.error('❌ enviarAnalisis:', errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const obtenerResultado = useCallback(async (actividadId: number) => {
    try {
      const token = await getToken();
      console.log(`📊 Obteniendo resultado...`);
      const response = await ApiClient.get(`/actividades_grupo/${actividadId}/resultado`, token);
      if (response.success && response.data) {
        setResultado(response.data.resultado_grupal);
        console.log('✅ Resultado obtenido');
        return response.data;
      }
      return null;
    } catch (err: any) {
      console.error('❌ obtenerResultado:', err.message);
      return null;
    }
  }, []);

  // ✅ Polling de participantes solo cuando la actividad está activa
  useEffect(() => {
    if (!actividadActual) return;
    if (actividadActual.estado !== 'iniciada' && actividadActual.estado !== 'en_progreso') return;
    
    console.log(`🔄 Iniciando polling para actividad ${actividadActual.id_actividad}`);
    
    const interval = setInterval(() => {
      // Polling cada 10 segundos para evitar rate limiting
      obtenerParticipantes(actividadActual.id_actividad, actividadActual.id_grupo);
    }, 10000);
    
    // Obtener participantes inmediatamente
    obtenerParticipantes(actividadActual.id_actividad, actividadActual.id_grupo);
    
    return () => {
      console.log(`🛑 Deteniendo polling para actividad ${actividadActual.id_actividad}`);
      clearInterval(interval);
    };
  }, [actividadActual?.id_actividad, actividadActual?.estado, actividadActual?.id_grupo, obtenerParticipantes]);

  // 🌟 Cargar resultado automáticamente si la actividad está completada
  useEffect(() => {
    if (!actividadActual) return;
    if (actividadActual.completada !== 1) return;
    if (resultado?.id_resultado) return; // Ya tenemos el resultado
    
    console.log('📊 Actividad completada detectada, cargando resultado guardado...');
    obtenerResultado(actividadActual.id_actividad);
  }, [actividadActual?.id_actividad, actividadActual?.completada, resultado, obtenerResultado]);

  return {
    loading,
    error,
    actividades,
    actividadActual,
    participantes,
    resultado,
    obtenerActividad,
    obtenerActividades,
    crearActividad,
    iniciarActividad,
    marcarConectado,
    enviarAnalisis,
    obtenerParticipantes,
    obtenerResultado,
    setActividadActual,
    setResultado,
  };
}