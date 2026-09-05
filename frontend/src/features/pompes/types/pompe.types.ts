export type EtatPompe =
  | 'FONCTIONNELLE'
  | 'A_SURVEILLER'
  | 'EN_MAINTENANCE'
  | 'HORS_SERVICE'
  | 'REMPLACEE'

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
  typePompe: string
  marque: string
  modele: string
  dateInstallation: string
  etatPompe: EtatPompe
  dureeMaximaleHeures: number
  seuilPreventifHeures: number
  heuresFonctionnementActuelles: number
  debitNominal: number
  frequenceMaintenanceJours: number
  stationId: number
  nomStation: string
  photoUrl: string | null
  dateRetrait: string | null
  motifRemplacement: string | null
  remplaceeParId: number | null
  remplaceeParNumero: string | null
}

export interface PompeRequest {
  numeroPompe: string
  nomPompe: string
  typePompe: string
  marque: string
  modele: string
  dateInstallation: string
  etatPompe: EtatPompe
  dureeMaximaleHeures: number
  debitNominal: number
  frequenceMaintenanceJours: number
  stationId: number
}

export interface PompeRemplacementRequest {
  motifRemplacement: string
  nouvellePompe: PompeRequest
}