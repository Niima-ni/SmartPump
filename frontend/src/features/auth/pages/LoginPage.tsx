import { useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import WaterDropIcon from '@mui/icons-material/WaterDrop'
import LoginIcon from '@mui/icons-material/Login'
import axios from 'axios'
import { connecter } from '../api/authApi'
import type {
  ConnexionRequest,
  UtilisateurConnecte,
} from '../types/auth.types'

interface LoginPageProps {
  onConnexion: (utilisateur: UtilisateurConnecte) => void
}

export default function LoginPage({ onConnexion }: LoginPageProps) {  const [erreur, setErreur] = useState('')


  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ConnexionRequest>()

  const soumettre = async (donnees: ConnexionRequest) => {
    setErreur('')

    try {
      const resultat = await connecter(donnees)
onConnexion(resultat.utilisateur)    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErreur(
          error.response?.data?.message ??
            'Impossible de communiquer avec le serveur',
        )
      } else {
        setErreur('Une erreur inattendue est survenue')
      }
    }
  }

 

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background:
          'linear-gradient(135deg, #e3f2fd 0%, #f4f8fb 100%)',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="xs">
        <Paper
          component="form"
          onSubmit={handleSubmit(soumettre)}
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 3,
          }}
        >
          <Stack spacing={3}>
<Stack spacing={1} sx={{ alignItems: 'center' }}>              <WaterDropIcon
                sx={{
                  fontSize: 65,
                  color: 'primary.main',
                }}
              />

<Typography variant="h3" sx={{ fontWeight: 'bold' }}>                SmartPump
              </Typography>

<Typography
  color="text.secondary"
  sx={{ textAlign: 'center' }}
>                Gestion de la maintenance préventive des pompes
              </Typography>
            </Stack>

            {erreur && <Alert severity="error">{erreur}</Alert>}

            <TextField
              label="Adresse e-mail"
              type="email"
              fullWidth
              autoComplete="email"
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
              {...register('email', {
                required: "L'adresse e-mail est obligatoire",
              })}
            />

            <TextField
              label="Mot de passe"
              type="password"
              fullWidth
              autoComplete="current-password"
              error={Boolean(errors.motDePasse)}
              helperText={errors.motDePasse?.message}
              {...register('motDePasse', {
                required: 'Le mot de passe est obligatoire',
                minLength: {
                  value: 8,
                  message:
                    'Le mot de passe doit contenir au moins 8 caractères',
                },
              })}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting}
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  <LoginIcon />
                )
              }
            >
              {isSubmitting ? 'Connexion...' : 'Se connecter'}
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  )
}