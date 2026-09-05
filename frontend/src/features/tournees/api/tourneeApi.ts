import { api } from '../../../services/api'
import type {
  Tournee,
  TourneeAffectationRequest,
  TourneeCreationRequest,
  TourneeStatutRequest,
} from '../types/tournee.types'

const URL = '/tournees'

export const obtenirTournees = async (): Promise<Tournee[]> => {
  const reponse = await api.get<Tournee[]>(URL)
  return reponse.data
}

export const obtenirMesTournees = async (
  agentControleId: number,
): Promise<Tournee[]> => {
  const reponse = await api.get<Tournee[]>(
    `${URL}/mes-tournees`,
    {
      params: { agentControleId },
    },
  )

  return reponse.data
}

export const obtenirTourneeParId = async (
  id: number,
): Promise<Tournee> => {
  const reponse = await api.get<Tournee>(`${URL}/${id}`)
  return reponse.data
}

export const obtenirTourneesParStation = async (
  stationId: number,
): Promise<Tournee[]> => {
  const reponse = await api.get<Tournee[]>(URL, {
    params: { stationId },
  })

  return reponse.data
}

export const obtenirTourneesParResponsable = async (
  responsableId: number,
): Promise<Tournee[]> => {
  const reponse = await api.get<Tournee[]>(URL, {
    params: { responsableId },
  })

  return reponse.data
}

export const creerTournee = async (
  donnees: TourneeCreationRequest,
): Promise<Tournee> => {
  const reponse = await api.post<Tournee>(URL, donnees)
  return reponse.data
}

export const affecterAgentControle = async (
  id: number,
  donnees: TourneeAffectationRequest,
): Promise<Tournee> => {
  const reponse = await api.patch<Tournee>(
    `${URL}/${id}/affectation`,
    donnees,
  )

  return reponse.data
}

export const modifierStatutTournee = async (
  id: number,
  donnees: TourneeStatutRequest,
): Promise<Tournee> => {
  const reponse = await api.patch<Tournee>(
    `${URL}/${id}/statut`,
    donnees,
  )

  return reponse.data
}

export const supprimerTournee = async (
  id: number,
): Promise<void> => {
  await api.delete(`${URL}/${id}`)
}

export async function telechargerRapportTourneePdf(
  id: number,
): Promise<void> {
  const response = await api.get<Blob>(
    `/tournees/${id}/rapport-pdf`,
    {
      responseType: "blob",
    },
  );

  const url = window.URL.createObjectURL(response.data);
  const lien = document.createElement("a");

  lien.href = url;
  lien.download = `rapport-tournee-${id}.pdf`;

  document.body.appendChild(lien);
  lien.click();
  lien.remove();

  window.URL.revokeObjectURL(url);
}