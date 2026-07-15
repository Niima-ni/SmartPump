import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import WaterDropIcon from '@mui/icons-material/WaterDrop'
import { api } from './services/api'
import type { HealthResponse } from './types/health'

function App() {
  const [etat, setEtat] = useState<HealthResponse | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    const verifierBackend = async () => {
      try {
        const response = await api.get<HealthResponse>('/health')
        setEtat(response.data)
      } catch (error) {
        console.error(error)
        setErreur(true)
      } finally {
        setChargement(false)
      }
    }

    verifierBackend()
  }, [])

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#f4f8fb',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={4}
          sx={{
            padding: 4,
            borderRadius: 3,
          }}
        >
          <Stack spacing={3} alignItems="center">
            <WaterDropIcon
              sx={{
                fontSize: 70,
                color: '#1976d2',
              }}
            />

            <Typography variant="h3" component="h1" fontWeight="bold">
              SmartPump
            </Typography>

            <Typography color="text.secondary" textAlign="center">
              Plateforme de gestion de la maintenance préventive des pompes
            </Typography>

            {chargement && (
              <Stack direction="row" spacing={2} alignItems="center">
                <CircularProgress size={25} />
                <Typography>Connexion au backend...</Typography>
              </Stack>
            )}

            {!chargement && erreur && (
              <Alert severity="error" sx={{ width: '100%' }}>
                Impossible de communiquer avec le backend Jakarta EE.
              </Alert>
            )}

            {!chargement && etat && (
              <Alert severity="success" sx={{ width: '100%' }}>
                {etat.message}
              </Alert>
            )}
          </Stack>
        </Paper>
      </Container>
    </Box>
  )
}

export default App