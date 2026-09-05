import { api } from "../../../services/api";import type {
  ControlePompe,
  ControlePompeCreationRequest,
} from "../types/controlePompe.types";

const URL = "/controles-pompes";

export async function obtenirControlesPompes(): Promise<
  ControlePompe[]
> {
  const response = await api.get<ControlePompe[]>(URL);
  return response.data;
}

export async function obtenirControlesParTournee(
  tourneeId: number
): Promise<ControlePompe[]> {
  const response = await api.get<ControlePompe[]>(URL, {
    params: { tourneeId },
  });

  return response.data;
}

export async function obtenirControlePompeParId(
  id: number
): Promise<ControlePompe> {
  const response = await api.get<ControlePompe>(
    `${URL}/${id}`
  );

  return response.data;
}

export async function creerControlePompe(
  controle: ControlePompeCreationRequest
): Promise<ControlePompe> {
  const response = await api.post<ControlePompe>(
    URL,
    controle
  );

  return response.data;
}