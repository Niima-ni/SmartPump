export type StatutTournee =
  | 'PLANIFIEE'
  | 'AFFECTEE'
  | 'EN_COURS'
  | 'TERMINEE'
  | 'ANNULEE'

export interface Tournee {
  id: number
  titre: string
  datePrevue: string
  dateDebut: string | null
  dateFin: string | null
  statut: StatutTournee
  observationsGenerales: string | null

  stationId: number
  nomStation: string

  responsableId: number
  nomResponsable: string
  prenomResponsable: string

  agentControleId: number | null
  nomAgentControle: string | null
  prenomAgentControle: string | null

  dateCreation: string
  dateModification: string
}

export interface TourneeCreationRequest {
  titre: string
  datePrevue: string
  stationId: number
  responsableId: number
  observationsGenerales?: string
}

export interface TourneeAffectationRequest {
  agentControleId: number
}

export interface TourneeStatutRequest {
  statut: StatutTournee
  observationsGenerales?: string
}