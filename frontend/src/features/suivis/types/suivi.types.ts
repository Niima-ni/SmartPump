export interface SuiviJournalier {
  id: number;
  tourneeId: number;
  titreTournee: string;
  stationId: number;
  nomStation: string;
  dateSuivi: string;
  indexCompteurPrecedent: number | null;
  indexCompteurActuel: number | null;
  energieActiveConsommee: number | null;
  energieReactive: number | null;
  tempsMarcheTotal: number | null;
  volumeEauPompee: number | null;
  volumeEstime: boolean;
  observations: string | null;
  evenementsParticuliers: string | null;
  validateurId?: number;
  nomValidateur?: string;
  dateValidation?: string;
  dateCreation: string;
  dateModification: string;
}

export interface SuiviJournalierCreationRequest {
  tourneeId: number;
  dateSuivi: string;
  indexCompteurPrecedent: number | null;
  indexCompteurActuel: number | null;
  energieActiveConsommee: number | null;
  energieReactive: number | null;
  tempsMarcheTotal: number | null;
  volumeEauPompee: number | null;
  volumeEstime: boolean;
  observations: string;
  evenementsParticuliers: string;
}

export interface SuiviValidationRequest {
  validateurId: number;
}