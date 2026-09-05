import { api } from '../../../services/api'
import type {
  Utilisateur,
  TypeUtilisateur,
} from '../types/utilisateur.types'

export async function listerUtilisateurs():
Promise<Utilisateur[]> {
  const response = await api.get<Utilisateur[]>(
    '/utilisateurs',
  )

  return response.data
}

export async function listerTechniciens():
Promise<Utilisateur[]> {
  const utilisateurs = await listerUtilisateurs()

  return utilisateurs.filter(
    (utilisateur) =>
      utilisateur.typeUtilisateur === 'TECHNICIEN'
      && utilisateur.actif,
  )
}

export async function listerAgentsControle():
Promise<Utilisateur[]> {
  const utilisateurs = await listerUtilisateurs()

  return utilisateurs.filter(
    (utilisateur) =>
      utilisateur.typeUtilisateur === 'AGENT_CONTROLE'
      && utilisateur.actif,
  )
}

export async function trouverUtilisateur(
  id: number,
): Promise<Utilisateur> {
  const response = await api.get<Utilisateur>(
    `/utilisateurs/${id}`,
  )

  return response.data
}

export interface UtilisateurCreationRequest {
  nom: string
  prenom: string
  email: string
  motDePasse: string
  typeUtilisateur: TypeUtilisateur
}

export interface UtilisateurModificationRequest {
  nom: string
  prenom: string
  email: string
  typeUtilisateur?: TypeUtilisateur
  motDePasse?: string
}

export async function creerUtilisateur(
  request: UtilisateurCreationRequest,
): Promise<Utilisateur> {
  const response = await api.post<Utilisateur>(
    '/utilisateurs',
    request,
  )

  return response.data
}

export async function modifierUtilisateur(
  id: number,
  request: UtilisateurModificationRequest,
): Promise<Utilisateur> {
  const response = await api.put<Utilisateur>(
    `/utilisateurs/${id}`,
    request,
  )

  return response.data
}

export async function supprimerUtilisateur(
  id: number,
): Promise<void> {
  await api.delete(`/utilisateurs/${id}`)
}

// Alias conserve pour ne pas casser les anciennes pages.
export const desactiverTechnicien = supprimerUtilisateur
