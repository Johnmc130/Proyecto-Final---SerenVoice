// components/ActividadesGrupales/styles.ts
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },

  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  titulo: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },

  notificationBadge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },

  notificationBadgeTexto: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },

  botonCrearActividad: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  botonCrearTexto: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },

  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },

  errorTexto: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 32,
  },

  emptyTexto: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },

  seccionTitulo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 20,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Tarjeta de actividad
  actividadCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },

  actividadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },

  actividadTitulo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  actividadNombre: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },

  estadoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },

  estadoPendiente: {
    backgroundColor: '#FEF3C7',
  },

  estadoIniciada: {
    backgroundColor: '#DBEAFE',
  },

  estadoEnProgreso: {
    backgroundColor: '#DCFCE7',
  },

  estadoFinalizada: {
    backgroundColor: '#F3E8FF',
  },

  estadoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1F2937',
  },

  actividadDescripcion: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 18,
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
    fontSize: 12,
    color: '#6B7280',
  },

  progressBarContainer: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    marginBottom: 12,
    overflow: 'hidden',
  },

  progressBar: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 3,
  },

  actividadBotones: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },

  botonIniciar: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: '#10B981',
    borderRadius: 8,
    gap: 6,
  },

  botonParticipar: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
    gap: 6,
  },

  botonResultados: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    gap: 6,
  },

  botonTexto: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },

  actividadFecha: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },

  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    minHeight: '80%',
    paddingTop: 16,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  modalTitulo: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },

  modalBody: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },

  input: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    fontSize: 14,
    color: '#1F2937',
  },

  textarea: {
    paddingVertical: 12,
    minHeight: 100,
    textAlignVertical: 'top',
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
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  botonCancelarTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },

  botonGuardar: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  botonGuardarDisabled: {
    opacity: 0.6,
  },

  botonGuardarTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },

  // Pantalla de Participación
  participacionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  estadoCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#0EA5E9',
  },

  estadoIndicador: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#D1D5DB',
  },

  indicadorActivo: {
    backgroundColor: '#EF4444',
  },

  estadoTextos: {
    flex: 1,
  },

  estadoLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },

  estadoValor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },

  indicadorGrabar: {
    animation: 'pulse',
  },

  participacionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  statItem: {
    alignItems: 'center',
    gap: 6,
  },

  statNumero: {
    fontSize: 16,
    fontWeight: '700',
    color: '#8B5CF6',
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
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },

  participanteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },

  participanteNombre: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },

  participanteNameText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },

  tuTexto: {
    fontSize: 12,
    color: '#8B5CF6',
    fontWeight: '500',
  },

  participanteEstado: {
    alignItems: 'flex-end',
  },

  estadoChip: {
    fontSize: 10,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },

  estadoChipCompletado: {
    backgroundColor: '#DCFCE7',
    color: '#15803D',
  },

  estadoChipConectado: {
    backgroundColor: '#DBEAFE',
    color: '#0C4A6E',
  },

  estadoChipAceptado: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
  },

  estadoChipInvitado: {
    backgroundColor: '#F3E8FF',
    color: '#6B21A8',
  },

  grabacionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  grabandoCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },

  tiempoGrabacion: {
    alignItems: 'center',
    marginBottom: 20,
  },

  tiempoTexto: {
    fontSize: 32,
    fontWeight: '700',
    color: '#EF4444',
    marginTop: 8,
    fontVariant: ['tabular-nums'],
  },

  grabandoLabel: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 18,
  },

  botonGrabar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    gap: 12,
  },

  botonTextoGrabar: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },

  botonDetenerGrabacion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    gap: 10,
  },

  resultadoCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },

  resultadoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },

  resultadoTitulo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#15803D',
  },

  emocionesList: {
    gap: 12,
    marginBottom: 16,
  },

  emocionItem: {
    gap: 6,
  },

  emocionNombre: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },

  emocionBarraContainer: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },

  emocionBarra: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 3,
  },

  emocionValor: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'right',
  },

  nivelesContainer: {
    flexDirection: 'row',
    gap: 8,
  },

  nivelCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },

  nivelLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 4,
  },

  nivelValor: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8B5CF6',
  },

  resultadosFinales: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    borderLeftWidth: 4,
    borderLeftColor: '#FCD34D',
  },

  emocionDominante: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },

  emocionDominanteTexto: {
    flex: 1,
  },

  emocionDominanteLabel: {
    fontSize: 12,
    color: '#92400E',
    marginBottom: 4,
  },

  emocionDominanteValor: {
    fontSize: 16,
    fontWeight: '700',
    color: '#D97706',
    textTransform: 'capitalize',
  },

  promediosContainer: {
    gap: 8,
    marginBottom: 16,
  },

  promedioItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },

  promedioLabel: {
    fontSize: 12,
    color: '#6B7280',
  },

  promedioValor: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },

  subTitulo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },

  recomendacionesContainer: {
    gap: 10,
  },

  recomendacionItem: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#FFFBEB',
    borderRadius: 8,
  },

  recomendacionTexto: {
    flex: 1,
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },

  loadingOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },

  loadingTexto: {
    marginTop: 12,
    color: 'white',
    fontSize: 14,
  },
});
