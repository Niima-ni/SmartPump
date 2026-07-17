import { api } from '../../../services/api'
import type {
  ConnexionRequest,
  ConnexionResponse,
} from '../types/auth.types'

export async function connecter(
  informations: ConnexionRequest,
): Promise<ConnexionResponse> {
  const response = await api.post<ConnexionResponse>(
    '/auth/login',
    informations,
  )

  return response.data
}