export type EtatPompe =
  | 'FONCTIONNELLE'
  | 'A_SURVEILLER'
  | 'EN_MAINTENANCE'
  | 'HORS_SERVICE'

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

export interface Pompe {
  id: number
  numeroPompe: string
  nomPompe: string
  marque: string
  modele: string
  dateInstallation: string
  etatPompe: EtatPompe
  dureeFonctionnement: number
  debit: number
  stationId: number
  nomStation: string
}

export interface PompeRequest {
  numeroPompe: string
  nomPompe: string
  marque: string
  modele: string
  dateInstallation: string
  etatPompe: EtatPompe
  dureeFonctionnement: number
  debit: number
  stationId: number
}