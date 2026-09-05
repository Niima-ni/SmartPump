import { api } from '../../../services/api'
import type {
  Intervention,
  InterventionCreationRequest,
  InterventionStatutRequest,
} from '../types/intervention.types'

export async function obtenirInterventions():
Promise<Intervention[]> {
  const response = await api.get<Intervention[]>(
    '/interventions',
  )

  return response.data
}

export async function obtenirInterventionParId(
  id: number,
): Promise<Intervention> {
  const response = await api.get<Intervention>(
    `/interventions/${id}`,
  )

  return response.data
}

export async function obtenirInterventionsParTechnicien(
  technicienId: number,
): Promise<Intervention[]> {
  const response = await api.get<Intervention[]>(
    `/interventions/technicien/${technicienId}`,
  )

  return response.data
}

export async function obtenirInterventionsParPompe(
  pompeId: number,
): Promise<Intervention[]> {
  const response = await api.get<Intervention[]>(
    `/interventions/pompe/${pompeId}`,
  )

  return response.data
}

export async function creerIntervention(
  donnees: InterventionCreationRequest,
): Promise<Intervention> {
  const response = await api.post<Intervention>(
    '/interventions',
    donnees,
  )

  return response.data
}

export async function modifierStatutIntervention(
  id: number,
  donnees: InterventionStatutRequest,
): Promise<Intervention> {
  const response = await api.put<Intervention>(
    `/interventions/${id}/statut`,
    donnees,
  )

  return response.data
}

export async function supprimerIntervention(
  id: number,
): Promise<void> {
  await api.delete(`/interventions/${id}`)
}

export async function telechargerRapportPdf(
  id: number,
): Promise<void> {
  const response = await api.get<Blob>(
    `/interventions/${id}/rapport-pdf`,
    {
      responseType: 'blob',
    },
  )

  const url = window.URL.createObjectURL(response.data)
  const lien = document.createElement('a')

  lien.href = url
  lien.download = `rapport-intervention-${id}.pdf`

  document.body.appendChild(lien)
  lien.click()
  lien.remove()

  window.URL.revokeObjectURL(url)
}