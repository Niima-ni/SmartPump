import { api } from '../../../services/api'
import type {
  Pompe,
  PompeRequest,
  Station,
} from '../types/pompe.types'

export async function listerPompes(): Promise<Pompe[]> {
  const response = await api.get<Pompe[]>('/pompes')
  return response.data
}

export async function trouverPompe(
  id: number,
): Promise<Pompe> {
  const response = await api.get<Pompe>(
    `/pompes/${id}`,
  )

  return response.data
}

export async function creerPompe(
  pompe: PompeRequest,
): Promise<Pompe> {
  const response = await api.post<Pompe>(
    '/pompes',
    pompe,
  )

  return response.data
}

export async function modifierPompe(
  id: number,
  pompe: PompeRequest,
): Promise<Pompe> {
  const response = await api.put<Pompe>(
    `/pompes/${id}`,
    pompe,
  )

  return response.data
}

export async function supprimerPompe(
  id: number,
): Promise<void> {
  await api.delete(`/pompes/${id}`)
}

export async function listerStations(): Promise<Station[]> {
  const response = await api.get<Station[]>('/stations')
  return response.data
}