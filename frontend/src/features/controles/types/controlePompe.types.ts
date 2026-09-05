export type GraviteAnomalie =
  | "FAIBLE"
  | "MOYENNE"
  | "ELEVEE"
  | "CRITIQUE";

export interface ControlePompeCreationRequest {
  tourneeId: number;
  pompeId: number;

  heuresFonctionnement?: number;
  cosPhi?: number;
  courant?: number;
  temperature?: number;
  vibration?: number;
  debitMesure?: number;

  anomalieObservee: boolean;
  typeAnomalie?: string;
  descriptionAnomalie?: string;
  graviteAnomalie?: GraviteAnomalie;

  observations?: string;
}

export interface ControlePompe {
  id: number;

  tourneeId: number;
  titreTournee: string;

  stationId: number;
  nomStation: string;

  agentControleId: number;

  pompeId: number;
  numeroPompe: string;
  nomPompe: string;

  heuresFonctionnement?: number;
  cosPhi?: number;
  courant?: number;
  temperature?: number;
  vibration?: number;
  debitMesure?: number;

  anomalieObservee: boolean;
  typeAnomalie?: string;
  descriptionAnomalie?: string;
  graviteAnomalie?: GraviteAnomalie;

  observations?: string;
  dateControle: string;
}