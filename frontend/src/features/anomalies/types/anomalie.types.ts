export type TypeDetectionAnomalie =
  | 'SEUIL_HEURES_ATTEINT'
  | 'ANOMALIE_SIGNALEE'

export type GraviteAnomalie =
  | 'FAIBLE'
  | 'MOYENNE'
  | 'ELEVEE'
  | 'CRITIQUE'

export type StatutAnomalie =
  | 'NOUVELLE'
  | 'EN_COURS_DE_TRAITEMENT'
  | 'TRAITEE'

export interface Anomalie {
  id: number
  titre: string
  description: string
  typeDetection: TypeDetectionAnomalie
  gravite: GraviteAnomalie
  statut: StatutAnomalie
  valeurMesuree: number | null
  valeurSeuil: number | null
  unite: string | null
  pompeId: number
  numeroPompe: string
  nomPompe: string
  tourneeId: number | null
  controleId: number | null
  dateDetection: string
  dateModification: string
  interventionId: number | null
}