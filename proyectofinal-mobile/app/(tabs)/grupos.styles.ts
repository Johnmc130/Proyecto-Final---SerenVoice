// app/(tabs)/grupos.styles.ts
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },

  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
  },

  scrollView: {
    flex: 1,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Grupo Card
  grupoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#F3F4F6',
  },

  grupoIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  grupoInfo: {
    flex: 1,
  },

  grupoNombre: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },

  grupoSubtitulo: {
    fontSize: 12,
    color: '#6B7280',
  },

  // Botones principales
  botonCrear: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },

  botonCrearTexto: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },

  // Actividades
  actividadCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  actividadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  actividadNombre: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },

  actividadInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },

  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  infoTexto: {
    fontSize: 12,
    color: '#6B7280',
  },

  // Badges
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },

  badgeTexto: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Botones de acción
  botonIniciar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    gap: 6,
  },

  botonParticipar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: '#10B981',
    borderRadius: 8,
    gap: 6,
  },

  botonResultados: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
    gap: 6,
  },

  botonTexto: {
    color: 'white',
    fontWeight: '600',
    fontSize: 13,
  },

  // Grabando
  grabandoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 12,
  },

  grabandoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  tiempoTexto: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#8B5CF6',
    fontFamily: 'monospace',
  },

  instruccion: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
    textAlign: 'center',
  },

  botonGrabar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#10B981',
    borderRadius: 12,
    marginBottom: 16,
    gap: 12,
  },

  botonDetener: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    gap: 12,
    width: '100%',
  },

  // Cards en participación
  estadoCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  seccionCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  cardTitulo: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },

  // Stats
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

  // Participantes
  participanteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  participanteName: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },

  nombre: {
    fontSize: 14,
    fontWeight: '500',
  },

  estado: {
    fontSize: 12,
    color: '#6B7280',
  },

  // Emociones
  emocionesList: {
    gap: 12,
  },

  emocionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  emocionNombre: {
    fontSize: 12,
    fontWeight: '500',
    width: 70,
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
  },

  porcentaje: {
    fontSize: 12,
    fontWeight: '600',
    width: 40,
    textAlign: 'right',
  },

  // Resultados
  emocionDominante: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#FFFBEB',
    borderRadius: 8,
    marginBottom: 16,
    gap: 12,
  },

  emocionTextos: {
    flex: 1,
  },

  emocionLabel: {
    fontSize: 12,
    color: '#6B7280',
  },

  emocionValor: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },

  // Promedios
  promedios: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 12,
    marginBottom: 16,
  },

  promedioItem: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },

  promedioLabel: {
    fontSize: 12,
    color: '#6B7280',
  },

  promedioValor: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8B5CF6',
    marginTop: 4,
  },

  // Recomendaciones
  recomendaciones: {
    gap: 8,
  },

  recomendacionItem: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 8,
  },

  recomendacionTexto: {
    fontSize: 13,
    flex: 1,
    color: '#374151',
  },

  // Empty state
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },

  emptyTexto: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 12,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },

  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
    maxHeight: '80%',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  modalTitulo: {
    fontSize: 18,
    fontWeight: '600',
  },

  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
  },

  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },

  botonCancelar: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },

  botonCancelarTexto: {
    fontWeight: '600',
    color: '#6B7280',
  },

  botonConfirmar: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
  },

  botonConfirmarTexto: {
    fontWeight: '600',
    color: 'white',
  },
});

export default styles;
