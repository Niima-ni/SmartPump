export type StatutIntervention =
  | 'PLANIFIEE'
  | 'EN_COURS'
  | 'TERMINEE'
  | 'ANNULEE';

export interface Intervention {
  id: number;
  titre: string;
  description: string;
  datePrevue: string;
  dateDebut?: string;
  dateFin?: string;
  statut: StatutIntervention;
  compteRendu?: string;

  pompeId: number;
  nomPompe: string;

  technicienId: number;
  nomTechnicien: string;

  createurId: number;
  nomCreateur: string;

  dateCreation: string;
  dateModification: string;
}

export interface InterventionCreationRequest {
  titre: string;
  description: string;
  datePrevue: string;
  pompeId: number;
  technicienId: number;
  createurId: number;
  anomalieId?: number;
}

export interface InterventionStatutRequest {
  statut: StatutIntervention
  compteRendu?: string
  diagnostic?: string
  travauxRealises?: string
  outilsUtilises?: string
  piecesRemplacees?: string
  mesuresAvant?: string
  mesuresApres?: string
  anomaliesObservees?: string
  recommandations?: string
  etatFinalPompe?: string
}