export type TypeUtilisateur =
  | 'ADMINISTRATEUR'
  | 'RESPONSABLE_MAINTENANCE'
  | 'TECHNICIEN'
  | 'AGENT_CONTROLE'

export interface UtilisateurConnecte {
  id: number
  nom: string
  prenom: string
  email: string
  typeUtilisateur: TypeUtilisateur
  actif: boolean
  dateCreation: string
  dateModification: string
}

export interface ConnexionRequest {
  email: string
  motDePasse: string
}

export interface ConnexionResponse {
  message: string
  utilisateur: UtilisateurConnecte
  token: string
}