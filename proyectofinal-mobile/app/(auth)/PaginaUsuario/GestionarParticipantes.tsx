import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import apiClient from "../../../constants/ApiClient";

// Nota: No necesitamos useAuth para este componente

interface Miembro {
  id_usuario: number;
  nombre: string;
  email: string;
  es_participante: boolean;
}

export default function GestionarParticipantes() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [miembros, setMiembros] = useState<Miembro[]>([]);
  const [actividadTitulo, setActividadTitulo] = useState("");
  const [grupoId, setGrupoId] = useState<number | null>(null);

  useEffect(() => {
    cargarDatos();
  }, [id]);

  // 🔄 Auto-refresh cuando se regresa a la pantalla
  useFocusEffect(
    useCallback(() => {
      console.log('📱 GestionarParticipantes: Pantalla enfocada, recargando datos...');
      cargarDatos();
    }, [id])
  );

  const cargarDatos = async () => {
    try {
      setLoading(true);

      console.log(`📋 Cargando datos para actividad ${id}...`);

      // Obtener actividad
      const actResponse = await apiClient.get(`/actividades_grupo/${id}`);
      console.log('📥 Respuesta actividad:', JSON.stringify(actResponse, null, 2));
      
      if (actResponse.success && actResponse.data) {
        setActividadTitulo(actResponse.data.titulo);
        setGrupoId(actResponse.data.id_grupo);

        console.log(`👥 Obteniendo miembros del grupo ${actResponse.data.id_grupo}...`);

        // Obtener miembros del grupo
        const grupoResponse = await apiClient.get(
          `/grupos/${actResponse.data.id_grupo}/miembros`
        );

        console.log('📥 Respuesta miembros grupo:', JSON.stringify(grupoResponse, null, 2));

        // Manejar tanto el formato {success: true, data: [...]} como array directo
        let miembrosData = [];
        if (Array.isArray(grupoResponse)) {
          // Respuesta es array directo
          miembrosData = grupoResponse;
        } else if (grupoResponse.success && grupoResponse.data) {
          // Respuesta tiene formato {success: true, data: [...]}
          miembrosData = grupoResponse.data;
        }

        if (miembrosData.length > 0) {
          console.log(`✅ ${miembrosData.length} miembros encontrados`);

          // Obtener participantes actuales
          const partResponse = await apiClient.get(
            `/actividades_grupo/${id}/participantes?grupoId=${actResponse.data.id_grupo}`
          );

          console.log('📥 Respuesta participantes:', JSON.stringify(partResponse, null, 2));

          const participantesIds = partResponse.success
            ? partResponse.data.map((p: any) => p.id_usuario)
            : [];

          console.log(`🎯 IDs de participantes actuales:`, participantesIds);

          // Combinar datos
          const miembrosConEstado = miembrosData.map((m: any) => ({
            id_usuario: m.id_usuario,
            nombre: m.nombre,
            email: m.correo || m.email || "",
            es_participante: participantesIds.includes(m.id_usuario),
          }));

          console.log(`✅ Miembros con estado:`, miembrosConEstado);
          setMiembros(miembrosConEstado);
        } else {
          console.warn('⚠️ No se obtuvieron miembros del grupo');
        }
      } else {
        console.warn('⚠️ No se obtuvo la actividad');
      }
    } catch (error) {
      console.error("❌ Error al cargar datos:", error);
      Alert.alert("Error", "No se pudieron cargar los datos");
    } finally {
      setLoading(false);
    }
  };

  const toggleParticipante = async (miembro: Miembro) => {
    try {
      setGuardando(true);

      if (miembro.es_participante) {
        // Eliminar participante
        const response = await apiClient.delete(
          `/actividades_grupo/${id}/participantes/${miembro.id_usuario}`
        );

        if (response.success) {
          setMiembros((prev) =>
            prev.map((m) =>
              m.id_usuario === miembro.id_usuario
                ? { ...m, es_participante: false }
                : m
            )
          );
          Alert.alert("✅ Eliminado", `${miembro.nombre} ya no participa`);
        } else {
          Alert.alert("Error", response.error || "No se pudo eliminar");
        }
      } else {
        // Agregar participante
        const response = await apiClient.post(
          `/actividades_grupo/${id}/participantes`,
          { id_usuario: miembro.id_usuario }
        );

        if (response.success) {
          setMiembros((prev) =>
            prev.map((m) =>
              m.id_usuario === miembro.id_usuario
                ? { ...m, es_participante: true }
                : m
            )
          );
          Alert.alert("✅ Agregado", `${miembro.nombre} ahora participa`);
        } else {
          Alert.alert("Error", response.error || "No se pudo agregar");
        }
      }
    } catch (error: any) {
      console.error("Error:", error);
      Alert.alert("Error", error.message || "Operación fallida");
    } finally {
      setGuardando(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4a90e2" />
          <Text style={styles.loadingText}>Cargando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={["#1e3c72", "#2a5298", "#4a90e2"]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Gestionar Participantes</Text>
            <Text style={styles.headerSubtitle}>{actividadTitulo}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={20} color="#4a90e2" />
          <Text style={styles.infoText}>
            Toca el botón + o - para agregar o quitar participantes
          </Text>
        </View>

        <View style={styles.miembrosList}>
          {miembros.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={60} color="#9CA3AF" />
              <Text style={styles.emptyTitle}>No hay miembros en el grupo</Text>
              <Text style={styles.emptySubtitle}>
                Agrega miembros al grupo primero desde la sección de grupos
              </Text>
            </View>
          ) : (
            miembros.map((miembro) => (
            <View key={miembro.id_usuario} style={styles.miembroCard}>
              <View style={styles.miembroInfo}>
                <View
                  style={[
                    styles.avatar,
                    {
                      backgroundColor: miembro.es_participante
                        ? "#10B981"
                        : "#9CA3AF",
                    },
                  ]}
                >
                  <Text style={styles.avatarText}>
                    {miembro.nombre.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.miembroTexto}>
                  <Text style={styles.miembroNombre}>{miembro.nombre}</Text>
                  {miembro.email && (
                    <Text style={styles.miembroEmail}>{miembro.email}</Text>
                  )}
                  <Text
                    style={[
                      styles.estadoBadge,
                      {
                        color: miembro.es_participante ? "#059669" : "#6B7280",
                      },
                    ]}
                  >
                    {miembro.es_participante ? "✓ Participa" : "○ No participa"}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  {
                    backgroundColor: miembro.es_participante
                      ? "#EF4444"
                      : "#10B981",
                  },
                ]}
                onPress={() => toggleParticipante(miembro)}
                disabled={guardando}
              >
                {guardando ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons
                    name={miembro.es_participante ? "remove" : "add"}
                    size={24}
                    color="#fff"
                  />
                )}
              </TouchableOpacity>
            </View>
          ))
          )}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6B7280",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: {
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#e0e7ff",
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: "#1E40AF",
    lineHeight: 20,
  },
  miembrosList: {
    gap: 12,
  },
  miembroCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  miembroInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  miembroTexto: {
    flex: 1,
  },
  miembroNombre: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 2,
  },
  miembroEmail: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 4,
  },
  estadoBadge: {
    fontSize: 12,
    fontWeight: "500",
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginTop: 16,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 8,
    textAlign: "center",
    lineHeight: 20,
  },});
