import { api } from '../../../services/api'
import type {
  Station,
  StationRequest,
} from '../types/station.types'

export async function listerStations(): Promise<Station[]> {
  const response = await api.get<Station[]>('/stations')
  return response.data
}

export async function trouverStation(
  id: number,
): Promise<Station> {
  const response = await api.get<Station>(
    `/stations/${id}`,
  )

  return response.data
}

export async function creerStation(
  station: StationRequest,
): Promise<Station> {
  const response = await api.post<Station>(
    '/stations',
    station,
  )

  return response.data
}

export async function modifierStation(
  id: number,
  station: StationRequest,
): Promise<Station> {
  const response = await api.put<Station>(
    `/stations/${id}`,
    station,
  )

  return response.data
}

export async function supprimerStation(
  id: number,
): Promise<void> {
  await api.delete(`/stations/${id}`)
}