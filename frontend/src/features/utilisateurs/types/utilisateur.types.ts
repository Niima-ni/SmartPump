export type TypeUtilisateur =
  | 'ADMINISTRATEUR'
  | 'RESPONSABLE_MAINTENANCE'
  | 'TECHNICIEN'
    | 'AGENT_CONTROLE'


export interface Utilisateur {
  id: number
  nom: string
  prenom: string
  email: string
  typeUtilisateur: TypeUtilisateur
  actif: boolean
  dateCreation: string
  dateModification: string
}