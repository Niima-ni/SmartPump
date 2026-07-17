import { useState } from 'react'
import LoginPage from './features/auth/pages/LoginPage'
import DashboardPage from './features/dashboard/pages/DashboardPage'
import type { UtilisateurConnecte } from './features/auth/types/auth.types'

function App() {
  const [utilisateur, setUtilisateur] =
    useState<UtilisateurConnecte | null>(null)

  if (!utilisateur) {
    return <LoginPage onConnexion={setUtilisateur} />
  }

  return (
    <DashboardPage
      utilisateur={utilisateur}
      onDeconnexion={() => setUtilisateur(null)}
    />
  )
}

export default App