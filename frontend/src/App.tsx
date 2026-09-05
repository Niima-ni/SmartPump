import { useState } from 'react'
import LoginPage from './features/auth/pages/LoginPage'
import DashboardPage from './features/dashboard/pages/DashboardPage'
import type {
  UtilisateurConnecte,
} from './features/auth/types/auth.types'

const CLE_UTILISATEUR = 'smartpump-utilisateur'
const CLE_TOKEN = 'smartpump-token'

function chargerUtilisateur():
UtilisateurConnecte | null {
  const token = localStorage.getItem(CLE_TOKEN)
  const utilisateurEnregistre =
    localStorage.getItem(CLE_UTILISATEUR)

  if (!token || !utilisateurEnregistre) {
    return null
  }

  try {
    return JSON.parse(
      utilisateurEnregistre,
    ) as UtilisateurConnecte
  } catch {
    localStorage.removeItem(CLE_UTILISATEUR)
    localStorage.removeItem(CLE_TOKEN)
    return null
  }
}

function App() {
  const [utilisateur, setUtilisateur] =
    useState<UtilisateurConnecte | null>(
      chargerUtilisateur,
    )

  const connecterUtilisateur = (
    utilisateurConnecte: UtilisateurConnecte,
  ) => {
    localStorage.setItem(
      CLE_UTILISATEUR,
      JSON.stringify(utilisateurConnecte),
    )

    setUtilisateur(utilisateurConnecte)
  }

  const deconnecterUtilisateur = () => {
    localStorage.removeItem(CLE_TOKEN)
    localStorage.removeItem(CLE_UTILISATEUR)
    setUtilisateur(null)
  }

  if (!utilisateur) {
    return (
      <LoginPage
        onConnexion={connecterUtilisateur}
      />
    )
  }

  return (
    <DashboardPage
      utilisateur={utilisateur}
      onDeconnexion={deconnecterUtilisateur}
    />
  )
}

export default App