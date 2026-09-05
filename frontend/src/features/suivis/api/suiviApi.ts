import { api } from "../../../services/api";import type {
  SuiviJournalier,
  SuiviJournalierCreationRequest,
  SuiviValidationRequest,
} from "../types/suivi.types";

const URL = "/suivis-journaliers";

export async function obtenirSuivis(): Promise<SuiviJournalier[]> {
  const reponse = await api.get<SuiviJournalier[]>(URL);
  return reponse.data;
}

export async function obtenirSuiviParId(
  id: number,
): Promise<SuiviJournalier> {
  const reponse = await api.get<SuiviJournalier>(`${URL}/${id}`);
  return reponse.data;
}

export async function obtenirSuiviParTournee(
  tourneeId: number,
): Promise<SuiviJournalier> {
  const reponse = await api.get<SuiviJournalier>(
    `${URL}/tournee/${tourneeId}`,
  );
  return reponse.data;
}

export async function obtenirSuivisParStation(
  stationId: number,
): Promise<SuiviJournalier[]> {
  const reponse = await api.get<SuiviJournalier[]>(
    `${URL}/station/${stationId}`,
  );
  return reponse.data;
}

export async function creerSuivi(
  donnees: SuiviJournalierCreationRequest,
): Promise<SuiviJournalier> {
  const reponse = await api.post<SuiviJournalier>(URL, donnees);
  return reponse.data;
}

export async function validerSuivi(
  suiviId: number,
  donnees: SuiviValidationRequest,
): Promise<SuiviJournalier> {
  const reponse = await api.put<SuiviJournalier>(
    `${URL}/${suiviId}/validation`,
    donnees,
  );

  return reponse.data;
}