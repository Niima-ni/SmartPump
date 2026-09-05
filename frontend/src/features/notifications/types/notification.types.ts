export type TypeNotification =
  | 'INTERVENTION_AFFECTEE'
  | 'INTERVENTION_PROCHE'
  | 'INTERVENTION_EN_RETARD'
  | 'INTERVENTION_TERMINEE'
  | 'TOURNEE_AFFECTEE'
  | 'TOURNEE_PROCHE'
  | 'TOURNEE_EN_RETARD'
  | 'TOURNEE_TERMINEE'
  | 'POMPE_SEUIL_APPROCHE'
  | 'POMPE_SEUIL_CRITIQUE'
  | 'POMPE_SEUIL_ATTEINT'
  | 'ANOMALIE_SIGNALEE'
  | 'INFORMATION'

export interface Notification {
  id: number
  typeNotification: TypeNotification
  titre: string
  message: string
  lue: boolean
  dateCreation: string
  destinataireId: number
  referenceType: string | null
  referenceId: number | null
}

export interface NombreNotificationsResponse {
  nombre: number
}

export interface ToutLireResponse {
  nombreModifie: number
}