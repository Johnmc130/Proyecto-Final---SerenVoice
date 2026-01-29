// components/ActividadesGrupales/index.tsx
import React, { useState } from 'react';
import { View } from 'react-native';
import { ActividadesGrupalesScreen } from './ActividadesGrupalesScreen';
import { ParticipacionActividadScreen } from './ParticipacionActividadScreen';

interface Props {
  grupoId: number;
  esCreador: boolean;
  nombreGrupo: string;
}

export function ActividadesGrupalesContainer({ grupoId, esCreador, nombreGrupo }: Props) {
  const [actividadSeleccionada, setActividadSeleccionada] = useState<any | null>(null);

  if (actividadSeleccionada) {
    return (
      <ParticipacionActividadScreen
        actividad={actividadSeleccionada}
        onVolver={() => setActividadSeleccionada(null)}
      />
    );
  }

  return (
    <ActividadesGrupalesScreen
      grupoId={grupoId}
      esCreador={esCreador}
      onSeleccionarActividad={setActividadSeleccionada}
    />
  );
}

export { ActividadesGrupalesScreen, ParticipacionActividadScreen };
