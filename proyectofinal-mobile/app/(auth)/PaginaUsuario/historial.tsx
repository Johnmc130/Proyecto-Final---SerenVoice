import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {
  History,
  Eye,
  Clock,
  Mic,
  AlertTriangle,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import { useAnalisis } from "../../../hooks/useAnalisis";
import { useAuth } from "../../../hooks/useAuth";
import { colors } from "../../../constants/theme";

interface HistorialItem {
  id: number;
  fecha: string;
  audio: string;
  duracion: string;
  estado: string;
  estres?: number | null;
  ansiedad?: number | null;
}

const Historial: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth(); // 👈 usuario logueado
  const { getHistory, loading } = useAnalisis();

  const [history, setHistory] = useState<HistorialItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Helper type-guard to validate numeric values used across the component
  const isValidNumber = (v: unknown): v is number =>
    typeof v === "number" && !isNaN(v as number) && isFinite(v as number);

  const cargarHistorial = async () => {
    try {
      setError(null);

      const res = await getHistory(20); // límite opcional

      if (!res.success) {
        throw new Error(res.error);
      }

      // Mapear los campos del backend a los nombres esperados por el frontend
      const mapped = (res.data || []).map((item: any) => ({
        id: item.id_analisis || item.id || 0,
        fecha: item.fecha_analisis || item.fecha || '',
        audio: item.nombre_archivo || item.audio || '',
        duracion: item.duracion != null ? String(item.duracion) : '',
        estado: item.estado_analisis || item.estado || '',
        estres: typeof item.nivel_estres !== 'undefined' ? Number(item.nivel_estres) : null,
        ansiedad: typeof item.nivel_ansiedad !== 'undefined' ? Number(item.nivel_ansiedad) : null,
      }));
      setHistory(mapped);
    } catch (err: any) {
      console.error("❌ Error historial:", err.message);
      setError("No se pudo cargar el historial del usuario.");
    }
  };

  useEffect(() => {
    if (user) {
      cargarHistorial();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Función para formatear fecha
  const formatearFecha = (fecha: string): string => {
    if (!fecha) return "—";
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // =============================
  // 🔄 LOADING
  // =============================
  if (loading) {
    return (
      <LinearGradient
        colors={[colors.gradient.start, colors.gradient.middle, colors.gradient.end]}
        style={styles.center}
      >
        <ActivityIndicator size="large" color={colors.accent.primary} />
        <Text style={styles.loadingText}>Cargando historial...</Text>
      </LinearGradient>
    );
  }

  // =============================
  // ❌ ERROR
  // =============================
  if (error) {
    return (
      <LinearGradient
        colors={[colors.gradient.start, colors.gradient.middle, colors.gradient.end]}
        style={styles.center}
      >
        <AlertTriangle size={40} color={colors.status.warning} />
        <Text style={styles.errorText}>{error}</Text>
      </LinearGradient>
    );
  }

  // =============================
  // ✅ UI
  // =============================
  return (
    <LinearGradient
      colors={[colors.gradient.start, colors.gradient.middle, colors.gradient.end]}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <History size={28} color={colors.accent.primary} />
          <Text style={styles.title}>Historial de Análisis</Text>
        </View>

      <Text style={styles.subtitle}>
        Análisis realizados por {user?.nombre}
      </Text>

      {/* ANÁLISIS BREVE */}
      {history.length > 0 && (() => {
        const analizados = history.filter(h => isValidNumber(h.estres) && isValidNumber(h.ansiedad));
        const promEstres = analizados.length
          ? analizados.reduce((sum: number, h: HistorialItem) => sum + (h.estres as number), 0) / analizados.length
          : null;
        const promAnsiedad = analizados.length
          ? analizados.reduce((sum: number, h: HistorialItem) => sum + (h.ansiedad as number), 0) / analizados.length
          : null;
        return (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>📊 Resumen Breve</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Promedio Estrés</Text>
                <Text style={styles.summaryValue}>
                  {isValidNumber(promEstres) ? `${promEstres.toFixed(1)}%` : '—'}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Promedio Ansiedad</Text>
                <Text style={styles.summaryValue}>
                  {isValidNumber(promAnsiedad) ? `${promAnsiedad.toFixed(1)}%` : '—'}
                </Text>
              </View>
            </View>
          </View>
        );
      })()}

      {history.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <History size={64} color={colors.accent.primary} />
          </View>
          <Text style={styles.emptyTitle}>Sin Análisis Todavía</Text>
          <Text style={styles.emptyText}>
            Comienza tu primer análisis de voz para ver tu historial aquí
          </Text>
        </View>
      ) : (
        history.map((item, index) => (
          <View key={item.id ? `item-${item.id}` : `item-${index}`} style={styles.card}>
            {/* Header de la tarjeta con gradiente sutil */}
            <LinearGradient
              colors={['rgba(77, 212, 172, 0.1)', 'transparent']}
              style={styles.cardHeader}
            >
              <View style={styles.cardTop}>
                <View style={styles.dateContainer}>
                  <Ionicons name="calendar-outline" size={16} color={colors.accent.primary} />
                  <Text style={styles.date}>{formatearFecha(item.fecha)}</Text>
                </View>
                {(() => {
                  if (isValidNumber(item.estres) && isValidNumber(item.ansiedad)) {
                    return (
                      <View style={[styles.statusBadge, styles.statusSuccess]}>
                        <Ionicons name="checkmark-circle" size={14} color={colors.emotions.calm} />
                        <Text style={[styles.statusText, {color: colors.emotions.calm}]}>Completado</Text>
                      </View>
                    );
                  } else {
                    return (
                      <View style={[styles.statusBadge, styles.statusPending]}>
                        <ActivityIndicator size="small" color={colors.status.warning} />
                        <Text style={[styles.statusText, {color: colors.status.warning}]}>Procesando</Text>
                      </View>
                    );
                  }
                })()}
              </View>
            </LinearGradient>

            {/* Info del audio */}
            <View style={styles.audioInfo}>
              <View style={styles.audioIcon}>
                <Ionicons name="mic" size={24} color={colors.accent.primary} />
              </View>
              <View style={styles.audioDetails}>
                <Text style={styles.audioName} numberOfLines={1}>{item.audio}</Text>
                <View style={styles.durationRow}>
                  <Ionicons name="time-outline" size={14} color={colors.text.muted} />
                  <Text style={styles.durationText}>{item.duracion}</Text>
                </View>
              </View>
            </View>

            {(() => {
              if (isValidNumber(item.estres) && isValidNumber(item.ansiedad)) {
                const maxValue = Math.max(item.estres as number, item.ansiedad as number);
                const nivelColor = maxValue > 70 ? colors.status.error : maxValue > 40 ? colors.status.warning : colors.emotions.calm;
                
                return (
                  <View style={styles.metrics}>
                    {/* Métrica de Estrés */}
                    <View style={styles.metricCard}>
                      <View style={styles.metricHeader}>
                        <Ionicons name="flash-outline" size={20} color={colors.status.error} />
                        <Text style={styles.metricLabel}>Estrés</Text>
                      </View>
                      <Text style={[styles.metricValue, {color: colors.status.error}]}>{item.estres}%</Text>
                      <View style={styles.metricBar}>
                        <View style={[styles.metricFill, {width: `${item.estres}%`, backgroundColor: colors.status.error}]} />
                      </View>
                    </View>

                    {/* Métrica de Ansiedad */}
                    <View style={styles.metricCard}>
                      <View style={styles.metricHeader}>
                        <Ionicons name="alert-circle-outline" size={20} color={colors.status.warning} />
                        <Text style={styles.metricLabel}>Ansiedad</Text>
                      </View>
                      <Text style={[styles.metricValue, {color: colors.status.warning}]}>{item.ansiedad}%</Text>
                      <View style={styles.metricBar}>
                        <View style={[styles.metricFill, {width: `${item.ansiedad}%`, backgroundColor: colors.status.warning}]} />
                      </View>
                    </View>
                  </View>
                );
              } else {
                return (
                  <View style={styles.pendingCard}>
                    <Ionicons name="hourglass-outline" size={24} color={colors.text.muted} />
                    <Text style={styles.pendingText}>
                      Análisis en proceso...
                    </Text>
                  </View>
                );
              }
            })()}

            {/* Botón de acción */}
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push(`/(auth)/PaginaUsuario/resultado-detallado/${item.id}`)}
            >
              <LinearGradient
                colors={[colors.accent.primary, colors.accent.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.actionButtonGradient}
              >
                <Text style={styles.actionButtonText}>Ver Análisis Completo</Text>
                <Ionicons name="arrow-forward" size={18} color={colors.background.primary} />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ))
      )}

      <Text style={styles.footer}>
        © {new Date().getFullYear()} SerenVoice
      </Text>
      </ScrollView>
    </LinearGradient>
  );
};

export default Historial;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.text.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.text.secondary,
    marginBottom: 24,
    fontSize: 15,
  },
  summaryCard: {
    backgroundColor: colors.background.elevated,
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border.light,
    shadowColor: colors.accent.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.accent.primary,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  summaryItem: {
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 13,
    color: colors.text.secondary,
    marginBottom: 6,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.accent.primary,
  },
  card: {
    backgroundColor: colors.background.card,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border.default,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  cardHeader: {
    padding: 16,
    paddingBottom: 12,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  date: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text.primary,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusSuccess: {
    backgroundColor: 'rgba(77, 212, 172, 0.15)',
  },
  statusPending: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  audioInfo: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  audioIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(77, 212, 172, 0.15)',
    justifyContent: "center",
    alignItems: "center",
  },
  audioDetails: {
    flex: 1,
  },
  audioName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text.primary,
    marginBottom: 4,
  },
  durationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  durationText: {
    fontSize: 13,
    color: colors.text.muted,
  },
  metrics: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.background.elevated,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  metricHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text.secondary,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 8,
  },
  metricBar: {
    height: 4,
    backgroundColor: colors.background.primary,
    borderRadius: 2,
    overflow: "hidden",
  },
  metricFill: {
    height: "100%",
    borderRadius: 2,
  },
  pendingCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  pendingText: {
    color: colors.text.muted,
    fontSize: 14,
  },
  actionButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    overflow: "hidden",
  },
  actionButtonGradient: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
  },
  actionButtonText: {
    color: colors.background.primary,
    fontWeight: "700",
    fontSize: 15,
  },
  empty: {
    alignItems: "center",
    marginTop: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(77, 212, 172, 0.1)',
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text.primary,
    marginBottom: 8,
  },
  emptyText: {
    color: colors.text.muted,
    textAlign: "center",
    fontSize: 15,
    lineHeight: 22,
  },
  footer: {
    textAlign: "center",
    color: colors.text.muted,
    marginTop: 40,
    fontSize: 12,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background.primary,
  },
  loadingText: {
    marginTop: 10,
    color: colors.text.secondary,
  },
  errorText: {
    marginTop: 10,
    color: colors.status.error,
    textAlign: "center",
  },
});
