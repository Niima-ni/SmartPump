import { api } from '../../../services/api'
import type {
  NombreNotificationsResponse,
  Notification,
  ToutLireResponse,
} from '../types/notification.types'

const URL = '/notifications'

export async function obtenirNotifications(
  utilisateurId: number,
): Promise<Notification[]> {
  const response = await api.get<Notification[]>(
    `${URL}/utilisateur/${utilisateurId}`,
  )

  return response.data
}

export async function compterNotificationsNonLues(
  utilisateurId: number,
): Promise<number> {
  const response =
    await api.get<NombreNotificationsResponse>(
      `${URL}/utilisateur/${utilisateurId}/non-lues/count`,
    )

  return response.data.nombre
}

export async function marquerNotificationCommeLue(
  notificationId: number,
  utilisateurId: number,
): Promise<Notification> {
  const response = await api.patch<Notification>(
    `${URL}/${notificationId}/lire`,
    null,
    {
      params: {
        utilisateurId,
      },
    },
  )

  return response.data
}

export async function marquerToutesCommeLues(
  utilisateurId: number,
): Promise<ToutLireResponse> {
  const response = await api.patch<ToutLireResponse>(
    `${URL}/utilisateur/${utilisateurId}/tout-lire`,
  )

  return response.data
}