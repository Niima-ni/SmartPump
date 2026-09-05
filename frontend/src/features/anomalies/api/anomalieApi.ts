import { api } from '../../../services/api'
import type {
  Anomalie,
  StatutAnomalie,
} from '../types/anomalie.types'

export async function obtenirAnomalies(
  nonTraitees = false,
): Promise<Anomalie[]> {
  const response = await api.get<Anomalie[]>(
    '/anomalies',
    {
      params: {
        nonTraitees,
      },
    },
  )

  return response.data
}

export async function changerStatutAnomalie(
  id: number,
  statut: StatutAnomalie,
): Promise<Anomalie> {
  const response = await api.patch<Anomalie>(
    `/anomalies/${id}/statut/${statut}`,
  )

  return response.data
}