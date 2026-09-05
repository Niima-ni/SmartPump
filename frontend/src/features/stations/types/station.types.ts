export type EtatStation =
  | 'ACTIVE'
  | 'EN_MAINTENANCE'
  | 'HORS_SERVICE'

export interface Station {
  id: number
  nomStation: string
  localisation: string
  capacite: number
  etatStation: EtatStation
}

export interface StationRequest {
  nomStation: string
  localisation: string
  capacite: number
  etatStation: EtatStation
}